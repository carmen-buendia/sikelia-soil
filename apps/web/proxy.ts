// apps/web/proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  DEFAULT_LOCALE,
  isLocaleKey,
  type LocaleKey,
} from "@sikelia-soil/core";
import { COOKIE_NAME, verifySession } from "@/lib/auth/session";

const LOCALE_COOKIE = "NEXT_LOCALE";
const PUBLIC_PATHS = new Set(["/", "/about", "/manifesto", "/login", "/register"]);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, segment, ...remainingSegments] = pathname.split("/");
  const savedLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const savedLocaleKey =
    savedLocale && isLocaleKey(savedLocale) ? savedLocale : DEFAULT_LOCALE;
  const locale: LocaleKey = isLocaleKey(segment) ? segment : savedLocaleKey;

  if (!isLocaleKey(segment)) {
    const target = request.nextUrl.clone();
    target.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    const response = NextResponse.redirect(target);
    response.cookies.set(LOCALE_COOKIE, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  const remainingPath = remainingSegments.filter(Boolean).join("/");
  const basePath = remainingPath ? `/${remainingPath}` : "/";
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySession(token) : null;

  if (basePath === "/" && session) {
    return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
  }

  if (
    (basePath === "/login" || basePath === "/register") &&
    session
  ) {
    return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
  }

  if (!PUBLIC_PATHS.has(basePath) && !session) {
    return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", locale);
  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|wasm)$).*)",
  ],
};
