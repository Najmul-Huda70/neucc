import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getGalleryImageById,
  getEventsForGallerySelect,
} from "@/lib/services/gallery";
import GalleryForm from "@/components/gallery/GalleryForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Gallery Image | NEUCC Dashboard",
  description: "Update details or crop for existing gallery photo.",
};

interface EditGalleryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditGalleryPage({ params }: EditGalleryPageProps) {
  const { id } = await params;
  const [image, events] = await Promise.all([
    getGalleryImageById(id),
    getEventsForGallerySelect(),
  ]);

  if (!image) {
    notFound();
  }

  return <GalleryForm initialData={image} events={events} />;
}
