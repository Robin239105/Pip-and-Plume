import type { Metadata } from "next";
import { Reviews } from "@/components/staff/Reviews";

export const metadata: Metadata = { title: "Reviews" };

// The layout holds the page back until it knows you're staff.
export const instant = false;

export default function Page() {
  return <Reviews />;
}
