import type { Metadata } from "next";
import { Pets } from "@/components/staff/Pets";

export const metadata: Metadata = { title: "Pets and owners" };

// The layout holds the page back until it knows you're staff.
export const instant = false;

export default function Page() {
  return <Pets />;
}
