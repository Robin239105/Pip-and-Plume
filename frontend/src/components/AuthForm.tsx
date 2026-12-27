"use client";

import Link from "next/link";
import { useState } from "react";
import { api, errorOf, type ApiError, type User } from "@/lib/api";
import { PasswordField } from "./PasswordField";
import { useSession } from "./Session";
import { Field, Problem } from "./ui";

export type AuthMode = "login" | "register";
const modes: [AuthMode, string][] = [["login", "Sign in"], ["register", "I\u2019m new here"]];

export function AuthForm({ start = "register", onMode }: { start?: AuthMode; onMode?: (mode: AuthMode) => void }) {
  const { setUser } = useSession();
  const [mode, setMode] = useState(start);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const joining = mode === "register";

  const change = (next: AuthMode) => {
    setMode(next);
    onMode?.(next);
    setError(undefined);
  };

  const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      setUser(await api<User>(`auth/${mode}`, "POST", Object.fromEntries(new FormData(e.currentTarget))));
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(errorOf(err));
      setBusy(false);
    }
  };

  return (
    <div>
      <div role="group" aria-label="Sign in or join" className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-sky-soft p-1.5">
        {modes.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => change(id)}
            className={`min-h-11 rounded-full px-3 font-bold transition-colors ${mode === id ? "bg-white shadow-[0_3px_10px_-4px_#17383b66]" : "hover:bg-white/60"}`}>
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="grid gap-4">
        {joining && <Field label="Your first name" name="first_name" autoComplete="given-name" required maxLength={80} error={error?.fields.first_name} />}
        <Field label="Email" name="email" type="email" autoComplete="email" required error={error?.fields.email} hint={joining ? "Reminders and pickup updates go here." : undefined} />
        {joining && <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" maxLength={30} hint="So we can ring you about your pet." error={error?.fields.phone} />}
        <PasswordField key={mode} label="Password" autoComplete={joining ? "new-password" : "current-password"}
          minLength={joining ? 8 : undefined} hint={joining ? "At least 8 characters." : undefined} error={error?.fields.password} />
        <Problem error={error} shown={["first_name", "email", "phone", "password"]} />
        <button className="btn-main text-lg" disabled={busy}>{busy ? "One moment\u2026" : joining ? "Create my account" : "Sign in"}</button>
        {!joining && <Link href="/forgot" className="link justify-self-center py-1">Forgot your password?</Link>}
      </form>
    </div>
  );
}
