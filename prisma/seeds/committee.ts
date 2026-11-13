import { Prisma } from "@/generated/prisma/client";
import { CommitteeType, Status } from "@/generated/prisma/enums";

// Standard Executive Committee Posts List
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

// Standard Election Committee Posts List
export const ELECTION_COMMITTEE_POSTS = [
  "Chief Election Commissioner",
  "Election Commissioner",
  "Assistant Election Commissioner",
  "Member, Election Commission",
];

export const SEED_YEARS = [2023, 2024, 2025, 2026] as const;

export interface CommitteeYearData {
  year: number;
  executiveCommitteeId: string;
  executivePostsMap: Map<string, string>; // postTitle -> postId
  electionCommitteeId: string;
  electionPostsMap: Map<string, string>; // postTitle -> postId
}

export async function seedCommittee(tx: Prisma.TransactionClient) {
  const committeeDataByYear = new Map<number, CommitteeYearData>();

  for (const year of SEED_YEARS) {
    // 💡 Only 2026 Executive Committee is ACTIVE; all other committees and election committees are CLOSED
    const isExecutiveActive = year === 2026;
    const execStatus = isExecutiveActive ? Status.ACTIVE : Status.CLOSED;

    // 1. Create or ensure Executive Committee
    const executiveCommittee = await tx.committee.upsert({
      where: {
        type_year: {
          type: CommitteeType.EXECUTIVE,
          year,
        },
      },
      update: { status: execStatus },
      create: {
        type: CommitteeType.EXECUTIVE,
        year,
        status: execStatus,
      },
    });

    // Create Posts for the Executive Committee
    const executivePostsMap = new Map<string, string>();
    for (const postTitle of COMMITTEE_POSTS) {
      const existingPost = await tx.post.findFirst({
        where: { committeeId: executiveCommittee.committeeId, postTitle },
      });

      const post = existingPost
        ? await tx.post.update({
            where: { postId: existingPost.postId },
            data: { status: execStatus },
          })
        : await tx.post.create({
            data: {
              postTitle,
              committeeId: executiveCommittee.committeeId,
              status: execStatus,
            },
          });

      executivePostsMap.set(postTitle, post.postId);
    }

    // 2. Create or ensure Election Committee (All Election Committees are CLOSED)
    const electionCommittee = await tx.committee.upsert({
      where: {
        type_year: {
          type: CommitteeType.ELECTION,
          year,
        },
      },
      update: { status: Status.CLOSED },
      create: {
        type: CommitteeType.ELECTION,
        year,
        status: Status.CLOSED,
      },
    });

    // Create Posts for the Election Committee (All CLOSED)
    const electionPostsMap = new Map<string, string>();
    for (const postTitle of ELECTION_COMMITTEE_POSTS) {
      const existingPost = await tx.post.findFirst({
        where: { committeeId: electionCommittee.committeeId, postTitle },
      });

      const post = existingPost
        ? await tx.post.update({
            where: { postId: existingPost.postId },
            data: { status: Status.CLOSED },
          })
        : await tx.post.create({
            data: {
              postTitle,
              committeeId: electionCommittee.committeeId,
              status: Status.CLOSED,
            },
          });

      electionPostsMap.set(postTitle, post.postId);
    }

    committeeDataByYear.set(year, {
      year,
      executiveCommitteeId: executiveCommittee.committeeId,
      executivePostsMap,
      electionCommitteeId: electionCommittee.committeeId,
      electionPostsMap,
    });

    console.log(
      `✅ Seeded Executive (${executivePostsMap.size} posts, ${execStatus}) & Election (${electionPostsMap.size} posts, CLOSED) Committees for ${year}`
    );
  }

  // Double ensure all non-2026-executive committees and their posts are CLOSED
  await tx.committee.updateMany({
    where: {
      NOT: {
        type: CommitteeType.EXECUTIVE,
        year: 2026,
      },
    },
    data: { status: Status.CLOSED },
  });

  await tx.post.updateMany({
    where: {
      committee: {
        NOT: {
          type: CommitteeType.EXECUTIVE,
          year: 2026,
        },
      },
    },
    data: { status: Status.CLOSED },
  });

  // Active 2026 committee returned for backwards compatibility
  const activeYearData = committeeDataByYear.get(2026)!;

  const committee = await tx.committee.findUniqueOrThrow({
    where: { committeeId: activeYearData.executiveCommitteeId },
  });

  const electionCommittee = await tx.committee.findUniqueOrThrow({
    where: { committeeId: activeYearData.electionCommitteeId },
  });

  return {
    committee,
    postsMap: activeYearData.executivePostsMap,
    electionCommittee,
    electionPostsMap: activeYearData.electionPostsMap,
    committeeDataByYear,
  };
}
