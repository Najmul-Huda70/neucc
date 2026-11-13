import * as bcrypt from "bcryptjs";
import { CommitteeType, Role, Status } from "@/generated/prisma/enums";
import { Prisma } from "@/generated/prisma/client";
import { CommitteeYearData } from "./committee";

interface CandidateData {
  userId: string;
  name: string;
  postTitle: string;
  email: string;
  priority: number;
  imageId: string;
}

// 📸 Free High-Quality Unsplash Face Portraits
function getAvatarUrl(photoId: string): string {
  return `https://images.unsplash.com/photo-${photoId}?w=400&h=400&fit=crop&crop=face&q=80`;
}

// ─────────────────────────────────────────────────────────────
// 2026 Committees Demo Data
// ─────────────────────────────────────────────────────────────
const WINNERS_2026: CandidateData[] = [
  { userId: "202204012", name: "Najmul Huda", postTitle: "President", email: "president.2026@neucc.ac.bd", priority: 1, imageId: "1534528741775-53994a69daeb" },
  { userId: "202204025", name: "Rifat Islam Khan", postTitle: "Vice-President", email: "vp.2026@neucc.ac.bd", priority: 2, imageId: "1507003211169-0a1dd7228f2d" },
  { userId: "202204002", name: "Fiaze Ahamed", postTitle: "General Secretary", email: "gs.2026@neucc.ac.bd", priority: 3, imageId: "1500648767791-00dcc994a43e" },
  { userId: "202204016", name: "Naimul Islam Maruf", postTitle: "Assistant General Secretary", email: "ags.2026@neucc.ac.bd", priority: 4, imageId: "1472099645785-5658abf4ff4e" },
  { userId: "202204019", name: "Akkikul Haque Sajib", postTitle: "Organizing Secretary", email: "orgsec.2026@neucc.ac.bd", priority: 5, imageId: "1519085360753-af0119f7cbe7" },
  { userId: "202304014", name: "Md Mahbubur Rahman", postTitle: "Assistant Organizing Secretary", email: "assistant.orgsec.2026@neucc.ac.bd", priority: 6, imageId: "1539571696357-5a69c17a67c6" },
  { userId: "202204026", name: "Abdul Ahad", postTitle: "Treasurer", email: "treasurer.2026@neucc.ac.bd", priority: 7, imageId: "1506794778202-cad84cf45f1d" },
  { userId: "202304001", name: "Ashraful Islam", postTitle: "Programming Secretary", email: "progsec.2026@neucc.ac.bd", priority: 8, imageId: "1522075469751-3a6694fb2f61" },
  { userId: "202304002", name: "Shahriar Nafis", postTitle: "Assistant Programming Secretary", email: "assistant.progsec.2026@neucc.ac.bd", priority: 9, imageId: "1535713875002-d1d0cf377fde" },
  { userId: "202304003", name: "Tasmia Hasan", postTitle: "Event Management Secretary", email: "eventsec.2026@neucc.ac.bd", priority: 10, imageId: "1494790108377-be9c29b29330" },
  { userId: "202304004", name: "Mehedi Hasan", postTitle: "Assistant Event Management Secretary", email: "assistant.eventsec.2026@neucc.ac.bd", priority: 11, imageId: "1560250097-0b93528c311a" },
  { userId: "202304005", name: "Sumaiya Akter", postTitle: "Publicity & Publication Secretary", email: "pubsec.2026@neucc.ac.bd", priority: 12, imageId: "1438761681033-6461ffad8d80" },
  { userId: "202304006", name: "Rayhan Kabir", postTitle: "Assistant Publicity & Publication Secretary", email: "assistant.pubsec.2026@neucc.ac.bd", priority: 13, imageId: "1568602471122-7832951cc4c5" },
  { userId: "202304007", name: "Nusrat Jahan", postTitle: "Editor Secretary", email: "editorsec.2026@neucc.ac.bd", priority: 14, imageId: "1544005313-94ddf0286df2" },
  { userId: "202304008", name: "Farhan Labib", postTitle: "Assistant Editor Secretary", email: "assistant.editorsec.2026@neucc.ac.bd", priority: 15, imageId: "1566492031773-4f4e44671857" },
  { userId: "202304009", name: "Sadia Afrin", postTitle: "Information Secretary", email: "infosec.2026@neucc.ac.bd", priority: 16, imageId: "1517841905240-472988babdf9" },
  { userId: "202304010", name: "Tanvir Hasan", postTitle: "Assistant Information Secretary", email: "assistant.infosec.2026@neucc.ac.bd", priority: 17, imageId: "1501196354995-cbb51c65aaea" },
  { userId: "202304011", name: "Mahmudul Hasan", postTitle: "Sports Secretary", email: "sportssec.2026@neucc.ac.bd", priority: 18, imageId: "1564564321837-a57b7070ac4f" },
  { userId: "202304012", name: "Al Amin Hossain", postTitle: "Assistant Sports Secretary", email: "assistant.sportssec.2026@neucc.ac.bd", priority: 19, imageId: "1513956589380-bad6acb9b9d4" },
];

