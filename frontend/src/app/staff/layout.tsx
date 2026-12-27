import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false } };

/** The team's side of the site. `staff` swaps out the public header and footer. */
export default function Layout({ children }: LayoutProps<"/staff">) {
  return <div className="staff">{children}</div>;
}
