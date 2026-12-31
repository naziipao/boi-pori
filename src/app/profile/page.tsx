"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, Mail, Phone, User } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { fetchIsAdmin, getStoredIsAdmin } from "@/lib/roles";
import { Logo } from "@/components/ui/Logo";
import { AdminBadge } from "@/components/ui/AdminBadge";

// A phone number may have + ( ) - and spaces, and needs 7 to 15 digits in total
function phoneLooksRight(value: string): boolean {
  if (!/^[+\d\s()-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export default function ProfilePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  // What is saved right now, so we can tell if anything changed
  const [saved, setSaved] = useState({ first: "", last: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }
      if (!active) return;
      const meta = (session.user.user_metadata ?? {}) as Record<string, unknown>;
      const text = (v: unknown) => (typeof v === "string" ? v : "");
      const first = text(meta.first_name);
      const last = text(meta.last_name);
      const tel = text(meta.phone);
      setEmail(session.user.email ?? "");
      setFirstName(first);
      setLastName(last);
      setPhone(tel);
      setSaved({ first, last, phone: tel });
      setIsAdmin(getStoredIsAdmin(session.user.id) === true);
      setReady(true);
      // Confirm the role in the background (the badge only appears for admins)
      fetchIsAdmin(session.user.id)
        .then((a) => active && setIsAdmin(a))
        .catch(() => {});
    }
    load();
    return () => {
      active = false;
    };
  }, [router]);

  const changed =
    firstName.trim() !== saved.first || lastName.trim() !== saved.last || phone.trim() !== saved.phone;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDone(false);
    const first = firstName.trim();
    const last = lastName.trim();
    const tel = phone.trim();
    if (!first || !last) {
      setError("Please enter both your first and last name.");
      return;
    }
    if (tel && !phoneLooksRight(tel)) {
      setError("That phone number doesn't look right. Use digits only, with + for the country code if you like.");
      return;
    }
    setSaving(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        data: { first_name: first, last_name: last, full_name: `${first} ${last}`, phone: tel },
      });
      if (updateError) throw updateError;
      setFirstName(first);
      setLastName(last);
      setPhone(tel);
      setSaved({ first, last, phone: tel });
      setDone(true);
    } catch {
      setError(
        navigator.onLine === false
          ? "You're offline. Connect to the internet to save your profile."
          : "Could not save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const border = { borderColor: "var(--border-subtle)" };
  const inputStyle = {
    backgroundColor: "var(--bg-app)",
    color: "var(--text-primary)",
    ...border,
  };
  const inputClass =
    "w-full rounded-xl border py-3 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]";
  const iconClass = "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2";
  const iconStyle = { color: "var(--text-secondary)" };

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
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="boi-pori-logo flex min-w-0 items-center gap-2.5 text-left"
          >
            <Logo size={36} className="shrink-0 drop-shadow-sm" />
            <span className="flex items-center gap-1.5 whitespace-nowrap font-serif text-lg font-semibold leading-none tracking-tight">
              Boi Pori
              {isAdmin && <AdminBadge className="shrink-0" />}
            </span>
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-3 font-sans text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ backgroundColor: "var(--bg-surface)", color: "var(--text-primary)", ...border }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Library
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 sm:px-6">
        <p className="font-sans text-sm font-semibold" style={{ color: "var(--accent)" }}>
          Your account
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Profile</h1>

        {!ready ? (
          <div className="flex items-center justify-center gap-2 py-16" style={{ color: "var(--text-secondary)" }}>
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : (
          <form
            onSubmit={save}
            className="mt-6 space-y-4 rounded-2xl border p-5 shadow-sm sm:p-6"
            style={{ backgroundColor: "var(--bg-surface)", ...border }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block font-sans text-xs font-semibold" style={iconStyle}>
                  First name
                </span>
                <span className="relative block">
                  <User className={iconClass} style={iconStyle} />
                  <input
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-1.5 block font-sans text-xs font-semibold" style={iconStyle}>
                  Last name
                </span>
                <span className="relative block">
                  <User className={iconClass} style={iconStyle} />
                  <input
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                </span>
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block font-sans text-xs font-semibold" style={iconStyle}>
                Phone number
              </span>
              <span className="relative block">
                <Phone className={iconClass} style={iconStyle} />
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="e.g. +880 1XXX XXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 block font-sans text-xs font-semibold" style={iconStyle}>
                Email
              </span>
              <span className="relative block">
                <Mail className={iconClass} style={iconStyle} />
                <input
                  type="email"
                  value={email}
                  readOnly
                  disabled
                  className={`${inputClass} cursor-not-allowed opacity-70`}
                  style={inputStyle}
                />
              </span>
              <span className="mt-1 block font-sans text-xs" style={iconStyle}>
                Your email is your sign-in, so it can&apos;t be changed here.
              </span>
            </label>

            {error && (
              <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 font-sans text-xs text-red-600">
                {error}
              </div>
            )}
            {done && !error && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border p-3 font-sans text-xs font-semibold"
                style={{
                  color: "var(--accent)",
                  borderColor: "color-mix(in srgb, var(--accent) 40%, transparent)",
                  backgroundColor: "color-mix(in srgb, var(--accent) 10%, transparent)",
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                Profile saved
              </div>
            )}

            <button
              type="submit"
              disabled={saving || !changed}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-contrast)" }}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save changes
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
