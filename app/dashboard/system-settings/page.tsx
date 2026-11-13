import { Suspense } from "react";
import { Metadata } from "next";
import { getSystemSettings } from "@/lib/services/system-settings";
import SystemSettingsClient from "@/components/dashboard/system-settings/SystemSettingsClient";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "System Settings | NEU Computer Club Admin",
  description: "Manage global access, public registrations, and system configurations.",
  robots: { index: false, follow: false },
};

async function SettingsContent() {
  const res = await getSystemSettings();

  if (!res.success || !res.data) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs">
        {res.error || "Failed to load system settings"}
      </div>
    );
  }

  return <SystemSettingsClient initialState={res.data.isMembershipOpen} />;
}

export default function SystemSettingsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Standard Unified PageHeader */}
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>System Settings</span>
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Settings" },
        ]}
      />

      {/* Main Settings Card Container */}
      <div className="rounded-2xl border border-(--border-color) bg-(--card-bg) p-6 shadow-sm">
        <Suspense fallback={<SettingsSkeleton />}>
          <SettingsContent />
        </Suspense>
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="flex items-center justify-between py-2 animate-pulse">
      <div className="space-y-2">
        <div className="h-4 w-48 bg-(--stat-card-bg) rounded-md" />
        <div className="h-3 w-80 bg-(--stat-card-bg) rounded-md" />
      </div>
      <div className="h-7 w-20 bg-(--stat-card-bg) rounded-full" />
    </div>
  );
}
