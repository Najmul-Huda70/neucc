import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedPublicCommittees, getCachedCommitteeYears } from "@/lib/services/committees";
import CommitteePageContent, {
  CommitteePageSkeleton,
} from "@/components/public/committees/CommitteePageContent";

export const revalidate = 3600;

export function generateStaticParams() {
  return [{ type: "executive" }, { type: "election" }];
}

type PageProps = {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ year?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const rawType = resolvedParams.type?.toLowerCase();

  const title =
    rawType === "election"
      ? "Election Committee | NEU Computer Club"
      : "Executive Committee | NEU Computer Club";

  const description =
    rawType === "election"
      ? "Meet the election commission and committee panel members of NEU Computer Club."
      : "Meet the executive committee leaders, panel members, and secretaries of NEU Computer Club.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CommitteeTypePage({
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

  const title =
    committeeType === "EXECUTIVE"
      ? "Executive Committee"
      : "Election Committee";

  return (
    <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 space-y-8">
      {/* Fixed top title (Static, pure text without any animation or flicker) */}
      <div className="flex flex-col items-center justify-center text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-(--text-primary)">
          {title}
        </h1>
      </div>

      {/* Dynamic Content Suspense: Only triggers when switching committee type */}
      <Suspense
        key={committeeType}
        fallback={<CommitteePageSkeleton />}
      >
        <AsyncCommitteeContent
          committeeType={committeeType}
          initialYear={selectedYear}
        />
      </Suspense>
    </main>
  );
}

async function AsyncCommitteeContent({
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
    <CommitteePageContent
      committeeType={committeeType}
      allYears={allYears}
      initialCommittees={committees}
      initialYear={targetYear}
    />
  );
}
