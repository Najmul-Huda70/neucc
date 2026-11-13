import { Suspense } from "react";
import { Metadata } from "next";
import { getAdminGalleryImages } from "@/lib/services/gallery";
import GalleryDashboardClient from "@/components/gallery/GalleryDashboardClient";
import GallerySkeleton from "@/components/gallery/GallerySkeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery Management | NEUCC Dashboard",
  description: "Upload, manage, and curate event and hero photos for NEU Computer Club.",
};

async function GalleryContent() {
  const images = await getAdminGalleryImages();
  return <GalleryDashboardClient initialImages={images} />;
}

export default function DashboardGalleriesPage() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<GallerySkeleton />}>
        <GalleryContent />
      </Suspense>
    </div>
  );
}
