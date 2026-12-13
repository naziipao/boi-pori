import type { User } from "@supabase/supabase-js";

/** The name to greet someone with: first name, else the start of their email. */
export function getDisplayName(user: Pick<User, "email" | "user_metadata"> | null | undefined): string {
  if (!user) return "";
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const first = typeof meta.first_name === "string" ? meta.first_name.trim() : "";
  if (first) return first;
  const full = typeof meta.full_name === "string" ? meta.full_name.trim() : "";
  if (full) return full.split(/\s+/)[0];
  const local = (user.email ?? "").split("@")[0].replace(/[._-]+/g, " ").trim();
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "";
}
