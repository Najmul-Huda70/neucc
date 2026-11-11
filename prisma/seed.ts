import { prisma } from "@/lib/prisma";
import {
  seedCommittee,
  seedAccounts,
  seedSarokCategories,
  seedEvents,
  seedStandaloneGallery,
  seedSponsors,
  seedMessages,
} from "./seeds";

async function main() {
  console.log("🌱 Starting Database Seeding Process...\n");

  await prisma.$transaction(
    async (tx) => {
      // 1. Seed Committees (Executive, Election, etc.)
      console.log("📌 Step 1: Seeding Committees...");
      const { committee, postsMap, electionCommittee, electionPostsMap } = await seedCommittee(tx);

      // 2. Seed User Accounts & Roles (President, Moderators, Members)
      console.log("📌 Step 2: Seeding User Accounts...");
      await seedAccounts(tx, committee.committeeId, postsMap, electionCommittee.committeeId, electionPostsMap);

      // 3. Seed Sarok / Memorandums
      console.log("📌 Step 3: Seeding Sarok Data...");
      await seedSarokCategories(tx);

      // 4. Seed Events (with nested 4:3 Gallery Images & 2.2:1 Banners)
      console.log("📌 Step 4: Seeding Events & Event Galleries...");
      await seedEvents(tx, committee.committeeId);

      // 5. Seed Standalone Galleries (5x Hero [2.25:1] + 12x Regular [4:3])
      console.log("📌 Step 5: Seeding Standalone Gallery Images...");
      await seedStandaloneGallery(tx);

      // 6. Seed Sponsors & Attach to Events
      console.log("📌 Step 6: Seeding Sponsors & Event-Sponsor Relations...");
      await seedSponsors(tx);

      // 7. Seed Chairman & Advisor Messages
      console.log("📌 Step 7: Seeding Leadership Messages...");
      await seedMessages(tx);
    },
    {
      maxWait: 10000,
      timeout: 120000,
    }
  );

  console.log("\n🎉 Database Seeding Completed Successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Database Seeding Failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });