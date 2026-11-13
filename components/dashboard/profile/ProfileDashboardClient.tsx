"use client";

import {
  Badge,
  Separator,
  UserAvatar,
} from "@/components/ui";

import { useCallback, useState } from "react";
import { Shield, UserCheck, User } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import GeneralDetailsForm from "@/components/dashboard/profile/GeneralDetailsForm";
import SecurityForm from "@/components/dashboard/profile/SecurityForm";
import ProfilePhotoTab from "@/components/dashboard/profile/ProfilePhotoTab";
import SignatureTab from "@/components/dashboard/profile/SignatureTab";
import { Role } from "@/lib/types";
import { useRouter } from "next/navigation";

interface UserPostRelation {
  post: {
    postId?: string;
    postTitle: string;
    committee?: {
      committeeId?: string;
      type: string;
      year: number;
      status: string;
    } | null;
  };
}

export interface UserProfile {
  userId?: string;
  name: string;
  email: string;
  role: Role;
  image?: string | null;
  signature?: string | null;
  status: string;
  createdAt?: string | Date;
  user_posts?: UserPostRelation[];
}

type TabType = "photo" | "general" | "signature" | "security";

const getRoleBadge = (role?: string) => {
  const normalizedRole = role?.toUpperCase();

  switch (normalizedRole) {
    case "ADMIN":
      return {
        icon: <Shield className="w-3.5 h-3.5 text-amber-600" />,
        style: "text-amber-800 bg-amber-50 border-amber-200/80",
        label: "Admin",
      };
    case "MODERATOR":
      return {
        icon: <UserCheck className="w-3.5 h-3.5 text-teal-600" />,
        style: "text-teal-800 bg-teal-50 border-teal-200/80",
        label: "Moderator",
      };
    case "MEMBER":
    default:
      return {
        icon: <User className="w-3.5 h-3.5 text-slate-600" />,
        style: "text-slate-700 bg-slate-100 border-slate-200",
        label: "Member",
      };
  }
};

interface ProfileDashboardClientProps {
  initialProfile: UserProfile;
}

export default function ProfileDashboardClient({
  initialProfile,
}: ProfileDashboardClientProps) {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [activeTab, setActiveTab] = useState<TabType>("photo");
  const router = useRouter();

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/profile");
      const data = await res.json();
      if (res.ok && data.user) {
        setProfile(data.user);
      }
    } catch (err) {
      console.error("Failed to re-fetch profile:", err);
    }
  }, []);

  const handleUpdateSuccess = (message: string) => {
    toast.success(message);
    fetchProfile();
    router.refresh();
  };

  const handleError = (message: string) => {
    if (!message || message.trim() === "") return;
    toast.error(message);
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" reverseOrder={false} />

      {/* Outer Profile Card Wrapper */}
      <div className="w-full bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
        {/* Top Profile Summary Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
            <UserAvatar
              image={profile.image}
              name={profile.name}
              className="w-14 h-14 sm:w-12 sm:h-12 rounded-xl shrink-0"
            />

            <div className="space-y-0.5">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                  {profile.name}
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                {profile.user_posts?.[0]?.post?.postTitle ? (
                  <>
                    {profile.user_posts[0].post.postTitle} •&nbsp;The&nbsp;
                    {profile.user_posts[0].post.committee?.type &&
                      profile.user_posts[0].post.committee.type
                        .charAt(0)
                        .toUpperCase() +
                        profile.user_posts[0].post.committee.type
                          .slice(1)
                          .toLowerCase()}
                    &nbsp;Committee -{" "}
                    {profile.user_posts[0].post.committee?.year}
                  </>
                ) : (
                  <>{profile.email}</>
                )}
              </p>
            </div>
          </div>

          {(() => {
            const badge = getRoleBadge(profile.role);
            return (
              <Badge
                variant="outline"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 ${badge.style}`}
              >
                {badge.icon}
                <span className="capitalize">{badge.label}</span>
              </Badge>
            );
          })()}
        </div>

        <Separator />

        {/* Sub-navigation Tabs */}
        <div className="w-full bg-(--card-bg)">
          <div className="flex items-center gap-4 sm:gap-8 px-4 sm:px-6 text-xs sm:text-sm font-medium overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab("photo")}
              className={`py-2 sm:py-3.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "photo"
                  ? "border-teal-600 text-teal-700 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Profile Photo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("general")}
              className={`py-2 sm:py-3.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "general"
                  ? "border-teal-600 text-teal-700 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              General Details
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("signature")}
              className={`py-2 sm:py-3.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "signature"
                  ? "border-teal-600 text-teal-700 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Signature
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("security")}
              className={`py-2 sm:py-3.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "security"
                  ? "border-teal-600 text-teal-700 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Security & Password
            </button>
          </div>
        </div>

        <Separator />

        {/* Active Tab View */}
        <div className="w-full p-4 sm:p-8">
          {activeTab === "photo" && (
            <ProfilePhotoTab
              currentImage={profile.image}
              onUpdateSuccess={() =>
                handleUpdateSuccess("Profile photo updated successfully!")
              }
              onError={handleError}
            />
          )}

          {activeTab === "general" && (
            <GeneralDetailsForm
              initialName={profile.name}
              initialEmail={profile.email}
              onUpdateSuccess={() =>
                handleUpdateSuccess("General profile details updated successfully!")
              }
              onError={handleError}
            />
          )}

          {activeTab === "signature" && (
            <SignatureTab
              currentSignature={profile.signature}
              onUpdateSuccess={() =>
                handleUpdateSuccess("Signature updated successfully!")
              }
              onError={handleError}
            />
          )}

          {activeTab === "security" && (
            <SecurityForm
              onUpdateSuccess={() =>
                handleUpdateSuccess("Password updated successfully!")
              }
              onError={handleError}
            />
          )}
        </div>
      </div>
    </div>
  );
}
