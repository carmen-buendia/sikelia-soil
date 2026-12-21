// apps/web/proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_NAME, verifySession } from "@/lib/auth/session";

export default async function proxy(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySession(token) : null;
  const { pathname } = request.nextUrl;

  // Pasar el pathname a los server components vía header
  const withPathname = (res: NextResponse) => {
    res.headers.set("x-pathname", pathname);
    return res;
  };

  if (pathname === "/") {
    if (session) {
      return withPathname(
        NextResponse.redirect(new URL("/dashboard", request.url)),
      );
    }
    return withPathname(NextResponse.next());
  }

  if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
    if (session) {
      return withPathname(
        NextResponse.redirect(new URL("/dashboard", request.url)),
      );
    }
    return withPathname(NextResponse.next());
  }

  if (!session) {
    return withPathname(NextResponse.redirect(new URL("/login", request.url)));
  }

  return withPathname(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|login|register|about|manifesto|.*\\.(?:svg|png|jpg|jpeg|gif|webp|wasm)$).*)",
  ],
};