const ELECTION_2026: CandidateData[] = [
  { userId: "202004025", name: "Md Razib Mia", postTitle: "Chief Election Commissioner", email: "cec.2026@neucc.ac.bd", priority: 1, imageId: "1507003211169-0a1dd7228f2d" },
  { userId: "202104004", name: "KM Shofiullah Saymon", postTitle: "Election Commissioner", email: "ec1.2026@neucc.ac.bd", priority: 2, imageId: "1500648767791-00dcc994a43e" },
  { userId: "202104021", name: "Mahmuda Binte Asad", postTitle: "Assistant Election Commissioner", email: "aec.2026@neucc.ac.bd", priority: 3, imageId: "1573496359142-b8d87734a5a2" },
  { userId: "202104025", name: "Ankita Saha", postTitle: "Member, Election Commission", email: "ec.member.2026@neucc.ac.bd", priority: 4, imageId: "1580894732444-8ecded7900cd" },
];

// ─────────────────────────────────────────────────────────────
// 2025 Committees Data (Standard Official Winners)
// ─────────────────────────────────────────────────────────────
const WINNERS_2025: CandidateData[] = [
  { userId: "202004025", name: "Md Razib Mia", postTitle: "President", email: "president@neucc.ac.bd", priority: 1, imageId: "1507003211169-0a1dd7228f2d" },
  { userId: "202004010", name: "Jannatul Islam Zia", postTitle: "Vice-President", email: "vp@neucc.ac.bd", priority: 2, imageId: "1472099645785-5658abf4ff4e" },
  { userId: "202104004", name: "KM Shofiullah Saymon", postTitle: "General Secretary", email: "gs@neucc.ac.bd", priority: 3, imageId: "1500648767791-00dcc994a43e" },
  { userId: "202104030", name: "Shemul Hossen", postTitle: "Assistant General Secretary", email: "ags@neucc.ac.bd", priority: 4, imageId: "1519085360753-af0119f7cbe7" },
  { userId: "202104019", name: "Apon Talukder", postTitle: "Organizing Secretary", email: "orgsec@neucc.ac.bd", priority: 5, imageId: "1539571696357-5a69c17a67c6" },
  { userId: "202204002", name: "Fiaze Ahamed", postTitle: "Assistant Organizing Secretary", email: "assistant.orgsec@neucc.ac.bd", priority: 6, imageId: "1506794778202-cad84cf45f1d" },
  { userId: "202004006", name: "Foysal Sheikh", postTitle: "Treasurer", email: "treasurer@neucc.ac.bd", priority: 7, imageId: "1522075469751-3a6694fb2f61" },
  { userId: "202004028", name: "M. Abrar Mahee", postTitle: "Programming Secretary", email: "progsec@neucc.ac.bd", priority: 8, imageId: "1535713875002-d1d0cf377fde" },
  { userId: "202104018", name: "Md. Shamim Hossain", postTitle: "Assistant Programming Secretary", email: "assistant.progsec@neucc.ac.bd", priority: 9, imageId: "1560250097-0b93528c311a" },
  { userId: "202104015", name: "Md. Shahariyar Ahmed", postTitle: "Event Management Secretary", email: "eventsec@neucc.ac.bd", priority: 10, imageId: "1568602471122-7832951cc4c5" },
  { userId: "202204016", name: "Naimul Islam Maruf", postTitle: "Assistant Event Management Secretary", email: "assistant.eventsec@neucc.ac.bd", priority: 11, imageId: "1566492031773-4f4e44671857" },
  { userId: "202204019", name: "Akkikul Haque Sajib", postTitle: "Publicity & Publication Secretary", email: "pubsec@neucc.ac.bd", priority: 12, imageId: "1501196354995-cbb51c65aaea" },
  { userId: "202304014", name: "Md Mahbubur Rahman", postTitle: "Assistant Publicity & Publication Secretary", email: "assistant.pubsec@neucc.ac.bd", priority: 13, imageId: "1564564321837-a57b7070ac4f" },
  { userId: "202104021", name: "Mahmuda Binte Asad", postTitle: "Editor Secretary", email: "editorsec@neucc.ac.bd", priority: 14, imageId: "1573496359142-b8d87734a5a2" },
  { userId: "202204025", name: "Rifat Islam Khan", postTitle: "Assistant Editor Secretary", email: "assistant.editorsec@neucc.ac.bd", priority: 15, imageId: "1513956589380-bad6acb9b9d4" },
  { userId: "202104025", name: "Ankita Saha", postTitle: "Information Secretary", email: "infosec@neucc.ac.bd", priority: 16, imageId: "1580894732444-8ecded7900cd" },
  { userId: "202204012", name: "Najmul Huda", postTitle: "Assistant Information Secretary", email: "assistant.infosec@neucc.ac.bd", priority: 17, imageId: "1534528741775-53994a69daeb" },
  { userId: "202104001", name: "Md. Mirajul Islam", postTitle: "Sports Secretary", email: "sportssec@neucc.ac.bd", priority: 18, imageId: "1543610892-0b1f7e6d8ac1" },
  { userId: "202204026", name: "Abdul Ahad", postTitle: "Assistant Sports Secretary", email: "assistant.sportssec@neucc.ac.bd", priority: 19, imageId: "1492562080023-ab3db95bfbce" },
];

