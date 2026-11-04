"use client";

import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardFooter from "@/components/dashboard/DashboardFooter";
import TokenRefresher from "@/components/auth/TokenRefresher";
import { DashboardClientLayoutProps, Role } from "@/lib/types";

export default function DashboardClientLayout({
  children,
  user,
}: DashboardClientLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div
      className="min-h-screen w-full flex flex-col lg:flex-row transition-colors duration-300"
      style={{ backgroundColor: "var(--bg-app)", color: "var(--text-primary)" }}
    >
      {/* Silent background token refresh — keeps session alive every 14 min */}
      <TokenRefresher />
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        userRole={user.role as Role}
        user={{
          name: user.name,
          email: user.email,
          image: user.image || undefined,
          role: user.role,
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-hidden">
        <main className="flex-1 px-2 py-2 sm:px-4 sm:py-3 md:px-6 md:py-4 overflow-y-auto w-full flex flex-col">
          {/* Consistent Outer Max Width Container */}
          <div className="max-w-7xl mx-auto space-y-6 w-full flex-1 flex flex-col justify-between">
            <div className="space-y-6">
              {children}
            </div>

            {/* ⚡ Common Dashboard Footer */}
            <DashboardFooter />
          </div>
        </main>
      </div>
    </div>
  );
}