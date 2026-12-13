"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

type Props = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  style?: React.CSSProperties;
};

// Password box with a lock icon and an eye button to show / hide what was typed
export default function PasswordInput({ label, placeholder, value, onChange, autoComplete, style }: Props) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative block">
      <label className="sr-only">{label}</label>
      <Lock
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
        style={{ color: "var(--text-secondary)" }}
      />
      <input
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border py-3 pl-10 pr-11 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]"
        style={style}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg transition hover:opacity-80"
        style={{ color: "var(--text-secondary)" }}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}
