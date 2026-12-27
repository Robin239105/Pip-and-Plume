import type { Metadata } from "next";
import { Today } from "@/components/staff/Today";

export const metadata: Metadata = { title: "Front desk" };

// The layout holds the page back until it knows you're staff.
export const instant = false;

export default function Page() {
  return <Today />;
}
