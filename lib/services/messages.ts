import { prisma } from "@/lib/prisma";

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
