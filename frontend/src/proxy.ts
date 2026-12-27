import { NextResponse, type NextRequest } from "next/server";

/** Only the team finds anything under /staff. Signed-in customers get the ordinary "not found" page. */
export async function proxy(request: NextRequest) {
  const { pathname, protocol } = request.nextUrl;
  // On Vercel the API answers on the site's own address; its private one can't be reached from here.
  const api = process.env.VERCEL ? `${protocol}//${request.headers.get("host")}` : (process.env.API_URL ?? "http://127.0.0.1:8000");
  const res = await fetch(`${api}/api/me`, { headers: { cookie: request.headers.get("cookie") ?? "" }, cache: "no-store" }).catch(() => null);
  // If the API can't answer, let the page load: it checks again itself, and so does every API request.
  if (!res?.ok) return NextResponse.next();
  const user: { is_staff: boolean } | null = JSON.parse((await res.text()) || "null");
  const signingIn = pathname === "/staff/login";
  if (user && !user.is_staff) return NextResponse.rewrite(new URL("/not-found", request.url));
  if (!user && !signingIn) return NextResponse.redirect(new URL("/staff/login", request.url));
  if (user && signingIn) return NextResponse.redirect(new URL("/staff", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/staff", "/staff/:path*"] };
