"use client";
import {
  Badge,
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";

import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/dashboard/PageHeader";
import {
  Laptop,
  Smartphone,
  Globe,
  Shield,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  Trash2,
  RefreshCw,
  CheckCircle2,
  KeyRound,
  Filter,
  UserCheck,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

interface Session {
  id: string;
  ip: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

interface AuditLog {
  id: string;
  userId: string;
  action: "LOGIN" | "LOGOUT" | "PASSWORD_RESET";
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
  user?: {
    userId: string;
    name: string;
    email: string;
    role: string;
  };
}

// Helper to extract device and browser name from userAgent
function parseDeviceInfo(userAgent?: string | null) {
  if (!userAgent || userAgent === "unknown") {
    return { browser: "Unknown Browser", os: "Unknown Device", isMobile: false };
  }

  let browser = "Web Browser";
  if (/chrome|chromium|crios/i.test(userAgent) && !/edg|opr\//i.test(userAgent)) browser = "Chrome";
  else if (/firefox|fxios/i.test(userAgent)) browser = "Firefox";
  else if (/safari/i.test(userAgent) && !/chrome|crios/i.test(userAgent)) browser = "Safari";
  else if (/edg/i.test(userAgent)) browser = "Edge";
  else if (/opr\//i.test(userAgent)) browser = "Opera";

  let os = "Desktop Device";
  let isMobile = false;
  if (/windows/i.test(userAgent)) os = "Windows";
  else if (/android/i.test(userAgent)) {
    os = "Android";
    isMobile = true;
  }
  else if (/iphone|ipad|ipod/i.test(userAgent)) {
    os = "iOS";
    isMobile = true;
  }
  else if (/macintosh|mac os x/i.test(userAgent)) os = "macOS";
  else if (/linux/i.test(userAgent)) os = "Linux";

  return { browser, os, isMobile };
}

export default function LogsDashboardPage() {
  const [tab, setTab] = useState<"sessions" | "activity">("sessions");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [actionFilter, setActionFilter] = useState<string>("ALL");
  const [scopeAll, setScopeAll] = useState(false);
  const [canViewAll, setCanViewAll] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokingAll, setRevokingAll] = useState(false);

  // Fetch active sessions
  const fetchSessions = useCallback(async () => {
    try {
      setLoadingSessions(true);
      const res = await fetch("/api/logs/sessions");
      const data = await res.json();
      if (res.ok && data.success) {
        setSessions(data.sessions || []);
      } else {
        toast.error(data.message || "Failed to load active sessions");
      }
    } catch {
      toast.error("Network error while loading sessions");
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  // Fetch activity logs
  const fetchLogs = useCallback(async () => {
    try {
      setLoadingLogs(true);
      const params = new URLSearchParams();
      if (actionFilter !== "ALL") params.set("action", actionFilter);
      if (scopeAll) params.set("scope", "all");

      const res = await fetch(`/api/logs/audit?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setLogs(data.logs || []);
        if (data.logs.some((l: AuditLog) => l.user)) {
          setCanViewAll(true);
        }
      } else {
        toast.error(data.message || "Failed to load activity logs");
      }
    } catch {
      toast.error("Network error while loading activity logs");
    } finally {
      setLoadingLogs(false);
    }
  }, [actionFilter, scopeAll]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    if (tab === "activity") {
      fetchLogs();
    }
  }, [tab, fetchLogs]);

  // Revoke single session
  const handleRevokeSession = async (sessionId: string) => {
    if (!confirm("Are you sure you want to revoke this session? The device will be signed out.")) return;

    try {
      setRevokingId(sessionId);
      const res = await fetch("/api/logs/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Session revoked");
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      } else {
        toast.error(data.message || "Failed to revoke session");
      }
    } catch {
      toast.error("Network error while revoking session");
    } finally {
      setRevokingId(null);
    }
  };

  // Revoke all other sessions
  const handleRevokeAllOthers = async () => {
    if (!confirm("Are you sure you want to log out all other devices?")) return;

    try {
      setRevokingAll(true);
      const res = await fetch("/api/logs/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revokeAllOthers: true }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "All other sessions revoked");
        setSessions((prev) => prev.filter((s) => s.isCurrent));
      } else {
        toast.error(data.message || "Failed to revoke other sessions");
      }
    } catch {
      toast.error("Network error while revoking sessions");
    } finally {
      setRevokingAll(false);
    }
  };

  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

  return (
    <div className="space-y-6">
      <Toaster position="bottom-right" reverseOrder={false} />

      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>Security & Activity Logs</span>
            {tab === "sessions" && sessions.length > 0 && (
              <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs">
                {sessions.length}
              </span>
            )}
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Logs" },
        ]}
        action={
          tab === "sessions" ? (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchSessions}
                disabled={loadingSessions}
                className="gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingSessions ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </Button>
              {otherSessionsCount > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleRevokeAllOthers}
                  disabled={revokingAll}
                  className="gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{revokingAll ? "Revoking..." : `Sign Out Other Devices (${otherSessionsCount})`}</span>
                </Button>
              )}
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={fetchLogs}
              disabled={loadingLogs}
              className="gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </Button>
          )
        }
      >
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-(--border-color) pt-2">
          <button
            onClick={() => setTab("sessions")}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-semibold transition-all border-b-2 cursor-pointer ${
              tab === "sessions"
                ? "border-(--btn-primary-bg) text-(--text-primary)"
                : "border-transparent text-(--text-secondary) hover:text-(--text-primary)"
            }`}
          >
            Active Sessions ({sessions.length})
          </button>
          <button
            onClick={() => setTab("activity")}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-semibold transition-all border-b-2 cursor-pointer ${
              tab === "activity"
                ? "border-(--btn-primary-bg) text-(--text-primary)"
                : "border-transparent text-(--text-secondary) hover:text-(--text-primary)"
            }`}
          >
            Activity History
          </button>
        </div>
      </PageHeader>

      {/* ─────────────────── TAB 1: ACTIVE SESSIONS ─────────────────── */}
      {tab === "sessions" && (
        <div className="space-y-4">
          <div className="p-4 rounded-sm border border-emerald-500/20 bg-emerald-500/5 text-xs text-(--text-secondary) flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-(--text-primary) text-sm mb-0.5">Device & Session Security</p>
              <p>
                These are the web browsers and devices currently signed in to your account. If you spot an unrecognized device, revoke it immediately and change your password.
              </p>
            </div>
          </div>

          {loadingSessions ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-24 rounded-sm border border-(--border-color) bg-(--card-bg) animate-pulse" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="p-12 text-center border border-(--border-color) rounded-sm bg-(--card-bg)">
              <Globe className="w-8 h-8 mx-auto text-(--text-secondary) opacity-40 mb-2" />
              <p className="text-sm font-semibold text-(--text-primary)">No Active Sessions Found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {sessions.map((session) => {
                const { browser, os, isMobile } = parseDeviceInfo(session.userAgent);
                return (
                  <div
                    key={session.id}
                    className={`p-4 rounded-sm border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      session.isCurrent
                        ? "border-teal-500/40 bg-teal-500/5"
                        : "border-(--border-color) bg-(--card-bg)"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className={`p-2.5 rounded-sm shrink-0 ${
                        session.isCurrent ? "bg-teal-500/10 text-teal-500" : "bg-(--stat-card-bg) text-(--text-secondary)"
                      }`}>
                        {isMobile ? <Smartphone className="w-5 h-5" /> : <Laptop className="w-5 h-5" />}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-(--text-primary)">
                            {browser} on {os}
                          </h4>
                          {session.isCurrent && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-600 border border-teal-500/20">
                              <CheckCircle2 className="w-3 h-3" /> Current Device
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-(--text-secondary) flex-wrap">
                          <span className="font-mono">IP: {session.ip}</span>
                          <span>•</span>
                          <span>Signed in: {new Date(session.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                      </div>
                    </div>

                    {!session.isCurrent && (
                      <button
                        onClick={() => handleRevokeSession(session.id)}
                        disabled={revokingId === session.id}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        {revokingId === session.id ? "Revoking..." : "Revoke"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────── TAB 2: ACTIVITY HISTORY ─────────────────── */}
      {tab === "activity" && (
        <div className="space-y-4">
          {/* Controls: Filter & Scope */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-sm border border-(--border-color) bg-(--card-bg)">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-(--text-secondary)" />
              <span className="text-xs font-semibold text-(--text-secondary)">Filter Action:</span>
              <Select value={actionFilter} onValueChange={(val) => setActionFilter(val)}>
                <SelectTrigger className="w-40 h-8 text-xs">
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Actions</SelectItem>
                  <SelectItem value="LOGIN">Login</SelectItem>
                  <SelectItem value="LOGOUT">Logout</SelectItem>
                  <SelectItem value="PASSWORD_RESET">Password Reset</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {canViewAll && (
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-(--text-primary)">
                <input
                  type="checkbox"
                  checked={scopeAll}
                  onChange={(e) => setScopeAll(e.target.checked)}
                  className="rounded cursor-pointer accent-teal-600"
                />
                <span>View System-Wide Logs (Admin Mode)</span>
              </label>
            )}
          </div>

          {loadingLogs ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 rounded-sm border border-(--border-color) bg-(--card-bg) animate-pulse" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <Empty className="p-12 text-center border border-(--border-color) rounded-sm bg-(--card-bg)">
              <EmptyMedia variant="icon">
                <Shield className="w-8 h-8 mx-auto text-(--text-secondary) opacity-40" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>No Activity Logs Recorded</EmptyTitle>
                <EmptyDescription>
                  Authentication events will appear here as they occur.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="border border-(--border-color) rounded-sm overflow-hidden bg-(--card-bg)">
              <div className="overflow-x-auto">
                <Table className="w-full text-left text-xs">
                  <TableHeader className="bg-(--stat-card-bg) text-(--text-secondary) uppercase text-[10px] tracking-wider border-b border-(--border-color)">
                    <TableRow className="border-b border-(--border-color) hover:bg-transparent">
                      <TableHead className="py-3 px-4">Event</TableHead>
                      {scopeAll && <TableHead className="py-3 px-4">User</TableHead>}
                      <TableHead className="py-3 px-4">Device / Browser</TableHead>
                      <TableHead className="py-3 px-4">IP Address</TableHead>
                      <TableHead className="py-3 px-4 text-right">Date & Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-(--border-color)">
                    {logs.map((log) => {
                      const { browser, os } = parseDeviceInfo(log.userAgent);
                      return (
                        <TableRow key={log.id} className="hover:bg-(--stat-card-bg)/50 transition-colors border-b border-(--border-color)">
                          <TableCell className="py-3 px-4">
                            <Badge
                              variant={
                                log.action === "LOGIN"
                                  ? "success"
                                  : log.action === "LOGOUT"
                                  ? "secondary"
                                  : "warning"
                              }
                              className="gap-1.5"
                            >
                              {log.action === "LOGIN" && <ShieldCheck className="w-3 h-3" />}
                              {log.action === "LOGOUT" && <LogOut className="w-3 h-3" />}
                              {log.action === "PASSWORD_RESET" && <KeyRound className="w-3 h-3" />}
                              {log.action}
                            </Badge>
                          </TableCell>

                          {scopeAll && (
                            <TableCell className="py-3 px-4">
                              <div className="font-semibold text-(--text-primary)">
                                {log.user?.name || log.userId}
                              </div>
                              <div className="text-[11px] text-(--text-secondary)">
                                {log.user?.email}
                              </div>
                            </TableCell>
                          )}

                          <TableCell className="py-3 px-4 text-(--text-primary) font-medium">
                            {browser} on {os}
                          </TableCell>

                          <TableCell className="py-3 px-4 font-mono text-(--text-secondary)">
                            {log.ip || "—"}
                          </TableCell>

                          <TableCell className="py-3 px-4 text-right text-(--text-secondary) font-medium">
                            {new Date(log.createdAt).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

