import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    const id = typeof body?.identifier === "string" ? body.identifier.trim() : "";
    const uId = typeof body?.userId === "string" ? body.userId.trim() : "";

    const orConditions: Array<{ userId?: string; email?: string }> = [];
    if (id) {
      orConditions.push({ userId: id.toUpperCase() }, { email: id.toLowerCase() });
    }
    if (uId) {
      orConditions.push({ userId: uId.toUpperCase() }, { email: uId.toLowerCase() });
    }

    // * Invalidate pending OTP codes in database
    if (orConditions.length > 0) {
      await prisma.user.updateMany({
        where: {
          OR: orConditions,
        },
        data: {
          resetOtp: null,
          resetOtpExpiresAt: null,
        },
      });
    }

    const response = NextResponse.json(
      { message: "OTP verification expired successfully", success: true },
      { status: 200 }
    );

    // * Clear reset token cookie on response
    response.cookies.set({
      name: "password_reset_token",
      value: "",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    // ! Handle unexpected expire OTP error
    console.error("Expire OTP Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
