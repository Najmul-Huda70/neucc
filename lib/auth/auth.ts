import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { Role } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { cache } from "react";
import { env } from "@/lib/env";
import { redis } from "@/lib/ratelimit";

export async function verifyRole(allowedRoles: Role[]) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return {
        isAuthorized: false,
        message: "Unauthorized access: No token found",
        status: 401,
      };
    }

    // Check if token is blacklisted (logged out)
    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) {
      return {
        isAuthorized: false,
        message: "Unauthorized access: Session has been logged out",
        status: 401,
      };
    }

    const secret = new TextEncoder().encode(
      env.JWT_SECRET || "your-secret-key"
    );

    const { payload } = await jwtVerify(token, secret);
    const userRole = payload.role as Role;

    if (!allowedRoles.includes(userRole)) {
      return {
        isAuthorized: false,
        message: "Forbidden: You do not have permission",
        status: 403,
      };
    }

    return { isAuthorized: true, user: payload };
  } catch (error) {
    console.error("Auth verification failed:", error);
    return {
      isAuthorized: false,
      message: "Unauthorized access: Invalid or expired token",
      status: 401,
    };
  }
}

export type CurrentUser = {
  userId: string;
  name: string;
  role: Role;
};

// cache() er karone ekta request e jotobar call koro, token verify ar DB lookup ekbarই hobe
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return null;

    // Check if token is blacklisted (logged out)
    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) return null;

    const secret = new TextEncoder().encode(
      env.JWT_SECRET || "your-secret-key"
    );
    const { payload } = await jwtVerify(token, secret);

    const userId = (payload.userId ?? payload.sub) as string | undefined;
    const role = payload.role as Role | undefined;
    if (!userId || !role) return null;

    // Token e name thakle DB call lagbe na (header instant thake)
    let name = payload.name as string | undefined;
    if (!name) {
      const user = await prisma.user.findUnique({
        where: { userId },
        select: { name: true },
      });
      if (!user || !user.name) return null; // user delete hoye gele
      name = user.name;
    }

    return { userId, name, role };
  } catch {
    return null; // invalid / expired token
  }
});
