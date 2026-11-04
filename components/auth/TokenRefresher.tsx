"use client";

/**
 * TokenRefresher — Silent background token refresh component.
 *
 * Mount this once inside any client layout that requires authentication
 * (e.g., DashboardClientLayout). It runs invisibly in the background and
 * keeps the access token alive by proactively calling /api/auth/refresh
 * every 14 minutes, redirecting to /login if the session is fully expired.
 */

import { useTokenRefresh } from "@/hooks/useTokenRefresh";

export default function TokenRefresher() {
  useTokenRefresh();
  return null; // renders nothing — purely side-effect component
}

