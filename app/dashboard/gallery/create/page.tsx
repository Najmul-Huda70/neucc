import { Metadata } from "next";
import { getEventsForGallerySelect } from "@/lib/services/gallery";
import GalleryForm from "@/components/gallery/GalleryForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Upload Gallery Image | NEUCC Dashboard",
  description: "Upload and format a new image for the club gallery or hero banner.",
};

export default async function CreateGalleryPage() {
  const events = await getEventsForGallerySelect();

  return <GalleryForm events={events} />;
}
