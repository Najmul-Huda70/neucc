import type { Metadata } from "next";
import GalleryClient from "@/components/public/gallery/GalleryClient";
import { getCachedPublicGalleryImages } from "@/lib/services/gallery";

// Revalidate page via ISR every 15 minutes
export const revalidate = 900;

export const metadata: Metadata = {
  title: "Photo Gallery | NEU Computer Club",
  description:
    "Explore event highlights, workshop memories, and photo galleries from NEU Computer Club, Department of CSE.",
  openGraph: {
    title: "Photo Gallery | NEU Computer Club",
    description:
      "Explore event highlights, workshop memories, and photo galleries from NEU Computer Club, Department of CSE.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Photo Gallery | NEU Computer Club",
    description:
      "Explore event highlights, workshop memories, and photo galleries from NEU Computer Club, Department of CSE.",
  },
};

type PageProps = {
  searchParams: Promise<{ search?: string; page?: string }>;
};

export default async function PublicGalleryPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";
  const initialPage = Number(resolvedParams.page) || 1;

  const images = await getCachedPublicGalleryImages();

  return (
    <main className="mx-auto w-full max-w-7xl px-6 sm:px-8 space-y-8 pt-10 lg:pt-14">
      <GalleryClient
        initialImages={images}
        initialSearch={searchQuery}
        initialPage={initialPage}
      />
    </main>
  );
}
