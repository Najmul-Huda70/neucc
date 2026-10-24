import { Prisma } from "@/generated/prisma/client";
import { CommitteeType, EventStatus, EventType, Status } from "@/generated/prisma/enums";

interface SeedEventInput {
  title: string;
  slug: string;
  type: EventType;
  shortDescription: string;
  description: string;
  venue: string;
  cardImageId: string; // Unsplash Photo ID
  detailImageId: string; // Unsplash Photo ID
  galleryImageIds: string[]; // 6 Unsplash Photo IDs for 4:3 gallery images
  daysOffset: number;
}

// 📐 Dynamic Aspect Ratio URL Helper (Unsplash Only)
function getUnsplashUrl(photoId: string, width: number, height: number): string {
  return `https://images.unsplash.com/photo-${photoId}?w=${width}&h=${height}&fit=crop&crop=entropy&q=80`;
}

export async function seedEvents(tx: Prisma.TransactionClient, committeeId?: string) {
  // 1. Fetch active committee if committeeId is not directly passed
  let targetCommitteeId = committeeId;

  if (!targetCommitteeId) {
    const activeCommittee = await tx.committee.findFirst({
      where: {
        type: CommitteeType.EXECUTIVE,
        status: Status.ACTIVE,
      },
      orderBy: { year: "desc" },
    });

    if (!activeCommittee) {
      throw new Error("❌ Error: No ACTIVE committee found to associate events with!");
    }

    targetCommitteeId = activeCommittee.committeeId;
  }

  // 2. Clear previous galleries and events
  await tx.gallery.deleteMany();
  await tx.events.deleteMany();

  // 3. Define 21 Demo Events with Unsplash Photo IDs
  const rawEvents: SeedEventInput[] = [
    // ==================== WORKSHOP (3 Events) ====================
    {
      title: "Hands-on Web Development with Next.js & React",
      slug: "hands-on-web-dev-nextjs-react",
      type: EventType.WORKSHOP,
      shortDescription: "Master modern full-stack web development using Next.js App Router, React, and TypeScript in this intensive workshop.",
      description: `# Hands-on Web Development with Next.js & React

Join us for an immersive weekend workshop tailored for computer science students eager to learn modern web architecture.

## 📌 Workshop Highlights
- **Server Components & App Router:** Understand full-stack React capabilities.
- **API Routes & Database Integration:** Connect PostgreSQL/Prisma with serverless logic.
- **Deployment & Optimization:** Learn Vercel workflows and SEO basics.

---

### 🛠 Prerequisites
- Basic HTML, CSS, and JavaScript knowledge
- Laptop with Node.js LTS pre-installed`,
      venue: "Lab 301, CSE Academic Building",
      cardImageId: "1531403009284-440f080d1e12",
      detailImageId: "1517694712202-14dd9538aa97",
      galleryImageIds: [
        "1522071820081-009f0129c71c",
        "1531482615713-2afd69097998",
        "1515187029135-18ee286d815b",
        "1524178232363-1fb2b075b655",
        "1517245386807-bb43f82c33c4",
        "1504384308090-c894fdcc538d",
      ],
      daysOffset: -30,
    },
    {
      title: "Introduction to Competitive Programming in C++",
      slug: "intro-to-cp-cpp",
      type: EventType.WORKSHOP,
      shortDescription: "Boost your problem-solving capabilities using C++ STL, time complexity analysis, and basic data structures.",
      description: `# Introduction to Competitive Programming in C++

Kickstart your problem-solving journey! Designed for beginners who want to excel in Codeforces, VJudge, and ICPC regional contests.

## 📌 Syllabus Covered
- C++ Standard Template Library (STL: Vector, Map, Set, Queue)
- Asymptotic Notation & Time Complexity
- Two Pointers & Binary Search Algorithms

> "First, solve the problem. Then, write the code."`,
      venue: "Auditorium Hall 2",
      cardImageId: "1526374965328-7f61d4dc18c5",
      detailImageId: "1555066931-4365d14bab8c",
      galleryImageIds: [
        "1504384308090-c894fdcc538d",
        "1517245386807-bb43f82c33c4",
        "1526374965328-7f61d4dc18c5",
        "1555066931-4365d14bab8c",
        "1515187029135-18ee286d815b",
        "1522071820081-009f0129c71c",
      ],
      daysOffset: -10,
    },
    {
      title: "Git, GitHub & Open Source Contribution Workflow",
      slug: "git-github-open-source-workflow",
      type: EventType.WORKSHOP,
      shortDescription: "Learn version control fundamentals, branching strategies, and how to make your first open-source pull request.",
      description: `# Git & GitHub Mastery Workshop

Learn how real-world engineering teams collaborate efficiently using version control.

## 📌 What You Will Learn
1. **Git Core Commands:** init, commit, push, pull, rebase.
2. **Branching Strategies:** Feature branching and merge conflict resolution.
3. **Open Source:** How to fork, clone, create PRs, and maintain repositories.`,
      venue: "Software Lab 1",
      cardImageId: "1618401471353-b98afee0b2eb",
      detailImageId: "1556075798-4825dfaaf498",
      galleryImageIds: [
        "1618401471353-b98afee0b2eb",
        "1556075798-4825dfaaf498",
        "1531482615713-2afd69097998",
        "1524178232363-1fb2b075b655",
        "1522071820081-009f0129c71c",
        "1515187029135-18ee286d815b",
      ],
      daysOffset: 15,
    },

    // ==================== SEMINAR (3 Events) ====================
    {
      title: "Career Guidance: Path to Software Engineering Excellence",
      slug: "career-guidance-software-engineering",
      type: EventType.SEMINAR,
      shortDescription: "Industry leaders share roadmap secrets, interview prep tips, and tech career insights for university grads.",
      description: `# Career Guidance in Software Engineering

An interactive seminar hosted by industry veterans to guide students transitioning from academia to tech enterprises.

## 🎙 Speaker Panel
- Senior Software Engineers from lead Tech Companies
- Technical Recruiters & Engineering Leads`,
      venue: "Main Campus Auditorium",
      cardImageId: "1475721027785-f74eccf877e2",
      detailImageId: "1540575467063-178a50c2df87",
      galleryImageIds: [
        "1475721027785-f74eccf877e2",
        "1540575467063-178a50c2df87",
        "1511578314322-379afb476865",
        "1505373877841-8d25f7d46678",
        "1524178232363-1fb2b075b655",
        "1431540015161-0bf868a2d407",
      ],
      daysOffset: -45,
    },
    {
      title: "Artificial Intelligence & Generative Models in Practice",
      slug: "ai-generative-models-in-practice",
      type: EventType.SEMINAR,
      shortDescription: "Explore how Large Language Models (LLMs) and Generative AI are reshaping software products and research.",
      description: `# AI & Generative Models Seminar

Discover the groundbreaking changes happening in Artificial Intelligence and how you can prepare yourself for the AI era.`,
      venue: "Virtual Room (Google Meet)",
      cardImageId: "1677442136019-21780ecad995",
      detailImageId: "1620712943543-bcc4688e7485",
      galleryImageIds: [
        "1677442136019-21780ecad995",
        "1620712943543-bcc4688e7485",
        "1518770660439-4636190af475",
        "1526374965328-7f61d4dc18c5",
        "1555066931-4365d14bab8c",
        "1517694712202-14dd9538aa97",
      ],
      daysOffset: 30,
    },
    {
      title: "Cybersecurity & Ethical Hacking Essentials",
      slug: "cybersecurity-ethical-hacking-essentials",
      type: EventType.SEMINAR,
      shortDescription: "Learn web security fundamentals, OWASP Top 10 vulnerabilities, and ethical penetration testing strategies.",
      description: `# Cybersecurity & Ethical Hacking Seminar

Understand how modern cyber threats operate and how security engineers protect enterprise data against vulnerabilities.`,
      venue: "Conference Room B",
      cardImageId: "1550751827-4bd374c3f58b",
      detailImageId: "1563986768609-322da13575f3",
      galleryImageIds: [
        "1550751827-4bd374c3f58b",
        "1563986768609-322da13575f3",
        "1526374965328-7f61d4dc18c5",
        "1555066931-4365d14bab8c",
        "1618401471353-b98afee0b2eb",
        "1517694712202-14dd9538aa97",
      ],
      daysOffset: 60,
    },

    // ==================== CONFERENCE (3 Events) ====================
    {
      title: "National Tech Summit & Innovation Conference 2025",
      slug: "national-tech-summit-2025",
      type: EventType.CONFERENCE,
      shortDescription: "Annual tech conference connecting researchers, student developers, and industry experts under one roof.",
      description: `# National Tech Summit 2025

The flagship conference of Netrokona University Computer Club bringing together tech innovators from all over the country.`,
      venue: "Central University Gymnasium",
      cardImageId: "1511578314322-379afb476865",
      detailImageId: "1505373877841-8d25f7d46678",
      galleryImageIds: [
        "1511578314322-379afb476865",
        "1505373877841-8d25f7d46678",
        "1475721027785-f74eccf877e2",
        "1540575467063-178a50c2df87",
        "1431540015161-0bf868a2d407",
        "1524178232363-1fb2b075b655",
      ],
      daysOffset: -90,
    },
    {
      title: "Netrokona TechCon: Future of Open Technology",
      slug: "netrokona-techcon-open-tech",
      type: EventType.CONFERENCE,
      shortDescription: "A gathering dedicated to open source software, Linux ecosystems, and decentralized network architecture.",
      description: `# Netrokona TechCon 2026

Focusing on the open-source mindset, privacy, software sustainability, and community-driven technology creation.`,
      venue: "Auditorium Hall 1",
      cardImageId: "1431540015161-0bf868a2d407",
      detailImageId: "1475721027785-f74eccf877e2",
      galleryImageIds: [
        "1431540015161-0bf868a2d407",
        "1475721027785-f74eccf877e2",
        "1511578314322-379afb476865",
        "1505373877841-8d25f7d46678",
        "1573164713988-8665fc963095",
        "1573164713714-d95e436ab8d6",
      ],
      daysOffset: 90,
    },
    {
      title: "Women in Tech & Computing Regional Conference",
      slug: "women-in-tech-computing-conference",
      type: EventType.CONFERENCE,
      shortDescription: "Empowering female tech enthusiasts with keynote talks, leadership workshops, and networking sessions.",
      description: `# Women in Tech Regional Conference

Empowering and inspiring female developers, researchers, and tech leaders to shape the future of computing.`,
      venue: "University Conference Center",
      cardImageId: "1573164713988-8665fc963095",
      detailImageId: "1573164713714-d95e436ab8d6",
      galleryImageIds: [
        "1573164713988-8665fc963095",
        "1573164713714-d95e436ab8d6",
        "1511578314322-379afb476865",
        "1475721027785-f74eccf877e2",
        "1524178232363-1fb2b075b655",
        "1540575467063-178a50c2df87",
      ],
      daysOffset: 120,
    },

    // ==================== CONTEST (3 Events) ====================
    {
      title: "NEU Inter-University Intra Programming Contest 2025",
      slug: "neu-intra-programming-contest-2025",
      type: EventType.CONTEST,
      shortDescription: "Put your algorithmic prowess to test! Battle against fellow classmates to claim the top coder title.",
      description: `# NEU Intra Programming Contest 2025

The definitive intra-university contest designed under standard ICPC formatting.`,
      venue: "CSE Computer Labs 1, 2 & 3",
      cardImageId: "1504384308090-c894fdcc538d",
      detailImageId: "1517245386807-bb43f82c33c4",
      galleryImageIds: [
        "1504384308090-c894fdcc538d",
        "1517245386807-bb43f82c33c4",
        "1522071820081-009f0129c71c",
        "1531482615713-2afd69097998",
        "1555066931-4365d14bab8c",
        "1526374965328-7f61d4dc18c5",
      ],
      daysOffset: -15,
    },
    {
      title: "NEU Hackathon: 24-Hour Product Building Sprint",
      slug: "neu-hackathon-24hr-sprint",
      type: EventType.CONTEST,
      shortDescription: "Form teams, pick a challenge, and build a working software prototype within 24 non-stop hours.",
      description: `# NEU 24-Hour Hackathon

Bring your innovative ideas to life! Collaborate, code, and pitch your solution to expert judges.`,
      venue: "Central Student Center",
      cardImageId: "1522071820081-009f0129c71c",
      detailImageId: "1531482615713-2afd69097998",
      galleryImageIds: [
        "1522071820081-009f0129c71c",
        "1531482615713-2afd69097998",
        "1504384308090-c894fdcc538d",
        "1517245386807-bb43f82c33c4",
        "1515187029135-18ee286d815b",
        "1524178232363-1fb2b075b655",
      ],
      daysOffset: 45,
    },
    {
      title: "Speed Coding & Bug Hunting Championship",
      slug: "speed-coding-bug-hunting-championship",
      type: EventType.CONTEST,
      shortDescription: "Test your debugging skills and rapid algorithm execution in this fast-paced multi-stage contest.",
      description: `# Speed Coding & Bug Hunting Championship

Think fast, code faster! Find security bugs in legacy codebases and fix memory leaks under extreme time constraints.`,
      venue: "Lab 202, CSE Dept",
      cardImageId: "1555066931-4365d14bab8c",
      detailImageId: "1526374965328-7f61d4dc18c5",
      galleryImageIds: [
        "1555066931-4365d14bab8c",
        "1526374965328-7f61d4dc18c5",
        "1504384308090-c894fdcc538d",
        "1517245386807-bb43f82c33c4",
        "1618401471353-b98afee0b2eb",
        "1556075798-4825dfaaf498",
      ],
      daysOffset: 75,
    },

    // ==================== ELECTION (3 Events) ====================
    {
      title: "Executive Committee Election 2025",
      slug: "executive-committee-election-2025",
      type: EventType.ELECTION,
      shortDescription: "Annual election process to select leaders and department representatives for NEU Computer Club.",
      description: `# Executive Committee Election 2025

Official democratic election for choosing the executive panel for the tenure 2025-2026.`,
      venue: "TTC Campus Multi-purpose Room",
      cardImageId: "1540910419892-4a36d2c3266c",
      detailImageId: "1494172961521-33799ddd43a5",
      galleryImageIds: [
        "1540910419892-4a36d2c3266c",
        "1494172961521-33799ddd43a5",
        "1524178232363-1fb2b075b655",
        "1475721027785-f74eccf877e2",
        "1434030216411-0b793f4b4173",
        "1454165804606-c3d57bc86b40",
      ],
      daysOffset: -60,
    },
    {
      title: "Candidate Panel Townhall & Manifesto Presentation",
      slug: "candidate-panel-townhall-manifesto",
      type: EventType.ELECTION,
      shortDescription: "Interactive debate and manifesto declaration by running candidates for Executive Committee posts.",
      description: `# Candidate Panel Townhall

Hear directly from candidates about their vision, event plans, and club development roadmaps.`,
      venue: "Auditorium Hall 1",
      cardImageId: "1524178232363-1fb2b075b655",
      detailImageId: "1475721027785-f74eccf877e2",
      galleryImageIds: [
        "1524178232363-1fb2b075b655",
        "1475721027785-f74eccf877e2",
        "1540910419892-4a36d2c3266c",
        "1494172961521-33799ddd43a5",
        "1511578314322-379afb476865",
        "1505373877841-8d25f7d46678",
      ],
      daysOffset: -65,
    },
    {
      title: "Executive Committee Election 2026 Announcement",
      slug: "executive-committee-election-2026-announcement",
      type: EventType.ELECTION,
      shortDescription: "Official notice and schedule release for the upcoming Executive Committee Election cycle.",
      description: `# Executive Committee Election 2026 Notice

Preliminary announcement for election schedule, nomination form submissions, and voter list publishing.`,
      venue: "Club Official Portal",
      cardImageId: "1434030216411-0b793f4b4173",
      detailImageId: "1454165804606-c3d57bc86b40",
      galleryImageIds: [
        "1434030216411-0b793f4b4173",
        "1454165804606-c3d57bc86b40",
        "1540910419892-4a36d2c3266c",
        "1494172961521-33799ddd43a5",
        "1524178232363-1fb2b075b655",
        "1475721027785-f74eccf877e2",
      ],
      daysOffset: 180,
    },

    // ==================== OTHER (6 Events) ====================
    {
      title: "7th Batch Final Admission Assistance & Help Desk",
      slug: "7th-batch-final-admission-help-desk-2025",
      type: EventType.OTHER,
      shortDescription: "A successful student assistance initiative by NEU Computer Club providing free online registration support.",
      description: `# 7th Batch Final Admission Assistance & Help Desk

Dedicated help desk organized by NEUCC volunteers to guide incoming freshers through final university enrollment procedures.`,
      venue: "Ground Floor, Temporary Campus (TTC), Netrokona",
      cardImageId: "1531482615713-2afd69097998",
      detailImageId: "1522071820081-009f0129c71c",
      galleryImageIds: [
        "1531482615713-2afd69097998",
        "1522071820081-009f0129c71c",
        "1515187029135-18ee286d815b",
        "1524178232363-1fb2b075b655",
        "1511795409834-ef04bbd61622",
        "1492684223066-81342ee5ff30",
      ],
      daysOffset: -120,
    },
    {
      title: "Freshers Orientation & Warm Welcoming Ceremony 2025",
      slug: "freshers-orientation-welcoming-ceremony-2025",
      type: EventType.OTHER,
      shortDescription: "Welcoming the new batch of computer science enthusiasts with cultural shows and icebreaker sessions.",
      description: `# Freshers Orientation 2025

An evening filled with joy, music, inspiration, and community bonding to welcome our newest batch!`,
      venue: "Netrokona District Cultural Academy",
      cardImageId: "1511795409834-ef04bbd61622",
      detailImageId: "1492684223066-81342ee5ff30",
      galleryImageIds: [
        "1511795409834-ef04bbd61622",
        "1492684223066-81342ee5ff30",
        "1511578314322-379afb476865",
        "1505373877841-8d25f7d46678",
        "1524178232363-1fb2b075b655",
        "1475721027785-f74eccf877e2",
      ],
      daysOffset: -100,
    },
    {
      title: "Annual Tech Tour & Industrial Campus Visit",
      slug: "annual-tech-tour-industrial-visit",
      type: EventType.OTHER,
      shortDescription: "An educational study tour visiting software tech parks and leading IT industry headquarters.",
      description: `# Annual Tech Tour & Industrial Visit

Experience tech corporate life firsthand! Visit state-of-the-art tech hubs and interact with working software professionals.`,
      venue: "Dhaka High-Tech Park",
      cardImageId: "1486406146926-c627a92ad1ab",
      detailImageId: "1497366216548-37526070297c",
      galleryImageIds: [
        "1486406146926-c627a92ad1ab",
        "1497366216548-37526070297c",
        "1511578314322-379afb476865",
        "1505373877841-8d25f7d46678",
        "1522071820081-009f0129c71c",
        "1531482615713-2afd69097998",
      ],
      daysOffset: 105,
    },
    {
      title: "Intra-Department Gaming Fest: Esports Arena",
      slug: "intra-dept-gaming-fest-esports-arena",
      type: EventType.OTHER,
      shortDescription: "Relax and compete in popular competitive titles like FIFA, Valorant, and Chess.",
      description: `# Intra-Department Esports Gaming Fest

Take a break from coding! Compete in strategic multiplayer video games and board games.`,
      venue: "Student Common Room",
      cardImageId: "1542751371-adc38448a05e",
      detailImageId: "1511512578047-dfb367046420",
      galleryImageIds: [
        "1542751371-adc38448a05e",
        "1511512578047-dfb367046420",
        "1504384308090-c894fdcc538d",
        "1517245386807-bb43f82c33c4",
        "1522071820081-009f0129c71c",
        "1531482615713-2afd69097998",
      ],
      daysOffset: 135,
    },
    {
      title: "Tech Article Writing & Technical Blogging Contest",
      slug: "tech-article-writing-contest",
      type: EventType.OTHER,
      shortDescription: "Share your knowledge through technical articles and get published on the official NEUCC Blog.",
      description: `# Tech Article Writing Competition

Express your technical thoughts! Write tutorials, system design breakdowns, or tech opinion pieces.`,
      venue: "Online Submission",
      cardImageId: "1455390582262-044cdead277a",
      detailImageId: "1488190211105-8b0e65b80b4e",
      galleryImageIds: [
        "1455390582262-044cdead277a",
        "1488190211105-8b0e65b80b4e",
        "1434030216411-0b793f4b4173",
        "1454165804606-c3d57bc86b40",
        "1517694712202-14dd9538aa97",
        "1531403009284-440f080d1e12",
      ],
      daysOffset: 150,
    },
    {
      title: "Annual Charity Drive & Tech Literacy for Rural Schools",
      slug: "annual-charity-drive-tech-literacy",
      type: EventType.OTHER,
      shortDescription: "Community outreach program introducing basic computer education and donating books to local underprivileged students.",
      description: `# Tech Literacy & Community Outreach

Giving back to society! NEU Computer Club members visit rural schools to promote basic computer literacy and safe internet habits.`,
      venue: "Local Primary Schools, Netrokona",
      cardImageId: "1488521787991-ed7bbaae773c",
      detailImageId: "1509062522246-3755977927d7",
      galleryImageIds: [
        "1488521787991-ed7bbaae773c",
        "1509062522246-3755977927d7",
        "1524178232363-1fb2b075b655",
        "1511578314322-379afb476865",
        "1531482615713-2afd69097998",
        "1522071820081-009f0129c71c",
      ],
      daysOffset: 165,
    },
  ];

  // 4. Transform and Create Events with 2.2:1 Banners & 4:3 Nested Gallery Images
  const baseDate = new Date();
  let createdCount = 0;

  for (const rawEvent of rawEvents) {
    const startDate = new Date(baseDate);
    startDate.setDate(baseDate.getDate() + rawEvent.daysOffset);

    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + 4);

    // Banners with exact 2.2:1 aspect ratio
    const cardBannerUrl = getUnsplashUrl(rawEvent.cardImageId, 1100, 500);
    const detailBannerUrl = getUnsplashUrl(rawEvent.detailImageId, 2200, 1000);

    // 6 Gallery images with exact 4:3 aspect ratio (800x600)
    const galleryItems = rawEvent.galleryImageIds.map((photoId, index) => ({
      imageUrl: getUnsplashUrl(photoId, 800, 600), // 📷 4:3 Aspect Ratio (800x600)
      caption: `Moment ${index + 1} from ${rawEvent.title}`,
      location: rawEvent.venue,
      date: startDate,
      isHero: index === 0, // First image marked as hero
      isPublic: true,
    }));

    // Create Event with nested Gallery relation
    await tx.events.create({
      data: {
        slug: rawEvent.slug,
        type: rawEvent.type,
        cardBannerUrl,
        detailBannerUrl,
        title: rawEvent.title,
        startDate,
        endDate,
        vanue: rawEvent.venue,
        shortDescription: rawEvent.shortDescription,
        description: rawEvent.description,
        status: EventStatus.PUBLISHED,
        committeeId: targetCommitteeId,
        galleries: {
          create: galleryItems,
        },
      },
    });

    createdCount++;
  }

  console.log(`✅ Successfully seeded ${createdCount} events with 2.2:1 banners and 6x (4:3) gallery images each!`);
  return { count: createdCount };
}