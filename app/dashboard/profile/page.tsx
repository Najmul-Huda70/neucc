import { Suspense } from "react";
import { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getUserProfile } from "@/lib/services/users";
import ProfileDashboardClient, { UserProfile } from "@/components/dashboard/profile/ProfileDashboardClient";
import ProfileSkeleton from "@/components/dashboard/profile/ProfileSkeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profile Settings | NEUCC Dashboard",
  description: "Manage your personal profile, credentials, and account settings.",
};

async function ProfileContent() {
  const user = await getCurrentUser();
  if (!user?.userId) {
    redirect("/login");
  }

  const profile = await getUserProfile(user.userId);
  if (!profile) {
    redirect("/login");
  }

  return <ProfileDashboardClient initialProfile={profile as unknown as UserProfile} />;
}

export default function ProfilePage() {
  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>Profile Settings</span>
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Profile" },
        ]}
      />

      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}
