import { Prisma } from "@/generated/prisma/client";
import { CommitteeType, Status } from "@/generated/prisma/enums";

// 2025 Executive Committee Posts List
export const COMMITTEE_POSTS = [
  "President",
  "Vice-President",
  "General Secretary",
  "Assistant General Secretary",
  "Assistant Programming Secretary",
  "Assistant Editor Secretary",
  "Publicity & Publication Secretary",
  "Assistant Publicity & Publication Secretary",
  "Treasurer",
  "Programming Secretary",
  "Organizing Secretary",
  "Event Management Secretary",
  "Editor Secretary",
  "Sports Secretary",
  "Information Secretary",
  "Assistant Organizing Secretary",
  "Assistant Event Management Secretary",
  "Assistant Information Secretary",
  "Assistant Sports Secretary",
];

export async function seedCommittee(tx: Prisma.TransactionClient) {
  // 1. Create or ensure 2025 Executive Committee
  const committee = await tx.committee.upsert({
    where: {
      type_year: {
        type: CommitteeType.EXECUTIVE,
        year: 2025,
      },
    },
    update: { status: Status.ACTIVE },
    create: {
      type: CommitteeType.EXECUTIVE,
      year: 2025,
      status: Status.ACTIVE,
    },
  });

  // 2. Create Posts for the Committee
  const postsMap = new Map<string, string>(); // postTitle -> postId

  for (const postTitle of COMMITTEE_POSTS) {
    const existingPost = await tx.post.findFirst({
      where: { committeeId: committee.committeeId, postTitle },
    });

    const post = existingPost
      ? await tx.post.update({
          where: { postId: existingPost.postId },
          data: { status: Status.ACTIVE },
        })
      : await tx.post.create({
          data: {
            postTitle,
            committeeId: committee.committeeId,
            status: Status.ACTIVE,
          },
        });

    postsMap.set(postTitle, post.postId);
  }

  console.log(`✅ Seeded Executive Committee 2025 with ${postsMap.size} posts`);

  return { committee, postsMap };
}