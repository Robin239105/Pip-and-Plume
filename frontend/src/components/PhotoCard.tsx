import Link from "next/link";
import type { PhotoName } from "@/lib/photos";
import { Doodle, type Doodle as Shape } from "./Doodles";
import { Photo } from "./Photo";

/** A photo in a candy-colored card, like a page from a sticker album. The whole card is a link. */
export function PhotoCard({ href, title, photo, sizes, color, doodle = "paw", level: Title = "h3", className = "", children }: {
  href: string; title: string; photo: PhotoName; sizes: string; color: string; doodle?: Shape; level?: "h2" | "h3"; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={`group relative flex flex-col rounded-[2.75rem] p-3 transition-transform duration-500 ease-[cubic-bezier(0.3,1.8,0.5,1)] hover:-translate-y-1.5 hover:-rotate-1 ${className}`} style={{ background: color }}>
      <div className="relative min-h-52 flex-1 overflow-hidden rounded-[2.1rem]">
        <Photo name={photo} alt="" sizes={sizes} className="transition-transform duration-700 ease-out group-hover:scale-106" />
      </div>
      <span aria-hidden="true" className="absolute top-0 right-6 grid size-16 -translate-y-1/4 rotate-12 place-items-center rounded-full bg-milk shadow-[0_0.6rem_1.2rem_-0.6rem_#17383b80] transition-transform duration-500 ease-[cubic-bezier(0.3,1.8,0.5,1)] group-hover:-rotate-12 group-hover:scale-115">
        <Doodle shape={doodle} className="w-9 text-apricot" />
      </span>
      <div className="px-4 pt-5 pb-4 sm:px-5">
        <Title className="text-3xl sm:text-4xl">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-[2.75rem] group-hover:underline group-hover:decoration-4 group-hover:underline-offset-4">{title}</Link>
        </Title>
        {children}
      </div>
    </div>
  );
}
