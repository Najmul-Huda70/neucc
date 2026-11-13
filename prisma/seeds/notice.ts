import { Prisma } from "@/generated/prisma/client";
import { CommitteeType, Role, Status } from "@/generated/prisma/enums";

export const DUMMY_PDF_URL = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

interface DummyNoticeItem {
  noticeId: string;
  subject: string;
  shortName: string; // Must match shortName in Sarok category
  isSignatoryApproved: boolean;
  isPublic: boolean;
  daysAgo: number;
}

export const DUMMY_NOTICES_DATA: DummyNoticeItem[] = [
  {
    noticeId: "a1b2c3d4-0001-4000-8000-000000000001",
    subject: "Notice Regarding 15th Executive Committee Meeting (EM-15/2025)",
    shortName: "EM",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 1,
  },
  {
    noticeId: "a1b2c3d4-0002-4000-8000-000000000002",
    subject: "Announcement of Annual General Assembly 2025 and Agenda Outline",
    shortName: "GA",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 3,
  },
  {
    noticeId: "a1b2c3d4-0003-4000-8000-000000000003",
    subject: "Call for Registration: Intra-University Programming Contest (IUPC 2025)",
    shortName: "PC",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 5,
  },
  {
    noticeId: "a1b2c3d4-0004-4000-8000-000000000004",
    subject: "Notice on Observance of National Mourning Day and Discussion Session",
    shortName: "ND",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 7,
  },
  {
    noticeId: "a1b2c3d4-0005-4000-8000-000000000005",
    subject: "General Circular: Annual Membership Registration & Renewal (2025-2026)",
    shortName: "MB",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 9,
  },
  {
    noticeId: "a1b2c3d4-0006-4000-8000-000000000006",
    subject: "Hands-on Workshop on Competitive Programming and Problem Solving",
    shortName: "WT",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 12,
  },
  {
    noticeId: "a1b2c3d4-0007-4000-8000-000000000007",
    subject: "Publication of Audited Financial Statement for Fiscal Year 2024-2025",
    shortName: "FA",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 15,
  },
  {
    noticeId: "a1b2c3d4-0008-4000-8000-000000000008",
    subject: "Urgent Notice: Temporary Suspension of Club Lab Room for Maintenance",
    shortName: "EN",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 18,
  },
  {
    noticeId: "a1b2c3d4-0009-4000-8000-000000000009",
    subject: "Condolence Notice on the Sad Demise of Respected Faculty Advisor",
    shortName: "SS",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 21,
  },
  {
    noticeId: "a1b2c3d4-0010-4000-8000-000000000010",
    subject: "Formal Signing of Strategic Partnership and MoU with Tech Innovators Ltd",
    shortName: "CM",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 24,
  },
  {
    noticeId: "a1b2c3d4-0011-4000-8000-000000000011",
    subject: "National Conference on Artificial Intelligence and Next-Gen Computing",
    shortName: "SC",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 28,
  },
  {
    noticeId: "a1b2c3d4-0012-4000-8000-000000000012",
    subject: "Press Release: NEUCC Delegation Secures Championship at Regional Hackathon",
    shortName: "PR",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 32,
  },
  {
    noticeId: "a1b2c3d4-0013-4000-8000-000000000013",
    subject: "Official Announcement of Outstanding Club Contribution Awards 2025",
    shortName: "AR",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 36,
  },
  {
    noticeId: "a1b2c3d4-0014-4000-8000-000000000014",
    subject: "Notification of Proposed Constitution Amendments & Feedback Window",
    shortName: "CP",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 40,
  },
  {
    noticeId: "a1b2c3d4-0015-4000-8000-000000000015",
    subject: "Executive Committee Emergency Meeting Regarding Upcoming Tech Fest Budget",
    shortName: "EM",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 45,
  },
  {
    noticeId: "a1b2c3d4-0016-4000-8000-000000000016",
    subject: "Formation of Volunteer Sub-Committee for Spring 2025 Student Orientation",
    shortName: "NO",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 50,
  },
  {
    noticeId: "a1b2c3d4-0017-4000-8000-000000000017",
    subject: "Confidential Show Cause Notice Regarding Code of Conduct Violation (Ref: SN-01/25)",
    shortName: "SN",
    isSignatoryApproved: true,
    isPublic: false,
    daysAgo: 55,
  },
  {
    noticeId: "a1b2c3d4-0018-4000-8000-000000000018",
    subject: "Call for Innovation Grants: Student Hardware and Software Projects",
    shortName: "PC",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 60,
  },
  {
    noticeId: "a1b2c3d4-0019-4000-8000-000000000019",
    subject: "Three-Day Hands-on Bootcamp on Cloud Computing & DevOps Architecture",
    shortName: "WT",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 65,
  },
  {
    noticeId: "a1b2c3d4-0020-4000-8000-000000000020",
    subject: "Notice on Annual Audit and Return of Club Robotics Equipment & Books",
    shortName: "OT",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 70,
  },
  {
    noticeId: "a1b2c3d4-0021-4000-8000-000000000021",
    subject: "Schedule for Club Official T-Shirt, Kit and ID Card Distribution",
    shortName: "NO",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 75,
  },
  {
    noticeId: "a1b2c3d4-0022-4000-8000-000000000022",
    subject: "Notice on Event Calendar & Orientation Program for Newly Enrolled Members",
    shortName: "EV",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 80,
  },
  {
    noticeId: "a1b2c3d4-0023-4000-8000-000000000023",
    subject: "Show Cause Notice Regarding Unauthorized Public Communication (Ref: SN-02/25)",
    shortName: "SN",
    isSignatoryApproved: false,
    isPublic: false,
    daysAgo: 85,
  },
  {
    noticeId: "a1b2c3d4-0024-4000-8000-000000000024",
    subject: "Draft Resolution Notice: Executive Committee Mid-Term Evaluation",
    shortName: "EM",
    isSignatoryApproved: false,
    isPublic: false,
    daysAgo: 90,
  },
  {
    noticeId: "a1b2c3d4-0025-4000-8000-000000000025",
    subject: "Celebration of Victory Day 2025: IT Exhibition and Cultural Evening",
    shortName: "ND",
    isSignatoryApproved: true,
    isPublic: true,
    daysAgo: 95,
  },
];

