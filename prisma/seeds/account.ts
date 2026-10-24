import * as bcrypt from "bcryptjs";
import { Role, Status } from "@/generated/prisma/enums";
import { Prisma } from "@/generated/prisma/client";

interface CandidateData {
  userId: string;
  name: string;
  postTitle: string;
  email: string;
}

// All Election Winners (Elected + Uncontested)
const WINNERS_DATA: CandidateData[] = [
  // Elected Winners
  { userId: "202004025", name: "Md Razib Mia", postTitle: "President", email: "president@neucc.ac.bd" },
  { userId: "202004010", name: "Jannatul Islam Zia", postTitle: "Vice-President", email: "vp@neucc.ac.bd" },
  { userId: "202104004", name: "KM Shofiullah Saymon", postTitle: "General Secretary", email: "gs@neucc.ac.bd" },
  { userId: "202104030", name: "Shemul Hossen", postTitle: "Assistant General Secretary", email: "ags@neucc.ac.bd" },
  { userId: "202104018", name: "Md. Shamim Hossain", postTitle: "Assistant Programming Secretary", email: "assistant.progsec@neucc.ac.bd" },
  { userId: "202204025", name: "Rifat Islam Khan", postTitle: "Assistant Editor Secretary", email: "assistant.editorsec@neucc.ac.bd" },
  { userId: "202204019", name: "Akkikul Haque Sajib", postTitle: "Publicity & Publication Secretary", email: "pubsec@neucc.ac.bd" },
  { userId: "202304014", name: "Md Mahbubur Rahman", postTitle: "Assistant Publicity & Publication Secretary", email: "assistant.pubsec@neucc.ac.bd" },

  // Uncontested Winners
  { userId: "202004006", name: "Foysal Sheikh", postTitle: "Treasurer", email: "treasurer@neucc.ac.bd" },
  { userId: "202004028", name: "M. Abrar Mahee", postTitle: "Programming Secretary", email: "progsec@neucc.ac.bd" },
  { userId: "202104019", name: "Apon Talukder", postTitle: "Organizing Secretary", email: "orgsec@neucc.ac.bd" },
  { userId: "202104015", name: "Md. Shahariyar Ahmed", postTitle: "Event Management Secretary", email: "eventsec@neucc.ac.bd" },
  { userId: "202104021", name: "Mahmuda Binte Asad", postTitle: "Editor Secretary", email: "editorsec@neucc.ac.bd" },
  { userId: "202104001", name: "Md. Mirajul Islam", postTitle: "Sports Secretary", email: "sportssec@neucc.ac.bd" },
  { userId: "202104025", name: "Ankita Saha", postTitle: "Information Secretary", email: "infosec@neucc.ac.bd" },
  { userId: "202204002", name: "Fiaze Ahamed", postTitle: "Assistant Organizing Secretary", email: "assistant.orgsec@neucc.ac.bd" },
  { userId: "202204016", name: "Naimul Islam Maruf", postTitle: "Assistant Event Management Secretary", email: "assistant.eventsec@neucc.ac.bd" },
  { userId: "202204012", name: "Najmul Huda", postTitle: "Assistant Information Secretary", email: "assistant.infosec@neucc.ac.bd" },
  { userId: "202204026", name: "Abdul Ahad", postTitle: "Assistant Sports Secretary", email: "assistant.sportssec@neucc.ac.bd" },
];

function calculateSession(userId: string): string {
  const prefix = userId.substring(0, 4);
  const startYear = parseInt(prefix, 10);
  if (isNaN(startYear)) return "2022-23";
  const endYear = (startYear + 1).toString().slice(-2);
  return `${startYear}-${endYear}`;
}

export async function seedAccounts(
  tx: Prisma.TransactionClient,
  committeeId: string,
  postsMap: Map<string, string>
) {
  const defaultPassword = "NEUCC@Password2025!";
  
  // 🔑 লুপের বাইরে মাত্র একবার হ্যাশ তৈরি করা হচ্ছে (cost factor 4 দেওয়াতে সুপার ফাস্ট হবে)
  const hashedPassword = await bcrypt.hash(defaultPassword, 4);

  const createdUsers: Array<{
    email: string;
    name: string;
    userId: string;
    role: Role;
    postTitle: string;
    isNew: boolean;
  }> = [];

  for (const candidate of WINNERS_DATA) {
    const postId = postsMap.get(candidate.postTitle);
    if (!postId) {
      console.warn(`⚠️ PostId not found for ${candidate.postTitle}`);
      continue;
    }

    const session = calculateSession(candidate.userId);
    const isPresident = candidate.postTitle === "President";
    const role = isPresident ? Role.ADMIN : Role.MODERATOR;

    const existingUser = await tx.user.findFirst({
      where: { OR: [{ userId: candidate.userId }, { email: candidate.email }] },
    });

    const user = existingUser
      ? await tx.user.update({
          where: { userId: existingUser.userId },
          data: {
            name: candidate.name,
            role,
            session,
            status: Status.ACTIVE,
          },
        })
      : await tx.user.create({
          data: {
            userId: candidate.userId,
            name: candidate.name,
            email: candidate.email,
            password: hashedPassword, // 👈 একই প্রি-হ্যাশড পাসওয়ার্ড সব অ্যাকাউন্টে ব্যবহৃত হচ্ছে
            role,
            session,
            status: Status.ACTIVE,
          },
        });

    await tx.userPost.upsert({
      where: { postId_userId: { postId, userId: user.userId } },
      update: { committeeId, status: Status.ACTIVE },
      create: {
        postId,
        userId: user.userId,
        committeeId,
        status: Status.ACTIVE,
      },
    });

    createdUsers.push({
      email: user.email,
      name: user.name,
      userId: user.userId,
      role: user.role,
      postTitle: candidate.postTitle,
      isNew: !existingUser,
    });
  }

  console.log(`✅ Seeded ${createdUsers.length} Executive Committee accounts`);

  return createdUsers;
}