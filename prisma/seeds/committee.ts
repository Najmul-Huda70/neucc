import { Prisma } from "@/generated/prisma/client";
import { CommitteeType, Status } from "@/generated/prisma/enums";

// 2025 Executive Committee Posts List
export const COMMITTEE_POSTS = [
  "President",
  "Vice-President",
  "General Secretary",
  "Assistant General Secretary",
  "Organizing Secretary",
  "Assistant Organizing Secretary",
  "Treasurer",
  "Programming Secretary",
  "Assistant Programming Secretary",
  "Event Management Secretary",
  "Assistant Event Management Secretary",
  "Publicity & Publication Secretary",
  "Assistant Publicity & Publication Secretary",
  "Editor Secretary",
  "Assistant Editor Secretary",
  "Information Secretary",
  "Assistant Information Secretary",
  "Sports Secretary",
  "Assistant Sports Secretary",
];

// 2025 Election Committee Posts List
export const ELECTION_COMMITTEE_POSTS = [
  "Chief Election Commissioner",
  "Election Commissioner",
  "Assistant Election Commissioner",
  "Member, Election Commission",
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

  // 2. Create Posts for the Executive Committee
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

  // 3. Create or ensure 2025 Election Committee
  const electionCommittee = await tx.committee.upsert({
    where: {
      type_year: {
        type: CommitteeType.ELECTION,
        year: 2025,
      },
    },
    update: { status: Status.ACTIVE },
    create: {
      type: CommitteeType.ELECTION,
      year: 2025,
      status: Status.ACTIVE,
    },
  });

  const electionPostsMap = new Map<string, string>();
  for (const postTitle of ELECTION_COMMITTEE_POSTS) {
    const existingPost = await tx.post.findFirst({
      where: { committeeId: electionCommittee.committeeId, postTitle },
    });

    const post = existingPost
      ? await tx.post.update({
          where: { postId: existingPost.postId },
          data: { status: Status.ACTIVE },
        })
      : await tx.post.create({
          data: {
            postTitle,
            committeeId: electionCommittee.committeeId,
            status: Status.ACTIVE,
          },
        });

    electionPostsMap.set(postTitle, post.postId);
  }

  console.log(`✅ Seeded Executive Committee 2025 with ${postsMap.size} posts`);
  console.log(`✅ Seeded Election Committee 2025 with ${electionPostsMap.size} posts`);

  return { committee, postsMap, electionCommittee, electionPostsMap };
}