export async function seedNotices(
  tx: Prisma.TransactionClient,
  preferredCommitteeId?: string
) {
  console.log("Seeding 25 Dummy Notices with W3C PDF Link...");

  // 1. Resolve committee ID
  let targetCommitteeId = preferredCommitteeId;
  if (!targetCommitteeId) {
    const committee = await tx.committee.findFirst({
      where: {
        type: CommitteeType.EXECUTIVE,
        status: Status.ACTIVE,
      },
      orderBy: { year: "desc" },
    });
    targetCommitteeId = committee?.committeeId;
  }

  if (!targetCommitteeId) {
    // Fallback: any committee
    const fallbackCommittee = await tx.committee.findFirst();
    if (!fallbackCommittee) {
      console.warn("⚠️ No committee found to attach notices. Skipping seedNotices.");
      return;
    }
    targetCommitteeId = fallbackCommittee.committeeId;
  }

  // 2. Resolve signatory user
  const adminUser = await tx.user.findFirst({
    where: { role: Role.ADMIN },
    select: { userId: true },
  });
  const defaultSignatoryId = adminUser?.userId || "202004025";

  // Optional secondary signatory for realistic testing
  const moderatorUser = await tx.user.findFirst({
    where: { role: Role.MODERATOR },
    select: { userId: true },
  });
  const alternateSignatoryId = moderatorUser?.userId || defaultSignatoryId;

  // 3. Upsert 25 dummy notices
  let count = 0;
  for (const [index, item] of DUMMY_NOTICES_DATA.entries()) {
    const signatoryId = index % 4 === 0 ? alternateSignatoryId : defaultSignatoryId;
    const createdAtDate = new Date(Date.now() - item.daysAgo * 24 * 60 * 60 * 1000);

    await tx.notice.upsert({
      where: { noticeId: item.noticeId },
      update: {
        subject: item.subject,
        shortName: item.shortName,
        committeeId: targetCommitteeId,
        signatoryId,
        noticeUrl: DUMMY_PDF_URL,
        isSignatoryApproved: item.isSignatoryApproved,
        isPublic: item.isPublic,
        updatedAt: createdAtDate,
      },
      create: {
        noticeId: item.noticeId,
        subject: item.subject,
        shortName: item.shortName,
        committeeId: targetCommitteeId,
        signatoryId,
        noticeUrl: DUMMY_PDF_URL,
        isSignatoryApproved: item.isSignatoryApproved,
        isPublic: item.isPublic,
        createdAt: createdAtDate,
        updatedAt: createdAtDate,
      },
    });

    count++;
  }

  console.log(`✅ Successfully seeded ${count} dummy notices.`);
}
