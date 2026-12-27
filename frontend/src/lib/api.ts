"use client";

import { useCallback, useEffect, useState } from "react";
import type { Species } from "./pets";

export type User = {
  id: number;
  email: string;
  first_name: string;
  phone: string;
  is_staff: boolean;
  reward_progress: number;
  unread: number;
};

export type Pet = {
  id: number;
  name: string;
  species: Species;
  breed: string;
  birth_date: string | null;
  weight_lb: string | null;
  color: string;
  allergies: string;
  medications: string;
  care_notes: string;
  vaccines_expire_on: string | null;
  vet_name: string;
  vet_phone: string;
  emergency_name: string;
  emergency_phone: string;
};

export type Service = {
  slug: string;
  name: string;
  kind: "groom" | "daycare";
  species: Species[];
  tagline: string;
  description: string;
  includes: string[];
  price: string;
  duration_min: number;
  rebook_weeks: number | null;
  needs_vaccines_for: Species[];
};

export type Status = "confirmed" | "checked_in" | "in_care" | "ready" | "picked_up" | "cancelled" | "no_show";

export type Booking = {
  id: number;
  pet: Pet;
  service: Service;
  start: string;
  end: string;
  status: Status;
  price: string;
  is_reward: boolean;
  notes: string;
  attendance_confirmed_at: string | null;
  can_reschedule: boolean;
  review: { rating: number; text: string } | null;
  updates: { id: number; status: Status; message: string; created_at: string }[];
};

export type Owner = { first_name: string; phone: string; email: string };
export type StaffBooking = Booking & { owner: Owner; has_started: boolean };
export type StaffPet = Pet & { owner: Owner; visits: number; last_visit: string | null };
export type StaffReview = PublicReview & { approved: boolean; created_at: string };
export type StaffMessage = { id: number; name: string; email: string; message: string; answered: boolean; created_at: string };
export type StaffService = Pick<Service, "name" | "kind" | "species" | "duration_min" | "price"> & { id: number; daily_capacity: number; active: boolean };
export type PublicReview = { id: number; rating: number; text: string; owner: string; pet: string; species: Species; service: string };
export type Slot = { start: string; end: string; left: number };
export type Notice = { id: number; title: string; body: string; url: string; read_at: string | null; created_at: string };

/** A failed request, with one readable message and any per-field messages from Django. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

const cookie = (name: string) =>
  document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? "";

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(method !== "GET" && { "X-CSRFToken": cookie("csrftoken") }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("We can't reach the shop right now. Check your connection and try again.", 0);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (res.ok) return data;
  if (res.status === 429) throw new ApiError("Too many tries. Wait a minute, then try again.", 429);
  if (res.status >= 500 || !data) throw new ApiError("Something went wrong on our side. Please try again.", res.status);

  if (Array.isArray(data)) throw new ApiError(data.join(" "), res.status);
  if (data.detail) throw new ApiError(String(data.detail), res.status);
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, [v].flat().join(" ")]));
  throw new ApiError(Object.values(fields).join(" "), res.status, fields);
}

export const errorOf = (e: unknown) =>
  e instanceof ApiError ? e : new ApiError("Something went wrong. Please try again.", 0);

/** Load a path (skipped when null), optionally refreshing while the tab is visible. */
export function useApi<T>(path: string | null, pollMs?: number) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: ApiError }>({ path: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let live = true;
    const load = () =>
      api<T>(path).then(
        (data) => live && setState({ path, data }),
        // Keep showing what we have if a background refresh fails.
        (e) => live && setState((s) => (s.path === path && s.data ? s : { path, error: errorOf(e) })),
      );
    load();
    const timer = pollMs && setInterval(() => document.visibilityState === "visible" && load(), pollMs);
    return () => {
      live = false;
      if (timer) clearInterval(timer);
    };
  }, [path, pollMs, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = state.path === path ? state : undefined;
  return { data: current?.data, error: current?.error, reload };
}
