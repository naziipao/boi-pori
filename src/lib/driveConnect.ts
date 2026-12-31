import { supabase } from "./supabase";

/**
 * Admin only: sends the browser to Google to link the library's Drive.
 * Google then returns to /api/admin/drive/callback, which saves the connection.
 */
export async function startDriveConnect(): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    window.location.href = "/admin/login";
    return;
  }
  const res = await fetch("/api/admin/drive/connect", {
    method: "POST",
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(
      data.error === "SERVER_ENV_MISSING"
        ? "The server is missing its Google or Supabase keys (check the Vercel environment variables)."
        : data.error === "FORBIDDEN"
          ? "Only the admin can connect Google Drive."
          : "Could not start the Google Drive connection."
    );
  }
  window.location.href = data.url;
}

export type DriveStatus = "connected" | "disconnected" | "unknown";

const STATUS_KEY = "boi_pori_drive_status";

/** What this device last learned about the library's Drive link (works offline). */
export function getStoredDriveStatus(userId: string): DriveStatus {
  try {
    const raw = window.localStorage.getItem(`${STATUS_KEY}_${userId}`);
    return raw === "connected" || raw === "disconnected" ? raw : "unknown";
  } catch {
    return "unknown";
  }
}

export function storeDriveStatus(userId: string, status: DriveStatus) {
  try {
    if (status === "unknown") window.localStorage.removeItem(`${STATUS_KEY}_${userId}`);
    else window.localStorage.setItem(`${STATUS_KEY}_${userId}`, status);
  } catch {
    /* storage can be blocked; the badge just falls back to "unknown" */
  }
}

/**
 * Admin only: asks the server to use the saved Google link once.
 * Worked = connected, refused (401) = needs connecting again,
 * anything else (offline, server hiccup) = unknown, so we never show a false "not connected".
 */
export async function checkDriveConnection(): Promise<DriveStatus> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return "unknown";
    const res = await fetch("/api/drive/token", {
      method: "POST",
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.ok) return "connected";
    if (res.status === 401) return "disconnected";
    return "unknown";
  } catch {
    return "unknown";
  }
}
