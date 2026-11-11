import { prisma } from "@/lib/prisma";
import { Status } from "@/lib/types";
import CreateCommitteeForm from "@/components/dashboard/committee/CreateCommitteeForm";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Committee | NEU Computer Club Dashboard",
  description: "Form a new committee and assign an active club member as the committee leader.",
};

export default async function CreateCommitteePage() {
  // Fetch only active club members to select from
  const activeMembers = await prisma.user.findMany({
    where: {
      status: Status.ACTIVE,
    },
    select: {
      userId: true,
      name: true,
      email: true,
      role: true,
      session: true,
      image: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return <CreateCommitteeForm activeMembers={activeMembers} />;
}
