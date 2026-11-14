import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { generateUniqueSlug } from "@/lib/slugify";
import { EventStatus, EventType } from "@/generated/prisma/enums";
import { verifyRole } from "@/lib/auth";

const eventTypes = Object.values(EventType) as string[];
const eventStatuses = Object.values(EventStatus) as string[];

// ----------------------------------------------------------------------
// 1. PATCH: Update Event
// ----------------------------------------------------------------------
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const auth = await verifyRole(["ADMIN", "MODERATOR"]);
  if (!auth.isAuthorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  try {
    const { eventId } = await params;
    const existing = await prisma.events.findUnique({ where: { eventId } });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Event not found." }, { status: 404 });
    }

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, message: "Request body must be an object." }, { status: 400 });
    }

    if (body.type !== undefined && !eventTypes.includes(body.type)) {
      return NextResponse.json({ success: false, message: "type is invalid." }, { status: 400 });
    }
    if (body.status !== undefined && !eventStatuses.includes(body.status)) {
      return NextResponse.json({ success: false, message: "status is invalid." }, { status: 400 });
    }
    if (
      body.shortDescription !== undefined &&
      (typeof body.shortDescription !== "string" || body.shortDescription.length > 200)
    ) {
      return NextResponse.json({ success: false, message: "shortDescription must be 200 characters or fewer." }, { status: 400 });
    }

    // Date Validation
    if (body.startDate !== undefined && body.startDate !== null && body.startDate !== "") {
      if (isNaN(new Date(body.startDate).getTime())) {
        return NextResponse.json({ success: false, message: "Invalid startDate." }, { status: 400 });
      }
    }
    if (body.endDate !== undefined && body.endDate !== null && body.endDate !== "") {
      if (isNaN(new Date(body.endDate).getTime())) {
        return NextResponse.json({ success: false, message: "Invalid endDate." }, { status: 400 });
      }
    }

    if (body.committeeId !== undefined) {
      const committee = await prisma.committee.findUnique({ where: { committeeId: body.committeeId } });
      if (!committee) {
        return NextResponse.json({ success: false, message: "Committee not found." }, { status: 404 });
      }
    }

    const slug =
      body.slug === undefined
        ? existing.slug
        : await generateUniqueSlug(
          typeof body.slug === "string" && body.slug.trim() ? body.slug : (body.title ?? existing.title),
          (candidate) => prisma.events.findUnique({ where: { slug: candidate }, select: { eventId: true } }),
          eventId
        );

    const event = await prisma.events.update({
      where: { eventId },
      data: {
        ...(body.slug !== undefined ? { slug } : {}),
        ...(body.type !== undefined ? { type: body.type as EventType } : {}),
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.shortDescription !== undefined ? { shortDescription: body.shortDescription } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.committeeId !== undefined ? { committeeId: body.committeeId } : {}),
        ...(body.status !== undefined ? { status: body.status as EventStatus } : {}),
        ...(body.cardBannerUrl !== undefined ? { cardBannerUrl: body.cardBannerUrl } : {}),
        ...(body.detailBannerUrl !== undefined ? { detailBannerUrl: body.detailBannerUrl } : {}),

        // ⚡ startDate non-nullable, তাই null পাস করা যাবে না
        ...(body.startDate ? { startDate: new Date(body.startDate) } : {}),

        // ⚡ endDate nullable, তাই ফাঁকা থাকলে null রাখা যাবে
        ...(body.endDate !== undefined ? { endDate: body.endDate ? new Date(body.endDate) : null } : {}),
      },
    });

    try {
      revalidateTag("events", "max");
      revalidateTag("public-events", "max");
    } catch (e) {
      console.warn("revalidateTag error:", e);
    }

    return NextResponse.json({ success: true, data: event });
  } catch (error) {
    console.error("Update Event API Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update event." }, { status: 500 });
  }
}

// ----------------------------------------------------------------------
// 2. DELETE: Delete Event
// ----------------------------------------------------------------------
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const auth = await verifyRole(["ADMIN"]);
  if (!auth.isAuthorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  try {
    const { eventId } = await params;
    const event = await prisma.events.findUnique({ where: { eventId }, select: { eventId: true } });

    if (!event) {
      return NextResponse.json({ success: false, message: "Event not found." }, { status: 404 });
    }

    await prisma.events.delete({
      where: { eventId },
    });

    try {
      revalidateTag("events", "max");
      revalidateTag("public-events", "max");
    } catch (e) {
      console.warn("revalidateTag error:", e);
    }

    return NextResponse.json({ success: true, message: "Event deleted successfully." });
  } catch (error) {
    console.error("Delete Event API Error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete event." }, { status: 500 });
  }
}