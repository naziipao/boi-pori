"use client";

import { usePathname } from "next/navigation";

// Small credit line shown at the bottom of every screen except while a PDF is open
export default function SiteFooter() {
  const pathname = usePathname();

  // The reader (/read/...) needs the whole screen, so no footer there
  if (pathname?.startsWith("/read")) return null;

  return (
    <footer
      className="px-4 pt-4 text-center font-sans text-xs leading-relaxed"
      style={{
        color: "var(--text-secondary)",
        paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
      }}
    >
      Created by Nazif Ahmed Khan. Please report any issue at{" "}
      <a
        href="mailto:boipori.mail@gmail.com"
        className="font-semibold underline underline-offset-2"
        style={{ color: "var(--accent)" }}
      >
        boipori.mail@gmail.com
      </a>
    </footer>
  );
}
