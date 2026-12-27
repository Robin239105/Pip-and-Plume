import { StaffShell } from "@/components/staff/Shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <StaffShell>{children}</StaffShell>;
}
