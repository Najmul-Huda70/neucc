import { Prisma } from "@/generated/prisma/client";

interface StandaloneGalleryInput {
  imageId: string; // Unsplash Photo ID
  caption: string;
  location: string;
  isHero: boolean;
  isPublic: boolean;
  width: number;
  height: number;
}

// 📐 Dynamic Aspect Ratio URL Helper (Unsplash Only)
function getUnsplashUrl(photoId: string, width: number, height: number): string {
  return `https://images.unsplash.com/photo-${photoId}?w=${width}&h=${height}&fit=crop&crop=entropy&q=80`;
}

export async function seedStandaloneGallery(tx: Prisma.TransactionClient) {
  // 1. Delete standalone gallery images (where eventId is null)
  await tx.gallery.deleteMany({
    where: {
      eventId: null,
    },
  });

  const baseDate = new Date("2025-01-01T10:00:00.000Z");

  // 2. Define 5 Hero Images (2.25:1 Ratio -> 1800x800)
  const heroImages: StandaloneGalleryInput[] = [
    {
      imageId: "1517245386807-bb43f82c33c4",
      caption: "Netrokona University Computer Club Central Campus Community",
      location: "Main Campus Plaza, Netrokona University",
      isHero: true,
      isPublic: true,
      width: 1800,
      height: 800, // 📷 2.25:1 Aspect Ratio (1800x800)
    },
    {
      imageId: "1522071820081-009f0129c71c",
      caption: "Empowering Next-Gen Software Engineers & Tech Leaders",
      location: "Central Academic Building",
      isHero: true,
      isPublic: true,
      width: 1800,
      height: 800,
    },
    {
      imageId: "1531482615713-2afd69097998",
      caption: "Collaborative Learning & Open Source Hackathon Sessions",
      location: "Software Innovation Lab",
      isHero: true,
      isPublic: true,
      width: 1800,
      height: 800,
    },
    {
      imageId: "1511578314322-379afb476865",
      caption: "Annual Technology Summit & Innovation Expo Showcase",
      location: "University Auditorium",
      isHero: true,
      isPublic: true,
      width: 1800,
      height: 800,
    },
    {
      imageId: "1524178232363-1fb2b075b655",
      caption: "Inspiring Mentorship & Interactive Tech Talk Gatherings",
      location: "Seminar Hall A",
      isHero: true,
      isPublic: true,
      width: 1800,
      height: 800,
    },
  ];

  // 3. Define 12 Regular Images (4:3 Ratio -> 800x600)
  const regularImages: StandaloneGalleryInput[] = [
    {
      imageId: "1504384308090-c894fdcc538d",
      caption: "Students actively engaged in late-night problem solving",
      location: "Computer Lab 1",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600, // 📷 4:3 Aspect Ratio (800x600)
    },
    {
      imageId: "1515187029135-18ee286d815b",
      caption: "Team brainstorm session for upcoming intra-university contest",
      location: "Club Lounge",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1526374965328-7f61d4dc18c5",
      caption: "Hands-on algorithm demonstration using modern IDE tools",
      location: "Software Lab 2",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1555066931-4365d14bab8c",
      caption: "Writing clean & modular source code for competitive programming",
      location: "Academic Building B",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1618401471353-b98afee0b2eb",
      caption: "Git & GitHub open-source workflow workshop setup",
      location: "Lab 301",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1556075798-4825dfaaf498",
      caption: "Debugging complex data structures in C++",
      location: "TTC Temporary Campus",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1475721027785-f74eccf877e2",
      caption: "Keynote presentation during career roadmap seminar",
      location: "Main Auditorium",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1540575467063-178a50c2df87",
      caption: "Audience watching technical demonstration live on screen",
      location: "Central Conference Center",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1517694712202-14dd9538aa97",
      caption: "Developer workspace setup during web development boot camp",
      location: "Lab 202",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1531403009284-440f080d1e12",
      caption: "UI/UX component design wireframing discussion",
      location: "Design Studio Room",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1573164713988-8665fc963095",
      caption: "Women in Tech panel discussion & leadership networking",
      location: "Conference Room A",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
    {
      imageId: "1488521787991-ed7bbaae773c",
      caption: "Club volunteers conducting basic computing awareness drive",
      location: "Local High School, Netrokona",
      isHero: false,
      isPublic: true,
      width: 800,
      height: 600,
    },
  ];

  // 4. Combine and format data for Prisma Gallery Model
  const allGalleryInputs = [...heroImages, ...regularImages];

  const galleryData = allGalleryInputs.map((item, index) => {
    const itemDate = new Date(baseDate);
    itemDate.setDate(baseDate.getDate() + index * 5);

    return {
      eventId: null, // 👈 No eventId attached
      imageUrl: getUnsplashUrl(item.imageId, item.width, item.height),
      caption: item.caption,
      location: item.location,
      date: itemDate,
      isHero: item.isHero,
      isPublic: item.isPublic,
    };
  });

  // 5. Seed into database
  const createdGallery = await tx.gallery.createMany({
    data: galleryData,
  });

  console.log(
    `✅ Successfully seeded ${createdGallery.count} standalone gallery items (5 Hero [2.25:1] + 12 Regular [4:3])!`
  );
  return createdGallery;
}