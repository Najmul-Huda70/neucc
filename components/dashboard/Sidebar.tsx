"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCog,
  CalendarDays,
  Landmark,
  Megaphone,
  Images,
  Handshake,
  Mail,
  Settings,
  UserRound,
  History,
  LogOut,
  ChevronsUpDown,
  ChevronDown,
  Menu,
  X,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { SidebarProps } from "@/lib/types";

type Role = "ADMIN" | "MODERATOR" | "MEMBER";

type SubItem = {
  label: string;
  href: string;
};

type Item = {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: Role[];
  children?: SubItem[];
};

type Group = {
  title?: string;
  items: Item[];
};

const ALL: Role[] = ["ADMIN", "MODERATOR", "MEMBER"];
const STAFF: Role[] = ["ADMIN", "MODERATOR"];

// Short labels, grouped by what the user is doing.
const NAV_GROUPS: Group[] = [
  {
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard, roles: ALL },
    ],
  },
  {
    title: "People",
    items: [
      {
        label: "Committees",
        href: "/dashboard/committees",
        icon: Users,
        roles: ["ADMIN"],
        children: [
          { label: "Executive Committee", href: "/dashboard/committees/executive" },
          { label: "Election Committee", href: "/dashboard/committees/election" },
        ],
      },
      { label: "Users", href: "/dashboard/users", icon: UserCog, roles: ["ADMIN"] },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Events", href: "/dashboard/events", icon: CalendarDays, roles: STAFF },
      { label: "Notices", href: "/dashboard/notice", icon: Megaphone, roles: STAFF },
      { label: "Gallery", href: "/dashboard/gallery", icon: Images, roles: STAFF },
      { label: "Sponsors", href: "/dashboard/sponsors", icon: Handshake, roles: STAFF },
      { label: "Sarok", href: "/dashboard/sarok", icon: Landmark, roles: ["ADMIN"] },
      { label: "Messages", href: "/dashboard/messages", icon: Mail, roles: ["ADMIN"] },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile", href: "/dashboard/profile", icon: UserRound, roles: ALL },
      { label: "Logs", href: "/dashboard/logs", icon: History, roles: ALL },
      { label: "Settings", href: "/dashboard/system-settings", icon: Settings, roles: ["ADMIN"] },
    ],
  },
];

const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Admin",
  MODERATOR: "Moderator",
  MEMBER: "Member",
};

