"use client";
import {
  Card,
  SectionHeader,
} from "@/components/ui";

import Image from "next/image";
import { motion } from "framer-motion";

export interface GalleryImage {
  galleryId: string;
  imageUrl: string;
  caption?: string | null;
  location?: string | null;
  date?: Date | string | null;
  isHero?: boolean;
  isPublic?: boolean;
  eventId?: string | null;
  event?: {
    slug: string;
    title: string;
  } | null;
}

interface GallerySectionProps {
  images: GalleryImage[];
}

export default function GallerySection({ images }: GallerySectionProps) {
  if (!images || images.length === 0) return null;

  // Optimize memory and GPU by capping active marquee items to top 16 photos
  const showcasePool = images.slice(0, 16);
  const half = Math.ceil(showcasePool.length / 2);
  const row1 = showcasePool.slice(0, half);
  const row2 = showcasePool.slice(half);

  // Seamless looping image duplication (minimal DOM nodes)
  const row1Images = [...row1, ...row1, ...row1];
  const row2Images = row2.length > 0 ? [...row2, ...row2, ...row2] : [];

  return (
    <section className="w-full overflow-hidden bg-(--bg-app)">
      <div className="space-y-12">
        {/* Header Section with max-w-7xl alignment */}
        <div className="mx-auto w-full max-w-7xl px-6 sm:px-8">
          <SectionHeader
            title="Life at NEUCC"
            subtitle="Glimpses of our activities, events, and memorable moments"
          />
        </div>

        {/* Gallery Motion Container (Full Width Marquee) */}
        <div className="relative w-full overflow-hidden space-y-4 sm:space-y-6">
          {/* Left & Right Gradient Overlay */}
          <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-(--bg-app) to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-(--bg-app) to-transparent z-10 pointer-events-none" />

          {/* Row 1: Right to Left (0% -> -33.33%) */}
          <div className="flex w-max">
            <motion.div
              className="flex gap-4 sm:gap-6 pr-4 sm:pr-6"
              animate={{
                x: ["0%", "-33.333%"],
              }}
              transition={{
                ease: "linear",
                duration: 35,
                repeat: Infinity,
              }}
            >
              {row1Images.map((img, idx) => {
                const cardTitle = img.caption || img.event?.title || "NEUCC Gallery Image";
                return (
                  <Card
                    key={`row1-${img.galleryId}-${idx}`}
                    padding="none"
                    className="group relative aspect-4/3 h-48 sm:h-56 shrink-0 overflow-hidden bg-(--bg-subtle) hover:-translate-y-1 transition duration-300"
                  >
                    <Image
                      src={img.imageUrl}
                      alt={cardTitle}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 256px, 320px"
                    />
                  </Card>
                );
              })}
            </motion.div>
          </div>

          {/* Row 2: Left to Right (-33.33% -> 0%) */}
          {row2Images.length > 0 && (
            <div className="flex w-max">
              <motion.div
                className="flex gap-4 sm:gap-6 pr-4 sm:pr-6"
                animate={{
                  x: ["-33.333%", "0%"],
                }}
                transition={{
                  ease: "linear",
                  duration: 35,
                  repeat: Infinity,
                }}
              >
                {row2Images.map((img, idx) => {
                  const cardTitle = img.caption || img.event?.title || "NEUCC Gallery Image";
                  return (
                    <Card
                      key={`row2-${img.galleryId}-${idx}`}
                      padding="none"
                      className="group relative aspect-4/3 h-48 sm:h-56 shrink-0 overflow-hidden bg-(--bg-subtle) hover:-translate-y-1 transition duration-300"
                    >
                      <Image
                        src={img.imageUrl}
                        alt={cardTitle}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 640px) 256px, 320px"
                      />
                    </Card>
                  );
                })}
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
