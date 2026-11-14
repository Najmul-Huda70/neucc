import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCachedCommitteeYears,
  getCachedPublicCommittees,
} from "@/lib/services/committees";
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
        key={committeeType}
        fallback={<DashboardCommitteeSkeleton committeeType={committeeType} />}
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
  const PAGE_SIZE = 10;

  // 1. Fetch cached years & first 10-year chunk in parallel (0 wait time on cache hit)
  const [allYears, firstChunkCommittees] = await Promise.all([
    getCachedCommitteeYears(committeeType),
    getCachedPublicCommittees(committeeType, 1, PAGE_SIZE),
  ]);

  // Determine active target year and which 10-year chunk (page) it belongs to
  const targetYear =
    initialYear && allYears.includes(initialYear)
      ? initialYear
      : allYears[0] || "";

  let page = 1;
  if (targetYear) {
    const yearIndex = allYears.indexOf(targetYear);
    if (yearIndex !== -1) {
      page = Math.floor(yearIndex / PAGE_SIZE) + 1;
    }
  }

  // If on page 1, reuse firstChunkCommittees without any additional call
  const committees =
    page === 1
      ? firstChunkCommittees
      : await getCachedPublicCommittees(committeeType, page, PAGE_SIZE);

  return (
    <DashboardCommitteeContent
      committeeType={committeeType}
      allYears={allYears}
      initialCommittees={committees}
      initialYear={targetYear}
      totalCount={allYears.length}
    />
  );
}