const ELECTION_2025: CandidateData[] = [
  { userId: "201904001", name: "Dr. Al-Amin", postTitle: "Chief Election Commissioner", email: "cec@neucc.ac.bd", priority: 1, imageId: "1528892952291-009c663ce843" },
  { userId: "202004002", name: "Tanvir Ahmed", postTitle: "Election Commissioner", email: "ec1@neucc.ac.bd", priority: 2, imageId: "1545167622-3a6ac756afa4" },
  { userId: "202004015", name: "Sadia Sultana", postTitle: "Assistant Election Commissioner", email: "aec@neucc.ac.bd", priority: 3, imageId: "1580489944761-15a19d654956" },
  { userId: "202104008", name: "Zubayer Hossain", postTitle: "Member, Election Commission", email: "ec.member@neucc.ac.bd", priority: 4, imageId: "1517462964-21fdcec3f25b" },
];

// ─────────────────────────────────────────────────────────────
// 2024 Committees Demo Data
// ─────────────────────────────────────────────────────────────
const WINNERS_2024: CandidateData[] = [
  { userId: "201904002", name: "Ahsan Habib", postTitle: "President", email: "president.2024@neucc.ac.bd", priority: 1, imageId: "1507003211169-0a1dd7228f2d" },
  { userId: "202004025", name: "Md Razib Mia", postTitle: "Vice-President", email: "vp.2024@neucc.ac.bd", priority: 2, imageId: "1500648767791-00dcc994a43e" },
  { userId: "202004010", name: "Jannatul Islam Zia", postTitle: "General Secretary", email: "gs.2024@neucc.ac.bd", priority: 3, imageId: "1472099645785-5658abf4ff4e" },
  { userId: "202104004", name: "KM Shofiullah Saymon", postTitle: "Assistant General Secretary", email: "ags.2024@neucc.ac.bd", priority: 4, imageId: "1519085360753-af0119f7cbe7" },
  { userId: "202004006", name: "Foysal Sheikh", postTitle: "Organizing Secretary", email: "orgsec.2024@neucc.ac.bd", priority: 5, imageId: "1522075469751-3a6694fb2f61" },
  { userId: "202104030", name: "Shemul Hossen", postTitle: "Assistant Organizing Secretary", email: "assistant.orgsec.2024@neucc.ac.bd", priority: 6, imageId: "1539571696357-5a69c17a67c6" },
  { userId: "202004028", name: "M. Abrar Mahee", postTitle: "Treasurer", email: "treasurer.2024@neucc.ac.bd", priority: 7, imageId: "1535713875002-d1d0cf377fde" },
  { userId: "202104018", name: "Md. Shamim Hossain", postTitle: "Programming Secretary", email: "progsec.2024@neucc.ac.bd", priority: 8, imageId: "1560250097-0b93528c311a" },
  { userId: "202104035", name: "Tariqul Islam", postTitle: "Assistant Programming Secretary", email: "assistant.progsec.2024@neucc.ac.bd", priority: 9, imageId: "1568602471122-7832951cc4c5" },
  { userId: "202104019", name: "Apon Talukder", postTitle: "Event Management Secretary", email: "eventsec.2024@neucc.ac.bd", priority: 10, imageId: "1506794778202-cad84cf45f1d" },
  { userId: "202104015", name: "Md. Shahariyar Ahmed", postTitle: "Assistant Event Management Secretary", email: "assistant.eventsec.2024@neucc.ac.bd", priority: 11, imageId: "1566492031773-4f4e44671857" },
  { userId: "202104021", name: "Mahmuda Binte Asad", postTitle: "Publicity & Publication Secretary", email: "pubsec.2024@neucc.ac.bd", priority: 12, imageId: "1573496359142-b8d87734a5a2" },
  { userId: "202104025", name: "Ankita Saha", postTitle: "Assistant Publicity & Publication Secretary", email: "assistant.pubsec.2024@neucc.ac.bd", priority: 13, imageId: "1580894732444-8ecded7900cd" },
  { userId: "202004018", name: "Shamima Nasrin", postTitle: "Editor Secretary", email: "editorsec.2024@neucc.ac.bd", priority: 14, imageId: "1544005313-94ddf0286df2" },
  { userId: "202104001", name: "Md. Mirajul Islam", postTitle: "Assistant Editor Secretary", email: "assistant.editorsec.2024@neucc.ac.bd", priority: 15, imageId: "1543610892-0b1f7e6d8ac1" },
  { userId: "202004022", name: "Tahmidul Haque", postTitle: "Information Secretary", email: "infosec.2024@neucc.ac.bd", priority: 16, imageId: "1501196354995-cbb51c65aaea" },
  { userId: "202204002", name: "Fiaze Ahamed", postTitle: "Assistant Information Secretary", email: "assistant.infosec.2024@neucc.ac.bd", priority: 17, imageId: "1564564321837-a57b7070ac4f" },
  { userId: "202004030", name: "Imran Nazir", postTitle: "Sports Secretary", email: "sportssec.2024@neucc.ac.bd", priority: 18, imageId: "1513956589380-bad6acb9b9d4" },
  { userId: "202204016", name: "Naimul Islam Maruf", postTitle: "Assistant Sports Secretary", email: "assistant.sportssec.2024@neucc.ac.bd", priority: 19, imageId: "1492562080023-ab3db95bfbce" },
];

