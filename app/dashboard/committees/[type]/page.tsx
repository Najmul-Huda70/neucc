import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getPublicCommittees } from "@/lib/services/committees";
import DashboardCommitteeContent, {
  DashboardCommitteeSkeleton,
} from "@/components/dashboard/committee/DashboardCommitteeContent";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ year?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const rawType = resolvedParams.type?.toLowerCase();

  const title =
    rawType === "election"
      ? "Election Committee Management | NEU Computer Club"
      : "Executive Committee Management | NEU Computer Club";

  const description =
    rawType === "election"
      ? "Manage election commission members, post assignments, and panel structure."
      : "Manage executive committee members, post assignments, and leadership structure.";

  return {
    title,
    description,
  };
}

export default async function DashboardCommitteeTypePage({
  params,
  searchParams,
}: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const rawType = resolvedParams.type?.toLowerCase();
  if (rawType !== "executive" && rawType !== "election") {
    notFound();
  }

  const committeeType = rawType === "election" ? "ELECTION" : "EXECUTIVE";
  const selectedYear = resolvedSearchParams.year || "";

  return (
    <div className="space-y-6">
      <Suspense
        key={`${committeeType}-${selectedYear}`}
        fallback={<DashboardCommitteeSkeleton />}
      >
        <AsyncDashboardCommitteeContent
          committeeType={committeeType}
          initialYear={selectedYear}
        />
      </Suspense>
    </div>
  );
}

async function AsyncDashboardCommitteeContent({
  committeeType,
  initialYear,
}: {
  committeeType: "EXECUTIVE" | "ELECTION";
  initialYear: string;
}) {
  const [committees, totalCount] = await Promise.all([
    getPublicCommittees(committeeType),
    prisma.committee.count({
      where: { type: committeeType },
    }),
  ]);

  return (
    <DashboardCommitteeContent
      committeeType={committeeType}
      initialCommittees={committees}
      initialYear={initialYear}
      totalCount={totalCount}
    />
  );
}