export default function Sidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  userRole,
  user,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userImage = user?.image || null;
  const initial = userName.trim().charAt(0).toUpperCase();

  // User menu (profile + sign out)
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Accordion expansion state for items with sub-options (like Committees)
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const isItemExpanded = (href: string) => {
    if (expandedItems[href] !== undefined) {
      return expandedItems[href];
    }
    return pathname.startsWith(href);
  };

  const toggleExpand = (href: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [href]: !isItemExpanded(href),
    }));
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Close the mobile drawer with Escape.
  useEffect(() => {
    if (!isSidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSidebarOpen, setIsSidebarOpen]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      console.error("Logout failed:", e);
    }
    router.push("/login");
    router.refresh();
  };

  // "/dashboard" must match exactly; other links also match nested routes.
  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const visibleGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.roles.includes(userRole as Role)),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 w-full shrink-0 items-center justify-between border-b border-(--border-color) bg-(--card-bg) px-4 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <Image
            src="/image/Logo-NeU-jpg.jpg"
            alt="NeU logo"
            width={28}
            height={36}
            priority
            className="h-9 w-7 rounded object-cover"
          />
          <span className="text-sm font-bold text-(--text-primary)">
            Computer Club
          </span>
        </Link>

        <button
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open menu"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-(--border-color) text-(--text-primary) transition-colors hover:bg-(--card-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring)"
        >
          <Menu size={18} />
        </button>
      </header>

      {/* Backdrop */}
      <div
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-(--overlay-bg) backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar / mobile drawer */}
      <aside
        aria-label="Dashboard navigation"
        className={`fixed right-0 top-0 z-50 flex h-dvh w-65 shrink-0 flex-col border-l border-(--border-color) bg-(--card-bg) transition-transform duration-300 ease-in-out lg:sticky lg:left-0 lg:translate-x-0 lg:border-l-0 lg:border-r ${
          isSidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-(--border-color) px-5 py-4">
          <Link href="/" aria-label="Go to website" className="shrink-0">
            <Image
              src="/image/Logo-NeU-jpg.jpg"
              alt="NeU logo"
              width={44}
              height={56}
              priority
              className="h-14 w-11 rounded-md object-cover"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold leading-tight text-(--text-primary)">
              Computer Club
            </p>
            <Link
              href="https://cse.neu.ac.bd"
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-xs font-semibold text-(--text-secondary) hover:underline"
            >
              Dept. of CSE
            </Link>
            <Link
              href="https://neu.ac.bd"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex max-w-full items-center gap-1 text-xs font-semibold text-(--text-important)"
            >
              <span className="truncate">Netrokona University</span>
              <ExternalLink
                size={11}
                className="shrink-0 transition-transform group-hover:-translate-y-0.5"
              />
            </Link>
          </div>

          <button
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close menu"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--card-hover) hover:text-(--text-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4 [scrollbar-color:var(--border-color)_transparent] [scrollbar-width:thin]">
          {visibleGroups.map((group, gi) => (
            <div key={group.title ?? `group-${gi}`}>
              {group.title && (
                <p className="mb-1.5 px-3 text-xs font-semibold text-(--text-muted)">
                  {group.title}
                </p>
              )}

              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const { label, href, icon: Icon, children } = item;
                  const active = isActive(href);

                  if (children && children.length > 0) {
                    const expanded = isItemExpanded(href);
                    const isGroupActive = active || pathname.startsWith(href);

                    return (
                      <li key={href} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => toggleExpand(href)}
                          aria-expanded={expanded}
                          className={`group relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) cursor-pointer ${
                            isGroupActive
                              ? "bg-(--active-tab-bg) font-bold text-(--active-tab-text)"
                              : "font-medium text-(--text-primary) hover:bg-(--card-hover)"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Active indicator */}
                            <span
                              aria-hidden="true"
                              className={`absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-(--btn-primary-bg) transition-opacity ${
                                isGroupActive ? "opacity-100" : "opacity-0"
                              }`}
                            />
                            <Icon
                              size={18}
                              strokeWidth={isGroupActive ? 2.4 : 2}
                              className={`shrink-0 transition-colors ${
                                isGroupActive
                                  ? "text-(--active-tab-text)"
                                  : "text-(--text-muted) group-hover:text-(--text-secondary)"
                              }`}
                            />
                            <span className="truncate">{label}</span>
                          </div>
                          <ChevronDown
                            size={15}
                            className={`shrink-0 text-(--text-muted) transition-transform duration-200 ${
                              expanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {/* Sub-items (Executive Committee & Election Committee) */}
                        {expanded && (
                          <ul className="ml-4 space-y-0.5 border-l border-(--border-color)/80 pl-4 py-0.5">
                            {children.map((sub) => {
                              const isSubActive = pathname === sub.href;
                              return (
                                <li key={sub.href}>
                                  <Link
                                    href={sub.href}
                                    onClick={() => setIsSidebarOpen(false)}
                                    aria-current={isSubActive ? "page" : undefined}
                                    className={`group flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                                      isSubActive
                                        ? "bg-(--btn-primary-bg)/10 font-bold text-(--btn-primary-bg)"
                                        : "font-medium text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--card-hover)"
                                    }`}
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                                        isSubActive
                                          ? "bg-(--btn-primary-bg)"
                                          : "bg-(--border-color)"
                                      }`}
                                    />
                                    <span className="truncate">{sub.label}</span>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </li>
                    );
                  }

                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setIsSidebarOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) ${
                          active
                            ? "bg-(--active-tab-bg) font-bold text-(--active-tab-text)"
                            : "font-medium text-(--text-primary) hover:bg-(--card-hover)"
                        }`}
                      >
                        {/* Active indicator */}
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-(--btn-primary-bg) transition-opacity ${
                            active ? "opacity-100" : "opacity-0"
                          }`}
                        />
                        <Icon
                          size={18}
                          strokeWidth={active ? 2.4 : 2}
                          className={`shrink-0 transition-colors ${
                            active
                              ? "text-(--active-tab-text)"
                              : "text-(--text-muted) group-hover:text-(--text-secondary)"
                          }`}
                        />
                        <span className="truncate">{label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* User */}
        <div
          ref={menuRef}
          className="relative border-t border-(--border-color) p-3"
          // Hover opens the menu on desktop mouse only (touch uses click)
          onPointerEnter={(e) => e.pointerType === "mouse" && setMenuOpen(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setMenuOpen(false)}
        >
          {/* Popover: sits directly above the trigger (no gap, so hover doesn't flicker) */}
          {menuOpen && (
            <div className="absolute inset-x-3 bottom-full pb-1">
              <div
                role="menu"
                className="overflow-hidden rounded-xl border border-(--border-color) bg-(--card-bg) shadow-lg"
              >
                <div className="border-b border-(--border-color) bg-(--bg-app) px-4 py-3">
                  <p className="text-xs text-(--text-muted)">Signed in as</p>
                  <p
                    title={userEmail}
                    className="truncate text-sm font-semibold text-(--text-primary)"
                  >
                    {userEmail}
                  </p>
                </div>

                <div className="p-1.5">
                  <Link
                    href="/dashboard/profile"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setIsSidebarOpen(false);
                    }}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-(--text-primary) transition-colors hover:bg-(--card-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring)"
                  >
                    <UserRound size={16} className="text-(--text-muted)" />
                    Profile
                  </Link>

                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-(--text-important) transition-colors hover:bg-(--text-important)/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring)"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Trigger: photo, name, role */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-(--card-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) ${
              menuOpen ? "bg-(--card-hover)" : ""
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-(--border-color) bg-(--bg-subtle) text-sm font-bold text-(--text-secondary)">
              {userImage ? (
                <Image
                  src={userImage}
                  alt=""
                  width={40}
                  height={40}
                  className="h-full w-full object-cover"
                />
              ) : (
                initial
              )}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold leading-tight text-(--text-primary)">
                {userName}
              </span>
              <span className="mt-0.5 block text-xs font-medium text-(--text-secondary)">
                {ROLE_LABEL[userRole as Role] ?? userRole}
              </span>
            </span>

            <ChevronsUpDown size={16} className="shrink-0 text-(--text-muted)" />
          </button>
        </div>
      </aside>
    </>
  );
}