const ELECTION_2024: CandidateData[] = [
  { userId: "201804001", name: "Prof. Kamal Uddin", postTitle: "Chief Election Commissioner", email: "cec.2024@neucc.ac.bd", priority: 1, imageId: "1528892952291-009c663ce843" },
  { userId: "201904001", name: "Dr. Al-Amin", postTitle: "Election Commissioner", email: "ec1.2024@neucc.ac.bd", priority: 2, imageId: "1545167622-3a6ac756afa4" },
  { userId: "202004002", name: "Tanvir Ahmed", postTitle: "Assistant Election Commissioner", email: "aec.2024@neucc.ac.bd", priority: 3, imageId: "1517462964-21fdcec3f25b" },
  { userId: "202004015", name: "Sadia Sultana", postTitle: "Member, Election Commission", email: "ec.member.2024@neucc.ac.bd", priority: 4, imageId: "1580489944761-15a19d654956" },
];

// ─────────────────────────────────────────────────────────────
// 2023 Committees Demo Data
// ─────────────────────────────────────────────────────────────
const WINNERS_2023: CandidateData[] = [
  { userId: "201804003", name: "Arifur Rahman", postTitle: "President", email: "president.2023@neucc.ac.bd", priority: 1, imageId: "1507003211169-0a1dd7228f2d" },
  { userId: "201904002", name: "Ahsan Habib", postTitle: "Vice-President", email: "vp.2023@neucc.ac.bd", priority: 2, imageId: "1500648767791-00dcc994a43e" },
  { userId: "201904005", name: "Shakil Ahmed", postTitle: "General Secretary", email: "gs.2023@neucc.ac.bd", priority: 3, imageId: "1472099645785-5658abf4ff4e" },
  { userId: "202004025", name: "Md Razib Mia", postTitle: "Assistant General Secretary", email: "ags.2023@neucc.ac.bd", priority: 4, imageId: "1519085360753-af0119f7cbe7" },
  { userId: "201904010", name: "Asif Mahmud", postTitle: "Organizing Secretary", email: "orgsec.2023@neucc.ac.bd", priority: 5, imageId: "1539571696357-5a69c17a67c6" },
  { userId: "202004010", name: "Jannatul Islam Zia", postTitle: "Assistant Organizing Secretary", email: "assistant.orgsec.2023@neucc.ac.bd", priority: 6, imageId: "1506794778202-cad84cf45f1d" },
  { userId: "201904012", name: "Rashedul Islam", postTitle: "Treasurer", email: "treasurer.2023@neucc.ac.bd", priority: 7, imageId: "1522075469751-3a6694fb2f61" },
  { userId: "202004006", name: "Foysal Sheikh", postTitle: "Programming Secretary", email: "progsec.2023@neucc.ac.bd", priority: 8, imageId: "1535713875002-d1d0cf377fde" },
  { userId: "202004028", name: "M. Abrar Mahee", postTitle: "Assistant Programming Secretary", email: "assistant.progsec.2023@neucc.ac.bd", priority: 9, imageId: "1560250097-0b93528c311a" },
  { userId: "201904018", name: "Farhana Yasmin", postTitle: "Event Management Secretary", email: "eventsec.2023@neucc.ac.bd", priority: 10, imageId: "1494790108377-be9c29b29330" },
  { userId: "202004022", name: "Tahmidul Haque", postTitle: "Assistant Event Management Secretary", email: "assistant.eventsec.2023@neucc.ac.bd", priority: 11, imageId: "1568602471122-7832951cc4c5" },
  { userId: "202004018", name: "Shamima Nasrin", postTitle: "Publicity & Publication Secretary", email: "pubsec.2023@neucc.ac.bd", priority: 12, imageId: "1438761681033-6461ffad8d80" },
  { userId: "202004030", name: "Imran Nazir", postTitle: "Assistant Publicity & Publication Secretary", email: "assistant.pubsec.2023@neucc.ac.bd", priority: 13, imageId: "1566492031773-4f4e44671857" },
  { userId: "201904022", name: "Hasan Al Mamun", postTitle: "Editor Secretary", email: "editorsec.2023@neucc.ac.bd", priority: 14, imageId: "1501196354995-cbb51c65aaea" },
  { userId: "202104004", name: "KM Shofiullah Saymon", postTitle: "Assistant Editor Secretary", email: "assistant.editorsec.2023@neucc.ac.bd", priority: 15, imageId: "1564564321837-a57b7070ac4f" },
  { userId: "201904025", name: "Rokeya Sultana", postTitle: "Information Secretary", email: "infosec.2023@neucc.ac.bd", priority: 16, imageId: "1544005313-94ddf0286df2" },
  { userId: "202104019", name: "Apon Talukder", postTitle: "Assistant Information Secretary", email: "assistant.infosec.2023@neucc.ac.bd", priority: 17, imageId: "1513956589380-bad6acb9b9d4" },
  { userId: "201904028", name: "Mehedi Hasan Rony", postTitle: "Sports Secretary", email: "sportssec.2023@neucc.ac.bd", priority: 18, imageId: "1543610892-0b1f7e6d8ac1" },
  { userId: "202104018", name: "Md. Shamim Hossain", postTitle: "Assistant Sports Secretary", email: "assistant.sportssec.2023@neucc.ac.bd", priority: 19, imageId: "1492562080023-ab3db95bfbce" },
];

