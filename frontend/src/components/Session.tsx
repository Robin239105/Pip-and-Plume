"use client";

import { createContext, use, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { api, type User } from "@/lib/api";

type Session = {
  /** undefined while loading, null when signed out */
  user: User | null | undefined;
  setUser: (user: User | null) => void;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const Context = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>();

  const session = useMemo(
    () => ({ user, setUser, refresh: () => api<User | null>("me").then(setUser, () => setUser((u) => u ?? null)),
      signOut: () => api("auth/logout", "POST").then(() => setUser(null)) }),
    [user],
  );

  const signedIn = !!user;
  useEffect(() => {
    const load = () => api<User | null>("me").then(setUser, () => setUser((u) => u ?? null));
    if (!signedIn) {
      load();
      return;
    }
    // Keeps the bell current, so "ready for pickup" shows up on any page.
    const timer = setInterval(() => document.visibilityState === "visible" && load(), 15000);
    return () => clearInterval(timer);
  }, [signedIn]);

  return <Context value={session}>{children}</Context>;
}

const never = () => () => {};

export function useSession(): Session {
  const session = use(Context);
  if (!session) throw new Error("useSession needs SessionProvider");
  // Parts of the page hydrate at different times. Each one starts from the signed-out HTML
  // the server sent, even if the user has already loaded elsewhere.
  const hydrated = useSyncExternalStore(never, () => true, () => false);
  return hydrated ? session : { ...session, user: undefined };
}
