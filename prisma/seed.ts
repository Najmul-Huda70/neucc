import crypto from "crypto";
if (!globalThis.crypto) {
  // @ts-ignore
  globalThis.crypto = crypto.webcrypto || crypto;
}

import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import {
  seedCommittee,
  seedAccounts,
  seedSarokCategories,
  seedNotices,
  seedEvents,
  seedStandaloneGallery,
  seedSponsors,
  seedMessages,
} from "./seeds";

async function main() {
  console.log("🌱 Starting Database Seeding Process...\n");

  const db = prisma as unknown as Prisma.TransactionClient;

  // 1. Seed Committees (Executive, Election, etc. for 2023, 2024, 2025, 2026)
  console.log("📌 Step 1: Seeding Committees (2023 - 2026)...");
  const { committee, postsMap, electionCommittee, electionPostsMap, committeeDataByYear } = await seedCommittee(db);

  // 2. Seed User Accounts & Roles (President, Moderators, Members)
  console.log("📌 Step 2: Seeding User Accounts & Committee Assignments...");
  await seedAccounts(db, committeeDataByYear);

  // 3. Seed Sarok / Memorandums
  console.log("📌 Step 3: Seeding Sarok Data...");
  await seedSarokCategories(db);

  // 4. Seed 25 Dummy Notices
  console.log("📌 Step 4: Seeding Official Notices...");
  await seedNotices(db, committee.committeeId);

  // 5. Seed Events (with nested 4:3 Gallery Images & 2.2:1 Banners)
  console.log("📌 Step 5: Seeding Events & Event Galleries...");
  await seedEvents(db, committee.committeeId);

  // 6. Seed Standalone Galleries (5x Hero [2.25:1] + 12x Regular [4:3])
  console.log("📌 Step 6: Seeding Standalone Gallery Images...");
  await seedStandaloneGallery(db);

  // 7. Seed Sponsors & Attach to Events
  console.log("📌 Step 7: Seeding Sponsors & Event-Sponsor Relations...");
  await seedSponsors(db);

  // 8. Seed Chairman & Advisor Messages
  console.log("📌 Step 8: Seeding Leadership Messages...");
  await seedMessages(db);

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