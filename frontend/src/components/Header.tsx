"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, type Notice } from "@/lib/api";
import { dayMonth, clock } from "@/lib/format";
import { Logo } from "./Logo";
import { useSession } from "./Session";

const links = [
  ["/services", "Services"],
  ["/how-it-works", "How it works"],
  ["/guides", "Care guides"],
  ["/about", "About"],
] as const;

function Notices() {
  const { user, refresh } = useSession();
  const [list, setList] = useState<Notice[]>();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const show = async () => {
    setOpen(!open);
    if (open) return;
    try {
      setList(await api<Notice[]>("notifications"));
      await api("notifications", "POST");
      refresh();
    } catch {
      setList((l) => l ?? []);
    }
  };

  const unread = user?.unread ?? 0;
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={show}
        aria-expanded={open}
        aria-label={unread ? `Updates, ${unread} new` : "Updates"}
        className="relative grid size-12 place-items-center rounded-full hover:bg-sky-soft"
      >
        <Bell className="size-6" aria-hidden />
        {unread > 0 && (
          <span className="absolute top-1 right-0.5 grid min-w-5 place-items-center rounded-full bg-teal px-1 text-xs font-bold text-milk">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="pop-in absolute -right-28 z-50 mt-3 max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] overflow-auto rounded-3xl border-2 border-ink bg-milk p-3 sm:right-0">
          <h2 className="px-2 py-1 text-lg">Updates</h2>
          {!list && <p className="p-2">Loading…</p>}
          {list?.length === 0 && <p className="p-2">Nothing yet. Visit updates and reminders will land here.</p>}
          {list?.map((n) => (
            <Link key={n.id} href={n.url || "/account"} onClick={() => setOpen(false)} className="block rounded-2xl p-3 hover:bg-sky-soft">
              <span className="flex items-baseline gap-2 font-bold">
                {!n.read_at && <span className="size-2.5 shrink-0 rounded-full bg-teal"><span className="sr-only">New</span></span>}
                {n.title}
              </span>
              <span className="block">{n.body}</span>
              <span className="text-sm text-ink/75">{dayMonth(n.created_at)}, {clock(n.created_at)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { user } = useSession();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const mine = user?.is_staff ? "/staff" : user ? "/account" : "/login";
  const item = (href: string) =>
    `rounded-full px-3.5 py-2.5 font-semibold whitespace-nowrap hover:bg-sky-soft ${path.startsWith(href) ? "bg-sky" : ""}`;
  const nav = (
    <>
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={item(href)} onClick={() => setMenu(false)}>
          {label}
        </Link>
      ))}
      <Link href={mine} className={item(mine)} onClick={() => setMenu(false)}>
        {user?.is_staff ? "Front desk" : user ? "My pets" : "Sign in"}
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 h-20 px-3 pt-3 sm:px-5">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 rounded-full bg-milk pr-2 pl-4 shadow-[0_6px_24px_-12px_#17383b66]">
        <Link href="/" className="rounded-full" aria-label="Pip & Plume home"><Logo /></Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-0.5 lg:flex">{nav}</nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-1">
          {user && !user.is_staff && <Notices />}
          <Link href="/book" className="btn-main max-sm:hidden">Book a visit</Link>
          <button type="button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu"
            className="grid size-12 place-items-center rounded-full hover:bg-sky-soft lg:hidden">
            {menu ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      {menu && (
        <nav aria-label="Main" className="pop-in mt-2 flex flex-col rounded-3xl border-2 border-ink bg-milk p-3 text-lg lg:hidden">
          {nav}
          <Link href="/book" className="btn-main mt-2" onClick={() => setMenu(false)}>Book a visit</Link>
        </nav>
      )}
    </header>
  );
}
