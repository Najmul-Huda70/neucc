import { Prisma } from "@/generated/prisma/client";
import { SponsorTier } from "@/generated/prisma/enums";

interface RawSponsorInput {
  name: string;
  photoId: string; // Unsplash Photo ID
  website: string;
}

// 📐 1:1 Square Ratio URL Helper for Logos (400x400)
function getSquareLogoUrl(photoId: string): string {
  return `https://images.unsplash.com/photo-${photoId}?w=400&h=400&fit=crop&crop=center&q=80`;
}

export async function seedSponsors(tx: Prisma.TransactionClient) {
  // 1. Clear existing event sponsors and sponsors
  await tx.eventSponsor.deleteMany();
  await tx.sponsor.deleteMany();

  // 2. Define 12 Standard Sponsors
  const rawSponsors: RawSponsorInput[] = [
    {
      name: "GitHub Education",
      photoId: "1618401471353-b98afee0b2eb",
      website: "https://education.github.com",
    },
    {
      name: "Vercel Inc.",
      photoId: "1551288049-bebda4e38f71",
      website: "https://vercel.com",
    },
    {
      name: "Brain Station 23",
      photoId: "1486406146926-c627a92ad1ab",
      website: "https://brainstation-23.com",
    },
    {
      name: "bKash Limited",
      photoId: "1559526324-4b87b5e36e44",
      website: "https://www.bkash.com",
    },
    {
      name: "Robi Axiata PLC",
      photoId: "1516321318423-f06f85e504b3",
      website: "https://www.robi.com.bd",
    },
    {
      name: "JetBrains",
      photoId: "1555066931-4365d14bab8c",
      website: "https://www.jetbrains.com",
    },
    {
      name: "DigitalOcean",
      photoId: "1451187580459-43490279c0fa",
      website: "https://www.digitalocean.com",
    },
    {
      name: "SSLCommerz",
      photoId: "1563986768609-322da13575f3",
      website: "https://sslcommerz.com",
    },
    {
      name: "Therap Java Fest",
      photoId: "1517694712202-14dd9538aa97",
      website: "https://therapservices.net",
    },
    {
      name: "Pathao Ltd",
      photoId: "1526304640581-d334cdbbf45e",
      website: "https://pathao.com",
    },
    {
      name: "Grameenphone Ltd",
      photoId: "1522071820081-009f0129c71c",
      website: "https://www.grameenphone.com",
    },
    {
      name: "Square IT Solutions",
      photoId: "1497366216548-37526070297c",
      website: "https://squaregroup.com",
    },
  ];

  // 3. Insert 12 Sponsors into DB
  const createdSponsors = [];
  for (const item of rawSponsors) {
    const sponsor = await tx.sponsor.create({
      data: {
        name: item.name,
        logoUrl: getSquareLogoUrl(item.photoId),
        website: item.website,
      },
    });
    createdSponsors.push(sponsor);
  }

  console.log(`✅ Seeded ${createdSponsors.length} sponsors successfully!`);

  // 4. Attach Sponsors to Existing Events
  const events = await tx.events.findMany({
    take: 6, // Take first 6 events to attach sponsors to
  });

  if (events.length === 0) {
    console.log("⚠️ No events found to assign sponsors to. Skipping EventSponsor seed.");
    return { sponsorsCount: createdSponsors.length, eventSponsorsCount: 0 };
  }

  const tiers = [
    SponsorTier.TITLE,
    SponsorTier.PLATINUM,
    SponsorTier.GOLD,
    SponsorTier.SILVER,
  ];

  let eventSponsorCount = 0;

  // Attach 3 to 4 sponsors for each event
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    // Select a unique slice of sponsors for this event
    const assignedSponsors = [
      createdSponsors[(i * 2) % createdSponsors.length],
      createdSponsors[(i * 2 + 1) % createdSponsors.length],
      createdSponsors[(i * 2 + 2) % createdSponsors.length],
    ];

    for (let j = 0; j < assignedSponsors.length; j++) {
      const sponsor = assignedSponsors[j];

      await tx.eventSponsor.create({
        data: {
          eventId: event.eventId,
          sponsorId: sponsor.sponsorId,
          tier: tiers[j % tiers.length],
          contactPerson: `Representative of ${sponsor.name}`,
          email: `sponsor@${sponsor.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
          phone: `+8801700000${i}${j}`,
          displayOrder: j + 1,
          isPublic: true,
          comment: `Confirmed partnership for ${event.title}`,
        },
      });

      eventSponsorCount++;
    }
  }

  console.log(`✅ Successfully linked ${eventSponsorCount} EventSponsor entries across ${events.length} events!`);

  return {
    sponsorsCount: createdSponsors.length,
    eventSponsorsCount: eventSponsorCount,
  };
}