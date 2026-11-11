import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicCommittees } from "@/lib/services/committees";
import CommitteePageContent, {
  CommitteePageSkeleton,
} from "@/components/public/committees/CommitteePageContent";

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

  return (
    <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
      <Suspense
        key={`${committeeType}-${selectedYear}`}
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
  const committees = await getPublicCommittees();

  return (
    <CommitteePageContent
      committeeType={committeeType}
      initialCommittees={committees}
      initialYear={initialYear}
    />
  );
}
