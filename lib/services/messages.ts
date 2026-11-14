import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

export async function getAllMessages() {
  try {
    return await prisma.message.findMany({
      orderBy: {
        displayOrder: "asc",
      },
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return [];
  }
}

// Cached messages for Home Page (15 Minutes Cache)
export const getCachedMessages = unstable_cache(
  async () => getAllMessages(),
  ["public-home-messages-cache"],
  {
    revalidate: 900, // 15 minutes
    tags: ["messages"],
  }
);

export async function getMessageById(messageId: string) {
  try {
    return await prisma.message.findUnique({
      where: { messageId },
    });
  } catch (error) {
    console.error("Error fetching message by id:", error);
    return null;
  }
}

export async function getChairmanStatus(excludeId?: string) {
  try {
    const chairman = await prisma.message.findFirst({
      where: {
        role: "CHAIRMAN",
        ...(excludeId ? { NOT: { messageId: excludeId } } : {}),
      },
    });
    return !!chairman;
  } catch (error) {
    console.error("Error checking chairman status:", error);
    return false;
  }
}
