"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorOf, type ApiError, type User } from "@/lib/api";
import { PasswordField } from "../PasswordField";
import { Doorway } from "../RequireUser";
import { useSession } from "../Session";
import { Field, Problem } from "../ui";

/** The team's own way in. Customer accounts don't work here, and staff accounts don't work on the customer page. */
export function StaffSignIn() {
  const { setUser } = useSession();
  const router = useRouter();
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      setUser(await api<User>("auth/staff-login", "POST", Object.fromEntries(new FormData(e.currentTarget))));
      router.replace("/staff");
    } catch (err) {
      setError(errorOf(err));
      setBusy(false);
    }
  };

  return (
    <div className="pt-20">
      <Doorway pet="bird" word="TEAM!" title="Team sign in" intro="For the people who look after the pets.">
        <form onSubmit={submit} className="grid gap-4">
          <Field label="Work email" name="email" type="email" autoComplete="username" required />
          <PasswordField label="Password" autoComplete="current-password" />
          <Problem error={error} />
          <button className="btn-main text-lg" disabled={busy}>{busy ? "One moment…" : "Open the front desk"}</button>
          <Link href="/forgot" className="link justify-self-center py-1">Forgot your password?</Link>
        </form>
      </Doorway>
    </div>
  );
}
