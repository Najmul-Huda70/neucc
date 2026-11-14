import { prisma } from "@/lib/prisma";



export const publicGallerySelect = {

  galleryId: true,

  imageUrl: true,

  caption: true,

  location: true,

  date: true,

  isHero: true,

  isPublic: true,

  eventId: true,

  event: {

    select: {

      title: true,

      slug: true,

    },

  },

};



// Public Gallery Page Images
export async function getPublicGalleryImages() {
  try {
    const images = await prisma.gallery.findMany({
      where: {
        isPublic: true,
        isHero: false,
      },
      orderBy: { createdAt: "desc" },
      select: publicGallerySelect,
    });

    return images;
  } catch (error) {
    console.error("Error fetching public gallery images:", error);
    return [];
  }
}

// Cached Public Gallery Images (15 Minutes Cache)
export const getCachedPublicGalleryImages = unstable_cache(
  async () => getPublicGalleryImages(),
  ["public-gallery-images-cache"],
  {
    revalidate: 900, // 15 minutes
    tags: ["gallery", "public-gallery"],
  }
);



// Public Hero Slider Images (SSR Ready)

import { unstable_cache } from "next/cache";

async function fetchHeroGalleryImages() {
  try {
    const images = await prisma.gallery.findMany({
      where: {
        isHero: true,
        isPublic: true,
      },
      select: {
        galleryId: true,
        imageUrl: true,
        caption: true,
        location: true,
        date: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return images;
  } catch (error) {
    console.error("Error in fetchHeroGalleryImages:", error);
    return [];
  }
}

// Cached Hero Gallery Images (30 Minutes Cache)
export const getHeroGalleryImages = unstable_cache(
  async () => fetchHeroGalleryImages(),
  ["hero-gallery-images-cache"],
  {
    revalidate: 1800, // 30 minutes
    tags: ["hero-gallery"],
  }
);

// Admin Gallery Management (All images including private)
export async function getAdminGalleryImages() {
  try {
    const images = await prisma.gallery.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        galleryId: true,
        imageUrl: true,
        caption: true,
        location: true,
        date: true,
        isHero: true,
        isPublic: true,
        eventId: true,
        event: {
          select: {
            title: true,
            slug: true,
          },
        },
      },
    });

    return images.map((img) => ({
      ...img,
      date: img.date ? img.date.toISOString() : null,
    }));
  } catch (error) {
    console.error("Error in getAdminGalleryImages:", error);
    return [];
  }
}

// Single Gallery Item by ID (for Edit Page)
export async function getGalleryImageById(galleryId: string) {
  try {
    const img = await prisma.gallery.findUnique({
      where: { galleryId },
      include: {
        event: {
          select: {
            eventId: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    if (!img) return null;

    return {
      ...img,
      date: img.date ? img.date.toISOString().split("T")[0] : null,
    };
  } catch (error) {
    console.error("Error in getGalleryImageById:", error);
    return null;
  }
}

// Events List for Gallery dropdown selection
export async function getEventsForGallerySelect() {
  try {
    return await prisma.events.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        eventId: true,
        title: true,
      },
    });
  } catch (error) {
    console.error("Error in getEventsForGallerySelect:", error);
    return [];
  }
}
