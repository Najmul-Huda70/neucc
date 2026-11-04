import { prisma } from "@/lib/prisma";
import { sendLoginAlertEmail } from "@/lib/mailer";

export type AuthLogAction = "LOGIN" | "LOGOUT" | "PASSWORD_RESET";

export function getClientIp(req?: Request): string {
  if (!req) return "127.0.0.1";
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export function getUserAgent(req?: Request): string {
  if (!req) return "unknown";
  return req.headers.get("user-agent") || "unknown";
}

/**
 * Log an authentication event (LOGIN, LOGOUT, PASSWORD_RESET)
 * Runs asynchronously without blocking the main auth flow.
 * If a LOGIN occurs from a new IP or device, a security alert email is automatically triggered.
 */
export async function logAuthEvent({
  userId,
  action,
  req,
  ip,
  userAgent,
}: {
  userId: string;
  action: AuthLogAction;
  req?: Request;
  ip?: string;
  userAgent?: string;
}) {
  try {
    const clientIp = ip ?? getClientIp(req);
    const agent = userAgent ?? getUserAgent(req);

    // 1. If LOGIN, check if this is from a new IP or device/browser
    if (action === "LOGIN") {
      try {
        const previousLogins = await prisma.authLog.findMany({
          where: {
            userId,
            action: "LOGIN",
          },
          select: {
            ip: true,
            userAgent: true,
          },
          take: 50,
        });

        // If the user has prior login history, check for novel IP or device
        if (previousLogins.length > 0) {
          const isKnownIp = previousLogins.some((l) => l.ip === clientIp);
          const isKnownAgent = previousLogins.some((l) => l.userAgent === agent);

          if (!isKnownIp || !isKnownAgent) {
            const user = await prisma.user.findUnique({
              where: { userId },
              select: { email: true, name: true },
            });

            if (user?.email) {
              // Asynchronously send alert email without delaying login
              sendLoginAlertEmail({
                email: user.email,
                name: user.name,
                ip: clientIp,
                userAgent: agent,
              }).catch((err) => {
                console.error("Failed to send login alert email:", err);
              });
            }
          }
        }
      } catch (checkErr) {
        console.error("Error checking login history for security alert:", checkErr);
      }
    }

    // 2. Record the audit log entry
    await prisma.authLog.create({
      data: {
        userId,
        action,
        ip: clientIp,
        userAgent: agent,
      },
    });
  } catch (error) {
    console.error(`Failed to record AuthLog (${action}) for user ${userId}:`, error);
  }
}
