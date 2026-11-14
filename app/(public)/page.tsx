import HeroSlider from "@/components/public/home/hero";
import JoinCTA from "@/components/public/home/joinCTA";
import WhatWeDo from "@/components/public/home/whatWeDo";
import LeadershipMessages from "@/components/public/home/leadershipMessages";
import RecentEvents from "@/components/public/home/recentEvents";
import SponsorsSection from "@/components/public/home/sponsorsSection";
import GallerySection from "@/components/public/home/gallerySection";
import StatsSection from "@/components/public/home/stats";
import ExecutivesSection from "@/components/public/home/executivesSection";

import { getHeroGalleryImages, getCachedPublicGalleryImages } from "@/lib/services/gallery";
import { getCachedMessages } from "@/lib/services/messages";
import { getCachedPublicEvents } from "@/lib/services/events";
import { getCachedPublicSponsors } from "@/lib/services/sponsors";
import { getCachedHomeStats } from "@/lib/services/stats";
import type { Metadata } from "next";
import { Suspense } from "react";

// Revalidate home page via ISR every 15 minutes
export const revalidate = 900;

export const metadata: Metadata = {
  title: "NEU Computer Club | Department of CSE",
  description:
    "Official website of NEU Computer Club (NEUCC), Department of CSE, North East University Bangladesh. Explore our events, workshops, galleries, and executive committees.",
};

export default async function Home() {
  const [heroImages, stats] = await Promise.all([
    getHeroGalleryImages(),
    getCachedHomeStats(),
  ]);

  return (
    <>
      <HeroSlider initialSlides={heroImages} />
      <WhatWeDo />
      <StatsSection
        members={stats.members}
        eventsHosted={stats.eventsHosted}
        yearsActive={stats.yearsActive}
        sponsors={stats.sponsorsCount}
      />
      <Suspense fallback={<SectionSkeleton heightClass="h-[360px]" />}>
        <AsyncLeadershipContent />
      </Suspense>
      <Suspense fallback={<SectionSkeleton heightClass="h-[420px]" />}>
        <AsyncRecentEvents />
      </Suspense>
      <Suspense fallback={<SectionSkeleton heightClass="h-[300px]" />}>
        <AsyncGallerySection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton heightClass="h-[180px]" />}>
        <AsyncSponsorsSection />
      </Suspense>
      <ExecutivesSection />
      <JoinCTA />
    </>
  );
}

function SectionSkeleton({ heightClass = "h-96" }: { heightClass?: string }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 py-6">
      <div className={`w-full ${heightClass} rounded-2xl bg-(--card-bg)/30 border border-(--border-color)/40 animate-pulse`} />
    </div>
  );
}

async function AsyncLeadershipContent() {
  const messages = await getCachedMessages();
  return <LeadershipMessages messages={messages} />;
}

async function AsyncRecentEvents() {
  const events = await getCachedPublicEvents();
  return <RecentEvents events={events.items} />;
}

async function AsyncGallerySection() {
  const galleryImages = await getCachedPublicGalleryImages();
  return <GallerySection images={galleryImages} />;
}

async function AsyncSponsorsSection() {
  const sponsors = await getCachedPublicSponsors();
  return <SponsorsSection sponsors={sponsors} />;
}
