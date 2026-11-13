import { NextResponse } from "next/server";
import { verifyRole } from "@/lib/auth";
import { getDashboardUsers } from "@/lib/services/users";

export async function GET(req: Request) {
  const auth = await verifyRole(["ADMIN"]);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, message: auth.message },
      { status: auth.status }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const roleParam = searchParams.get("role") || undefined;
    const statusParam = searchParams.get("status") || undefined;
    const sortBy = (searchParams.get("sortBy") as "name" | "email" | "createdAt") || undefined;
    const sortOrder = (searchParams.get("sortOrder") as "asc" | "desc") || undefined;
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!, 10) : undefined;
    const pageSize = searchParams.get("limit") || searchParams.get("pageSize")
      ? parseInt((searchParams.get("limit") || searchParams.get("pageSize"))!, 10)
      : undefined;

    const roles = roleParam
      ? roleParam.split(",").map((r) => r.trim()).filter(Boolean)
      : undefined;
    const statuses = statusParam
      ? statusParam.split(",").map((s) => s.trim()).filter(Boolean)
      : undefined;

    const result = await getDashboardUsers({
      search,
      roles,
      statuses,
      sortBy,
      sortOrder,
      page,
      pageSize,
    });

    return NextResponse.json({
      success: true,
      data: result.users,
      pagination: {
        total: result.total,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch users." },
      { status: 500 }
    );
  }
}