const ELECTION_2023: CandidateData[] = [
  { userId: "201804001", name: "Prof. Kamal Uddin", postTitle: "Chief Election Commissioner", email: "cec.2023@neucc.ac.bd", priority: 1, imageId: "1528892952291-009c663ce843" },
  { userId: "201804002", name: "Engr. Shafiqul Alam", postTitle: "Election Commissioner", email: "ec1.2023@neucc.ac.bd", priority: 2, imageId: "1545167622-3a6ac756afa4" },
  { userId: "201804003", name: "Arifur Rahman", postTitle: "Assistant Election Commissioner", email: "aec.2023@neucc.ac.bd", priority: 3, imageId: "1517462964-21fdcec3f25b" },
  { userId: "201904005", name: "Shakil Ahmed", postTitle: "Member, Election Commission", email: "ec.member.2023@neucc.ac.bd", priority: 4, imageId: "1507003211169-0a1dd7228f2d" },
];

const CANDIDATES_BY_YEAR: Record<number, { executive: CandidateData[]; election: CandidateData[] }> = {
  2023: { executive: WINNERS_2023, election: ELECTION_2023 },
  2024: { executive: WINNERS_2024, election: ELECTION_2024 },
  2025: { executive: WINNERS_2025, election: ELECTION_2025 },
  2026: { executive: WINNERS_2026, election: ELECTION_2026 },
};

