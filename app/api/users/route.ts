import { NextResponse } from "next/server";
import { verifyRole } from "@/lib/auth";
import { getDashboardUsers } from "@/lib/services/users";

export async function GET() {
  const auth = await verifyRole(["ADMIN"]);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, message: auth.message },
      { status: auth.status }
    );
  }

  try {
    const formattedUsers = await getDashboardUsers();
    return NextResponse.json({ success: true, data: formattedUsers });
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch users." },
      { status: 500 }
    );
  }
}
