import type { Metadata } from "next";
import { Prices } from "@/components/staff/Prices";

export const metadata: Metadata = { title: "Prices" };

// The layout holds the page back until it knows you're staff.
export const instant = false;

export default function Page() {
  return <Prices />;
}
