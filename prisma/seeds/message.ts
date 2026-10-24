import { Prisma } from "@/generated/prisma/client";
import { messageRole } from "@/generated/prisma/enums";

interface SeedMessageInput {
  role: messageRole;
  name: string;
  designation: string;
  photoId: string; // Unsplash Photo ID
  displayOrder: number;
  message: string;
}

// 📐 1:1 Aspect Ratio URL Helper for Profile Photos (600x600)
function getProfilePhotoUrl(photoId: string): string {
  return `https://images.unsplash.com/photo-${photoId}?w=600&h=600&fit=crop&crop=faces&q=80`;
}

export async function seedMessages(tx: Prisma.TransactionClient) {
  // 1. Clear previous messages
  await tx.message.deleteMany();

  // 2. Define 1 Chairman and 3 Advisor Messages
  const rawMessages: SeedMessageInput[] = [
    // ==================== CHAIRMAN (1 Message) ====================
    {
      role: messageRole.CHAIRMAN,
      name: "Prof. Dr. Mohammad Ahsan Ullah",
      designation: "Chairman, Department of Computer Science & Engineering",
      photoId: "1534528741775-53994a69daeb",
      displayOrder: 1,
      message: `Welcome to Netrokona University Computer Club (NEUCC). Our club serves as a vibrant platform for nurturing technical innovation, logical problem-solving, and professional growth among students. We aim to bridge the gap between academic theory and modern industry demands through hands-on workshops, competitive programming events, and collaborative projects. I encourage all members to actively participate, explore new technological horizons, and build a strong foundation for their future careers.`,
    },

    // ==================== ADVISOR (3 Messages) ====================
    {
      role: messageRole.ADVISOR,
      name: "Dr. Farhana Rahman",
      designation: "Associate Professor & Club Advisor",
      photoId: "1573496359142-b8d87734a5a2",
      displayOrder: 2,
      message: `It is an honor to serve as an advisor for NEUCC. Technology is evolving rapidly, and staying ahead requires continuous curiosity and practice. Through various seminars, hackathons, and research mentorships, our club empowers students to push their boundaries. I am confident that the skills and connections you develop here will shape you into innovative software engineers and researchers of tomorrow.`,
    },
    {
      role: messageRole.ADVISOR,
      name: "Tanvir Ahmed",
      designation: "Assistant Professor & Technical Advisor",
      photoId: "1507003211169-0a1dd7228f2d",
      displayOrder: 3,
      message: `At NEUCC, we foster an environment where passion meets dedication. Whether you are taking your first steps in coding or building complex full-stack applications, this community is here to support your journey. Focus on core fundamentals, write clean code, and never stop building solutions that make a real difference.`,
    },
    {
      role: messageRole.ADVISOR,
      name: "Mahmudul Hasan",
      designation: "Lecturer & Competitive Programming Lead Advisor",
      photoId: "1500648767791-00dcc994a43e",
      displayOrder: 4,
      message: `Competitive programming and algorithmic thinking are the backbones of software engineering. NEUCC has created a thriving ecosystem for contest enthusiasts through regular intra-university contests and specialized boot camps. Embrace challenges, analyze your errors, and keep practicing consistently to achieve excellence in problem-solving.`,
    },
  ];

  // 3. Format Data with Profile Photos
  const messagesData = rawMessages.map((item) => ({
    role: item.role,
    name: item.name,
    designation: item.designation,
    photoUrl: getProfilePhotoUrl(item.photoId),
    displayOrder: item.displayOrder,
    message: item.message,
  }));

  // 4. Seed into Database
  const createdMessages = await tx.message.createMany({
    data: messagesData,
  });

  console.log(`✅ Successfully seeded ${createdMessages.count} messages (1 Chairman + 3 Advisors)!`);
  return createdMessages;
}