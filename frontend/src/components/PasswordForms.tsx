"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, errorOf, type ApiError } from "@/lib/api";
import { PasswordField } from "./PasswordField";
import { Doorway } from "./RequireUser";
import { Field, Problem } from "./ui";

function useSubmit(path: string, extra: Record<string, unknown> = {}) {
  const [error, setError] = useState<ApiError>();
  const [result, setResult] = useState<{ sign_in: string }>();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("busy");
    setError(undefined);
    try {
      setResult(await api(path, "POST", { ...extra, ...Object.fromEntries(new FormData(e.currentTarget)) }));
      setState("done");
    } catch (err) {
      setError(errorOf(err));
      setState("idle");
    }
  };
  return { error, state, submit, result };
}

const Frame = ({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) => (
  <Doorway pet="rabbit" word="HMMM" title={title} intro={intro}>{children}</Doorway>
);

export function ForgotForm() {
  const { error, state, submit } = useSubmit("auth/forgot");
  if (state === "done") return <Frame title="Check your email"><p role="status" className="mb-6 text-lg">If that address has an account, a reset link is on its way.</p><Link href="/login" className="btn-main">Back to sign in</Link></Frame>;
  return (
    <Frame title="Forgot your password?" intro="It happens. We’ll email you a link to choose a new one.">
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Problem error={error} />
        <button className="btn-main" disabled={state === "busy"}>Send reset link</button>
        <Link href="/login" className="link justify-self-center py-1">Back to sign in</Link>
      </form>
    </Frame>
  );
}

export function ResetForm() {
  const query = useSearchParams();
  const { error, state, submit, result } = useSubmit("auth/reset", { uid: query.get("uid"), token: query.get("token") });
  if (state === "done") return <Frame title="Password changed"><Link href={result?.sign_in ?? "/login"} className="btn-main">Sign in</Link></Frame>;
  return (
    <Frame title="Choose a new password">
      <form onSubmit={submit} className="grid gap-4">
        <PasswordField label="New password" minLength={8} autoComplete="new-password" hint="At least 8 characters." error={error?.fields.password} />
        <Problem error={error} shown={["password"]} />
        <button className="btn-main" disabled={state === "busy"}>Save password</button>
        {error && !error.fields.password && <Link href="/forgot" className="link">Get a new link</Link>}
      </form>
    </Frame>
  );
}
