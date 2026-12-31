"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  FolderPlus,
  Inbox,
  Library as LibraryIcon,
  LogOut,
  Palette,
  Upload,
  UserRound,
  Users,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { AdminBadge } from "@/components/ui/AdminBadge";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";

interface MobileTopNavProps {
  totalBooksCount: number;
  userEmail: string;
  isArchiveActive: boolean;
  isReadingActive: boolean;
  isUnfiledActive: boolean;
  onSelectArchive: () => void;
  onSelectReading: () => void;
  onSelectUnfiled: () => void;
  onCreateFolder: () => void;
  onOpenUsers?: () => void;
  onOpenProfile?: () => void;
  onUpload: () => void;
  onSignOut: () => void;
  isAdmin?: boolean;
}

export function MobileTopNav({
  totalBooksCount,
  userEmail,
  isArchiveActive,
  isReadingActive,
  isUnfiledActive,
  onSelectArchive,
  onSelectReading,
  onSelectUnfiled,
  onCreateFolder,
  onOpenUsers,
  onOpenProfile,
  onUpload,
  onSignOut,
  isAdmin = false,
}: MobileTopNavProps) {
  const [themeOpen, setThemeOpen] = useState(false);
  const themePopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!themeOpen) return;

    const handleOutside = (e: PointerEvent) => {
      if (
        themePopoverRef.current &&
        !themePopoverRef.current.contains(e.target as Node)
      ) {
        setThemeOpen(false);
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setThemeOpen(false);
    };

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [themeOpen]);

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md lg:hidden"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-app) 92%, transparent)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {/* Top Row: Brand Masthead + Compact Theme Popover + Sign Out */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={onSelectArchive}
          className="boi-pori-logo flex min-w-0 items-center gap-2.5 text-left"
        >
          <Logo size={36} className="shrink-0 drop-shadow-sm" />
          <div className="min-w-0">
            <span className="flex items-center gap-1.5 font-serif text-lg font-semibold leading-none tracking-tight">
              <span className="truncate">Boi Pori</span>
              {isAdmin && <AdminBadge className="shrink-0" />}
            </span>
            <span
              className="mt-1 block truncate font-sans text-xs "
              style={{ color: "var(--text-secondary)" }}
            >
              {totalBooksCount} {totalBooksCount === 1 ? "book" : "books"}
            </span>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          {/* Full inline ThemeSwitcher on tablets (sm..lg) */}
          <div className="hidden sm:block">
            <ThemeSwitcher />
          </div>

          {/* Compact Theme Popover on phones (< sm) */}
          <div ref={themePopoverRef} className="relative sm:hidden">
            <button
              type="button"
              onClick={() => setThemeOpen((prev) => !prev)}
              aria-label="Switch reading theme"
              aria-expanded={themeOpen}
              className="flex h-9 items-center gap-1.5 rounded-sm border px-2.5 font-sans text-sm font-semibold transition-colors"
              style={{
                backgroundColor: themeOpen
                  ? "var(--bg-elevated)"
                  : "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              <Palette
                className="h-3.5 w-3.5"
                style={{ color: "var(--accent)" }}
              />
              <span>Theme</span>
            </button>

            {themeOpen && (
              <div
                className="absolute right-0 top-11 z-40 rounded-sm border p-2 shadow-2xl"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <p
                  className="mb-1.5 px-1 font-sans text-xs font-semibold "
                  style={{ color: "var(--text-secondary)" }}
                >
                  Appearance
                </p>
                <ThemeSwitcher />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onSignOut}
            title={`Sign out (${userEmail})`}
            aria-label="Sign out"
            className="flex h-9 items-center gap-1.5 rounded-sm border px-2.5 font-sans text-xs transition-opacity hover:opacity-80"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Second Row: Touch-Friendly Horizontal Section Tabs */}
      <nav
        aria-label="Mobile archive sections"
        className="border-t"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={onSelectArchive}
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 font-sans text-sm font-semibold transition-colors"
            style={{
              color: isArchiveActive
                ? "var(--accent)"
                : "var(--text-secondary)",
            }}
          >
            <LibraryIcon className="h-4 w-4 shrink-0" />
            Library
            {isArchiveActive && (
              <span
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={onSelectReading}
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 font-sans text-sm font-semibold transition-colors"
            style={{
              color: isReadingActive
                ? "var(--accent)"
                : "var(--text-secondary)",
            }}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            Reading
            {isReadingActive && (
              <span
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={onSelectUnfiled}
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 font-sans text-sm font-semibold transition-colors"
            style={{
              color: isUnfiledActive
                ? "var(--accent)"
                : "var(--text-secondary)",
            }}
          >
            <Inbox className="h-4 w-4 shrink-0" />
            Unfiled
            {isUnfiledActive && (
              <span
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 font-sans text-sm font-semibold transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            <UserRound className="h-4 w-4 shrink-0" />
            Profile
          </button>

          {isAdmin && (<>
          <span
            className="mx-1 h-3.5 w-px shrink-0"
            style={{ backgroundColor: "var(--border-subtle)" }}
          />

          <button
            type="button"
            onClick={onOpenUsers}
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 font-sans text-sm font-semibold transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            <Users className="h-4 w-4 shrink-0" />
            Users
          </button>

          <button
            type="button"
            onClick={onCreateFolder}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 py-2.5 font-sans text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ color: "var(--text-primary)" }}
          >
            <FolderPlus className="h-4 w-4 shrink-0" />
            Folder
          </button>

          <button
            type="button"
            onClick={onUpload}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 py-2.5 font-sans text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ color: "var(--accent)" }}
          >
            <Upload className="h-4 w-4 shrink-0" />
            Upload
          </button>
          </>)}
        </div>
      </nav>
    </header>
  );
}