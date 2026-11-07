import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    // * Invalidate pending membership OTP in database
    if (email) {
      await prisma.otpVerification.deleteMany({
        where: { email },
      });
    }

    const response = NextResponse.json(
      { message: "Membership OTP expired successfully", success: true },
      { status: 200 }
    );

    // * Clear membership verification cookie on response
    response.cookies.delete("membership_verified");

    return response;
  } catch (error) {
    // ! Handle unexpected expire OTP error
    console.error("Expire Membership OTP Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
