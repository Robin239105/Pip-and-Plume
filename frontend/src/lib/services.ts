import { cacheLife } from "next/cache";
import menu from "./menu.json";
import type { PublicReview, Service } from "./api";

const get = async <T>(path: string): Promise<T> => {
  const res = await fetch(`${process.env.API_URL ?? "http://127.0.0.1:8000"}/api/${path}`);
  if (!res.ok) throw new Error(`/api/${path} failed: ${res.status}`);
  return res.json();
};

/** The service menu, straight from Django and cached between edits. */
export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("minutes");
  try {
    return await get("services");
  } catch (error) {
    // While the site is being built the API may not be up yet, so start from the standard menu.
    // The live menu takes over within minutes of the first visit.
    if (process.env.NEXT_PHASE === "phase-production-build") return menu as Service[];
    throw error;
  }
}

/** Approved customer reviews, newest first. */
export async function getReviews(): Promise<PublicReview[]> {
  "use cache";
  cacheLife("minutes");
  try {
    return await get("reviews");
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build") return [];
    throw error;
  }
}
