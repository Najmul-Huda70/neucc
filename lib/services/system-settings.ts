import { prisma } from "@/lib/prisma";
import { verifyRole } from "@/lib/auth";
import { unstable_cache, revalidateTag } from "next/cache";

export async function getSystemSettings() {
  try {
    let setting = await prisma.systemSetting.findFirst();

    if (!setting) {
      setting = await prisma.systemSetting.create({
        data: {
          isMembershipOpen: false,
        },
      });
    }

    return { success: true, data: setting };
  } catch (error) {
    console.error("Error fetching system settings:", error);
    return { success: false, error: "Failed to fetch settings", status: 500 };
  }
}

// Cached System Settings (30 Minutes Cache with Tag Revalidation)
export const getCachedSystemSettings = unstable_cache(
  async () => getSystemSettings(),
  ["system-settings-cache"],
  {
    revalidate: 1800, // 30 minutes
    tags: ["system-settings"],
  }
);

export async function updateSystemSettingsWithAuth(isMembershipOpen: boolean) {
  const auth = await verifyRole(["ADMIN"]);
  if (!auth.isAuthorized) {
    return { success: false, error: auth.message, status: auth.status };
  }

  try {
    let setting = await prisma.systemSetting.findFirst();

    const updatedSetting = setting
      ? await prisma.systemSetting.update({
          where: { id: setting.id },
          data: { isMembershipOpen },
        })
      : await prisma.systemSetting.create({
          data: { isMembershipOpen },
        });

    // Invalidate cached system settings instantly
    try {
      revalidateTag("system-settings", "max");
    } catch (e) {
      console.warn("Failed to revalidate system-settings tag:", e);
    }

    return { success: true, data: updatedSetting };
  } catch (error) {
    console.error("Error updating system settings:", error);
    return { success: false, error: "Failed to update settings", status: 500 };
  }
}