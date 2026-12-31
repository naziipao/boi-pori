"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Search, ShieldCheck, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { fetchIsAdmin } from "@/lib/roles";
import { Logo } from "@/components/ui/Logo";
import { AdminBadge } from "@/components/ui/AdminBadge";

interface Person {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  joined: string;
  verified: boolean;
  is_admin: boolean;
}

// "12 Dec 2026"
function formatJoined(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function UsersPage() {
  const router = useRouter();
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/admin/login");
        return;
      }
      // Only admins may be here; everyone else goes back to the library
      const admin = await fetchIsAdmin(session.user.id).catch(() => false);
      if (!admin) {
        router.replace("/");
        return;
      }
      try {
        const res = await fetch("/api/admin/users", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const data = (await res.json().catch(() => ({}))) as { users?: Person[]; error?: string };
        if (!active) return;
        if (!res.ok || !data.users) {
          setError(
            data.error === "SERVER_ENV_MISSING"
              ? "The server is missing its Supabase keys (check the Vercel environment variables)."
              : "Could not load the users. Try again in a moment."
          );
        } else {
          setPeople(data.users);
        }
      } catch {
        if (active) setError("You seem to be offline. The users list needs an internet connection.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [router]);

  // Search by email or name
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) =>
      `${p.first_name} ${p.last_name} ${p.email} ${p.phone}`.toLowerCase().includes(q)
    );
  }, [people, query]);

  const border = { borderColor: "var(--border-subtle)" };

  return (
    <div
      className="app-backdrop min-h-[calc(100dvh-4.5rem)] pb-10"
      style={{ backgroundColor: "var(--bg-app)" }}
    >
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-app) 92%, transparent)",
          ...border,
        }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="boi-pori-logo flex min-w-0 items-center gap-2.5 text-left"
          >
            <Logo size={36} className="shrink-0 drop-shadow-sm" />
            <span className="flex items-center gap-1.5 font-serif text-lg font-semibold leading-none tracking-tight">
              <span className="truncate">Boi Pori</span>
              <AdminBadge className="shrink-0" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-3 font-sans text-sm font-semibold transition-opacity hover:opacity-80"
            style={{
              backgroundColor: "var(--bg-surface)",
              color: "var(--text-primary)",
              ...border,
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Library
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        <p className="font-sans text-sm font-semibold" style={{ color: "var(--accent)" }}>
          Library admin
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Users</h1>
          {!loading && !error && (
            <span className="font-sans text-xs" style={{ color: "var(--text-secondary)" }}>
              {query.trim()
                ? `Showing ${shown.length} of ${people.length}`
                : `${people.length} ${people.length === 1 ? "person" : "people"} registered`}
            </span>
          )}
        </div>

        <label className="relative mt-5 block">
          <span className="sr-only">Search users</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: "var(--text-secondary)" }}
          />
          <input
            type="search"
            placeholder="Search by name, email or phone"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border py-3 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              color: "var(--text-primary)",
              ...border,
            }}
          />
        </label>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-16" style={{ color: "var(--text-secondary)" }}>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="font-sans text-sm">Loading users…</span>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 font-sans text-xs text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && shown.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16 text-center" style={{ color: "var(--text-secondary)" }}>
            <Users className="h-8 w-8" />
            <p className="font-sans text-sm">{people.length === 0 ? "No one has registered yet." : "No one matches that search."}</p>
          </div>
        )}

        {!loading && !error && shown.length > 0 && (
          <>
            {/* Phones: one card per person */}
            <ul className="mt-5 space-y-2.5 sm:hidden">
              {shown.map((p) => (
                <li
                  key={p.id}
                  className="rounded-xl border p-3.5"
                  style={{ backgroundColor: "var(--bg-surface)", ...border }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 font-sans text-sm font-semibold">
                      {p.first_name || p.last_name ? `${p.first_name} ${p.last_name}`.trim() : "No name given"}
                    </p>
                    <Tags p={p} />
                  </div>
                  <p className="mt-0.5 break-all font-sans text-xs" style={{ color: "var(--text-secondary)" }}>
                    {p.email}
                  </p>
                  {p.phone && (
                    <p className="mt-0.5 font-sans text-xs" style={{ color: "var(--text-secondary)" }}>
                      {p.phone}
                    </p>
                  )}
                  <p className="mt-1.5 font-sans text-xs" style={{ color: "var(--text-secondary)" }}>
                    Joined {formatJoined(p.joined)}
                  </p>
                </li>
              ))}
            </ul>

            {/* Tablets and computers: a table */}
            <div
              className="mt-5 hidden overflow-hidden rounded-xl border sm:block"
              style={{ backgroundColor: "var(--bg-surface)", ...border }}
            >
              <table className="w-full text-left font-sans text-sm">
                <thead>
                  <tr style={{ color: "var(--text-secondary)" }}>
                    {["First name", "Last name", "Email", "Phone", "Joined"].map((h) => (
                      <th key={h} className="border-b px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={border}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => (
                    <tr key={p.id}>
                      <td className="border-b px-4 py-3 font-semibold" style={border}>
                        {p.first_name || <Dash />}
                      </td>
                      <td className="border-b px-4 py-3" style={border}>
                        {p.last_name || <Dash />}
                      </td>
                      <td className="break-all border-b px-4 py-3" style={border}>
                        <span className="mr-2">{p.email}</span>
                        <Tags p={p} />
                      </td>
                      <td className="whitespace-nowrap border-b px-4 py-3" style={border}>
                        {p.phone || <Dash />}
                      </td>
                      <td className="whitespace-nowrap border-b px-4 py-3" style={{ color: "var(--text-secondary)", ...border }}>
                        {formatJoined(p.joined)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function Dash() {
  return <span style={{ color: "var(--text-secondary)" }}>—</span>;
}

// Small labels next to a person: admin, or email not confirmed yet
function Tags({ p }: { p: Person }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5">
      {p.is_admin && (
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
          style={{
            color: "var(--accent)",
            borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)",
            backgroundColor: "color-mix(in srgb, var(--accent) 10%, transparent)",
          }}
        >
          <ShieldCheck className="h-3 w-3" />
          Admin
        </span>
      )}
      {!p.verified && (
        <span
          className="rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
          style={{
            color: "#b45309",
            borderColor: "rgba(245, 158, 11, 0.55)",
            backgroundColor: "rgba(245, 158, 11, 0.12)",
          }}
        >
          Not verified
        </span>
      )}
    </span>
  );
}
