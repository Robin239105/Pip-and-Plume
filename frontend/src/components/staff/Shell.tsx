"use client";

import { CalendarHeart, Home, LogOut, Mail, PawPrint, Star, Tag } from "lucide-react";
import Link from "next/link";
import { notFound, usePathname, useRouter } from "next/navigation";
import { createContext, use, useEffect } from "react";
import { useApi } from "@/lib/api";
import { worlds } from "@/lib/worlds";
import { Peek } from "../Cutout";
import { Doodle, Doodles, Fluff } from "../Doodles";
import { Logo } from "../Logo";
import { useSession } from "../Session";
import { Loading } from "../ui";

const tabs = [
  { href: "/staff", label: "Today", icon: CalendarHeart },
  { href: "/staff/pets", label: "Pets", icon: PawPrint },
  { href: "/staff/reviews", label: "Reviews", icon: Star, counts: "reviews" },
  { href: "/staff/messages", label: "Messages", icon: Mail, counts: "messages" },
  { href: "/staff/prices", label: "Prices", icon: Tag },
] as const;

const Recount = createContext(() => {});
/** Call after dealing with a review or message, so the numbers on the tabs follow. */
export const useRecount = () => use(Recount);

function Desk({ name, children }: { name: string; children: React.ReactNode }) {
  const path = usePathname();
  const { signOut } = useSession();
  const { data: waiting, reload } = useApi<{ reviews: number; messages: number }>("staff/waiting", 30000);
  return (
    <>
      <div className="relative isolate overflow-clip" style={{ background: worlds.bird.color }}>
        <Doodles pet="bird" />
        <Peek who="puss" className="right-[6%] w-64 max-lg:hidden" />
        <div className="relative mx-auto max-w-[100rem] px-4 pt-4 pb-14 sm:px-8 lg:pb-20">
          <div className="mb-6 flex items-center gap-3">
            <Link href="/staff" aria-label="Front desk" className="rounded-full bg-milk py-1.5 pr-5 pl-3"><Logo /></Link>
            <Link href="/" className="btn-soft ml-auto px-4"><Home className="size-5" aria-hidden /><span className="max-sm:sr-only">See the site</span></Link>
            <button type="button" className="btn-soft px-4" onClick={() => signOut().catch(() => {})}><LogOut className="size-5" aria-hidden /><span className="max-sm:sr-only">Sign out</span></button>
          </div>
          <p className="font-display text-4xl font-extrabold sm:text-5xl">Hello, {name || "team"}!</p>
          <nav aria-label="Staff" className="mt-6 grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
            {tabs.map(({ href, label, icon: Icon, ...tab }) => {
              const here = path === href;
              const count = "counts" in tab ? waiting?.[tab.counts] : 0;
              return (
                <Link key={href} href={href} aria-current={here ? "page" : undefined}
                  className={`relative flex min-h-12 items-center gap-2 font-bold max-sm:flex-col max-sm:gap-1 max-sm:rounded-2xl max-sm:py-2.5 max-sm:text-xs sm:rounded-full sm:px-5 transition-transform hover:-translate-y-0.5 ${here ? "bg-ink text-milk" : "bg-milk"}`}>
                  <Icon className="size-5" aria-hidden />{label}
                  {!!count && <span className="grid min-w-6 place-items-center rounded-full bg-apricot px-1.5 text-sm text-ink max-sm:absolute max-sm:-top-2 max-sm:-right-1">{count}<span className="sr-only"> waiting</span></span>}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
      <Fluff color="var(--color-milk)" />
      <div className="mx-auto max-w-[100rem] px-4 pt-6 pb-20 sm:px-8 sm:pt-8"><Recount value={reload}>{children}</Recount></div>
    </>
  );
}

/** Everything the team uses. `proxy.ts` turns others away first, and the API checks every request. */
export function StaffShell({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (user === null) router.replace("/staff/login");
  }, [user, router]);
  if (!user) return <div className="pt-20"><Loading /></div>;
  if (!user.is_staff) notFound();
  return <Desk name={user.first_name}>{children}</Desk>;
}

export const Heading = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <div className="mb-6 max-w-2xl"><h1 className="text-4xl sm:text-5xl">{title}</h1>{children && <p className="mt-2 text-lg">{children}</p>}</div>
);

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <div className="grid justify-items-center gap-3 rounded-[2.5rem] bg-sky-soft px-6 py-14 text-center text-lg font-medium">
    <Doodle shape="paw" className="idle-dog w-14 text-pink" />{children}
  </div>
);