// 🔑 Default Password for all seed accounts: "NEUCC@Password2025!"
// Pre-computed bcrypt hash (10 rounds) so CPU time is 0ms and bcrypt doesn't re-run in loop
const PRECOMPUTED_HASHED_PASSWORD =
  "$2b$10$9FQqA8TMYETldmwTFkmPLulEAoaYpSANZRBYIqSBwne2wqXE4AxbC";

function calculateSession(userId: string): string {
  const prefix = userId.substring(0, 4);
  const startYear = parseInt(prefix, 10);
  if (isNaN(startYear)) return "2022-23";
  const endYear = (startYear + 1).toString().slice(-2);
  return `${startYear}-${endYear}`;
}

export async function seedAccounts(
  tx: Prisma.TransactionClient,
  committeeIdOrMap: string | Map<number, CommitteeYearData>,
  postsMap?: Map<string, string>,
  electionCommitteeId?: string,
  electionPostsMap?: Map<string, string>
) {
  const hashedPassword = PRECOMPUTED_HASHED_PASSWORD;

  let totalAccountsSeeded = 0;

  // Branch A: Multi-Year Map Mode (2023, 2024, 2025, 2026)
  if (committeeIdOrMap instanceof Map) {
    for (const [year, yearData] of committeeIdOrMap.entries()) {
      const yearCandidates = CANDIDATES_BY_YEAR[year];
      if (!yearCandidates) continue;

      const isExecutiveActive = year === 2026;
      const execPostStatus = isExecutiveActive ? Status.ACTIVE : Status.CLOSED;

      // ─────────────────────────────────────────────────────────
      // 1. Seed Election Committee Members for this year
      // (Election committee, post, and user_post are ALWAYS CLOSED)
      // Account Status: 2023/2024 -> CLOSED; 2025/2026 -> ACTIVE
      // Account Role: ALWAYS MEMBER
      // ─────────────────────────────────────────────────────────
      const electionUserStatus =
        year === 2023 || year === 2024 ? Status.CLOSED : Status.ACTIVE;
      const electionUserRole = Role.MEMBER;

      for (const candidate of yearCandidates.election) {
        const postId = yearData.electionPostsMap.get(candidate.postTitle);
        if (!postId) continue;

        const session = calculateSession(candidate.userId);
        const imageUrl = getAvatarUrl(candidate.imageId);

        const user = await tx.user.upsert({
          where: { userId: candidate.userId },
          update: {
            name: candidate.name,
            email: candidate.email,
            role: electionUserRole,
            image: imageUrl,
            session,
            status: electionUserStatus,
          },
          create: {
            userId: candidate.userId,
            name: candidate.name,
            email: candidate.email,
            password: hashedPassword,
            image: imageUrl,
            role: electionUserRole,
            session,
            status: electionUserStatus,
          },
        });

        await tx.userPost.upsert({
          where: {
            userId_committeeId: {
              userId: user.userId,
              committeeId: yearData.electionCommitteeId,
            },
          },
          update: {
            postId,
            status: Status.CLOSED,
            priority: candidate.priority,
          },
          create: {
            postId,
            userId: user.userId,
            committeeId: yearData.electionCommitteeId,
            status: Status.CLOSED,
            priority: candidate.priority,
          },
        });

        totalAccountsSeeded++;
      }

      // ─────────────────────────────────────────────────────────
      // 2. Seed Executive Committee Members for this year
      // Account Status: 2023/2024 -> CLOSED; 2025/2026 -> ACTIVE
      // Account Role: 2026 President -> ADMIN; 2026 Others -> MODERATOR; 2023/2024/2025 -> MEMBER
      // UserPost Status: 2026 -> ACTIVE; 2023/2024/2025 -> CLOSED
      // ─────────────────────────────────────────────────────────
      const execUserStatus =
        year === 2023 || year === 2024 ? Status.CLOSED : Status.ACTIVE;

      for (const candidate of yearCandidates.executive) {
        const postId = yearData.executivePostsMap.get(candidate.postTitle);
        if (!postId) {
          console.warn(`⚠️ PostId not found for ${candidate.postTitle} in year ${year}`);
          continue;
        }

        const session = calculateSession(candidate.userId);
        const isPresident = isExecutiveActive && candidate.postTitle === "President";
        const execUserRole = isPresident
          ? Role.ADMIN
          : isExecutiveActive
          ? Role.MODERATOR
          : Role.MEMBER;
        const imageUrl = getAvatarUrl(candidate.imageId);

        const user = await tx.user.upsert({
          where: { userId: candidate.userId },
          update: {
            name: candidate.name,
            email: candidate.email,
            role: execUserRole,
            image: imageUrl,
            session,
            status: execUserStatus,
          },
          create: {
            userId: candidate.userId,
            name: candidate.name,
            email: candidate.email,
            password: hashedPassword,
            image: imageUrl,
            role: execUserRole,
            session,
            status: execUserStatus,
          },
        });

        await tx.userPost.upsert({
          where: {
            userId_committeeId: {
              userId: user.userId,
              committeeId: yearData.executiveCommitteeId,
            },
          },
          update: {
            postId,
            status: execPostStatus,
            priority: candidate.priority,
          },
          create: {
            postId,
            userId: user.userId,
            committeeId: yearData.executiveCommitteeId,
            status: execPostStatus,
            priority: candidate.priority,
          },
        });

        totalAccountsSeeded++;
      }

      console.log(
        `✅ Seeded accounts & posts for Year ${year} (Executive: ${yearCandidates.executive.length} [User: ${execUserStatus}, Post: ${execPostStatus}], Election: ${yearCandidates.election.length} [User: ${electionUserStatus}, Post: CLOSED])`
      );
    }

    // Ensure all user_posts belonging to non-2026-executive committees are strictly CLOSED
    await tx.userPost.updateMany({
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

    console.log(`🎉 Total committee user accounts & assignments processed: ${totalAccountsSeeded}`);
    return;
  }

  // Branch B: Single Committee Mode (for backwards compatibility)
  const committeeId = committeeIdOrMap;
  if (!postsMap) return;

  for (const candidate of WINNERS_2025) {
    const postId = postsMap.get(candidate.postTitle);
    if (!postId) continue;

    const session = calculateSession(candidate.userId);
    const isPresident = candidate.postTitle === "President";
    const role = isPresident ? Role.ADMIN : Role.MODERATOR;
    const imageUrl = getAvatarUrl(candidate.imageId);

    const existingUser = await tx.user.findFirst({
      where: { OR: [{ userId: candidate.userId }, { email: candidate.email }] },
    });

    const user = existingUser
      ? await tx.user.update({
          where: { userId: existingUser.userId },
          data: {
            name: candidate.name,
            role,
            image: imageUrl,
            session,
            status: Status.ACTIVE,
          },
        })
      : await tx.user.create({
          data: {
            userId: candidate.userId,
            name: candidate.name,
            email: candidate.email,
            password: hashedPassword,
            image: imageUrl,
            role,
            session,
            status: Status.ACTIVE,
          },
        });

    await tx.userPost.upsert({
      where: {
        userId_committeeId: {
          userId: user.userId,
          committeeId,
        },
      },
      update: { postId, status: Status.ACTIVE, priority: candidate.priority },
      create: {
        postId,
        userId: user.userId,
        committeeId,
        status: Status.ACTIVE,
        priority: candidate.priority,
      },
    });
  }

  if (electionCommitteeId && electionPostsMap) {
    for (const candidate of ELECTION_2025) {
      const postId = electionPostsMap.get(candidate.postTitle);
      if (!postId) continue;

      const session = calculateSession(candidate.userId);
      const imageUrl = getAvatarUrl(candidate.imageId);

      const existingUser = await tx.user.findFirst({
        where: { OR: [{ userId: candidate.userId }, { email: candidate.email }] },
      });

      const user = existingUser
        ? await tx.user.update({
            where: { userId: existingUser.userId },
            data: {
              name: candidate.name,
              image: imageUrl,
              session,
              status: Status.ACTIVE,
            },
          })
        : await tx.user.create({
            data: {
              userId: candidate.userId,
              name: candidate.name,
              email: candidate.email,
              password: hashedPassword,
              image: imageUrl,
              role: Role.MODERATOR,
              session,
              status: Status.ACTIVE,
            },
          });

      await tx.userPost.upsert({
        where: {
          userId_committeeId: {
            userId: user.userId,
            committeeId: electionCommitteeId,
          },
        },
        update: { postId, status: Status.ACTIVE, priority: candidate.priority },
        create: {
          postId,
          userId: user.userId,
          committeeId: electionCommitteeId,
          status: Status.ACTIVE,
          priority: candidate.priority,
        },
      });
    }
  }
}
