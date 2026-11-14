import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { sendCommitteeClosedNotification } from "@/lib/mailer";
import { verifyRole } from "@/lib/auth";
import { CommitteeType, Role, Status } from "@/lib/types";

export async function POST(req: Request) {
  try {
    // 🔒 1. Check if requesting user is an ACTIVE ADMIN
    const authCheck = await verifyRole([Role.ADMIN]);
    if (!authCheck.isAuthorized) {
      return NextResponse.json(
        { message: authCheck.message },
        { status: authCheck.status }
      );
    }

    const body = await req.json();
    const { type, year, postTitle, adminUserId } = body;

    // 2. Field Validation
    if (!type || !year || !postTitle || !adminUserId) {
      return NextResponse.json(
        { message: "Missing required fields: type, year, postTitle, and adminUserId are required." },
        { status: 400 }
      );
    }

    const parsedYear = Number(year);
    if (isNaN(parsedYear)) {
      return NextResponse.json(
        { message: "Invalid year format." },
        { status: 400 }
      );
    }

    // 3. Verify that the selected member already exists in the database and is ACTIVE
    // Admins are NOT allowed to create new user accounts here; an existing active member must be selected.
    const selectedUser = await prisma.user.findUnique({
      where: { userId: adminUserId },
    });

    if (!selectedUser) {
      return NextResponse.json(
        { message: `User with ID ${adminUserId} not found. Please select an existing active member.` },
        { status: 404 }
      );
    }

    if (selectedUser.status !== Status.ACTIVE) {
      return NextResponse.json(
        { message: `Member ${selectedUser.name} (${adminUserId}) is not active.` },
        { status: 400 }
      );
    }

    // Check if committee already exists for this type and year
    const existingCommittee = await prisma.committee.findUnique({
      where: {
        type_year: {
          type: type as CommitteeType,
          year: parsedYear,
        },
      },
    });

    if (existingCommittee) {
      return NextResponse.json(
        { message: `A ${type} committee for year ${parsedYear} already exists.` },
        { status: 409 }
      );
    }

    let emailsToNotify: string[] = [];

    // 4. Atomic Database Transaction
    const transactionResult = await prisma.$transaction(async (tx) => {
      // Step A: Find currently ACTIVE committees of this type
      const activeCommittees = await tx.committee.findMany({
        where: {
          type: type as CommitteeType,
          status: Status.ACTIVE,
        },
        select: { committeeId: true },
      });

      const activeCommitteeIds = activeCommittees.map((c) => c.committeeId);

      if (activeCommitteeIds.length > 0) {
        // Step B: Update userPost status to CLOSED for previous active committees
        await tx.userPost.updateMany({
          where: { committeeId: { in: activeCommitteeIds } },
          data: { status: Status.CLOSED },
        });

        // Step C: Collect previous active post users
        const previousUserPosts = await tx.userPost.findMany({
          where: { committeeId: { in: activeCommitteeIds } },
          select: { userId: true },
        });

        const previousUserIds = Array.from(
          new Set(previousUserPosts.map((u) => u.userId))
        ).filter((id) => id !== adminUserId); // Do not downgrade the newly selected admin

        // Step D: Collect emails for notification
        const usersToDowngrade = await tx.user.findMany({
          where: {
            userId: { in: previousUserIds },
            role: { in: [Role.ADMIN, Role.MODERATOR] },
          },
          select: { userId: true, email: true },
        });

        emailsToNotify = Array.from(
          new Set(usersToDowngrade.map((u) => u.email))
        );

        // Step E: Downgrade previous leaders to MEMBER
        if (usersToDowngrade.length > 0) {
          await tx.user.updateMany({
            where: { userId: { in: usersToDowngrade.map((u) => u.userId) } },
            data: { role: Role.MEMBER },
          });
        }

        // Step F: Close previous user posts
        await tx.userPost.updateMany({
          where: { committeeId: { in: activeCommitteeIds } },
          data: { status: Status.CLOSED },
        });

        // Step G: Close previous committees
        await tx.committee.updateMany({
          where: { committeeId: { in: activeCommitteeIds } },
          data: { status: Status.CLOSED },
        });
      }

      // Step H: Create New Committee
      const newCommittee = await tx.committee.create({
        data: {
          type: type as CommitteeType,
          year: parsedYear,
          status: Status.ACTIVE,
        },
      });

      // Step I: Promote the existing selected active member to ADMIN
      // No new account is created.
      const promotedAdmin = await tx.user.update({
        where: { userId: adminUserId },
        data: {
          role: Role.ADMIN,
        },
      });

      // Step J: Create New Post for this committee (e.g., President)
      const newPost = await tx.post.create({
        data: {
          postTitle: postTitle.trim(),
          committeeId: newCommittee.committeeId,
          priority: 1,
        },
      });

      // Step K: Assign the selected member to this new post
      const newUserPost = await tx.userPost.create({
        data: {
          postId: newPost.postId,
          userId: promotedAdmin.userId,
          committeeId: newCommittee.committeeId,
          status: Status.ACTIVE,
        },
      });

      return { newCommittee, newPost, promotedAdmin, newUserPost };
    });

    // 5. Send transition notice to previous leaders if any
    if (emailsToNotify.length > 0) {
      await sendCommitteeClosedNotification(emailsToNotify).catch((err) =>
        console.error("Failed to send committee transition emails:", err)
      );
    }

    // 6. Invalidate public committee cache
    try {
      revalidateTag("committees", "max");
      revalidatePath("/committees/executive");
      revalidatePath("/committees/election");
      revalidatePath("/dashboard/committees/executive");
      revalidatePath("/dashboard/committees/election");
    } catch (cacheErr) {
      console.warn("Failed to revalidate committee paths:", cacheErr);
    }

    return NextResponse.json(
      {
        message: `New ${type} Committee (${parsedYear}) created successfully and ${selectedUser.name} assigned as leader.`,
        data: transactionResult,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create Committee API Error:", error);
    return NextResponse.json(
      { message: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
