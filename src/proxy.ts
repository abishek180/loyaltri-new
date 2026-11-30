import { NextResponse, type NextRequest } from "next/server";
import { GEO_COOKIE, REGION_COOKIE, isRegion, regionForCountry } from "@/lib/regions";

const YEAR = 60 * 60 * 24 * 365;

export function proxy(request: NextRequest) {
  const country =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    request.headers.get("cloudfront-viewer-country");

  const { pathname } = request.nextUrl;

  // Root: send the visitor to their saved region, else the detected one.
  if (pathname === "/") {
    const saved = request.cookies.get(REGION_COOKIE)?.value;
    const target = isRegion(saved) ? saved : regionForCountry(country);
    const res = NextResponse.redirect(new URL(`/${target}`, request.url));
    if (country) res.cookies.set(GEO_COOKIE, country.toUpperCase(), { maxAge: YEAR, path: "/" });
    return res;
  }

  // Elsewhere: only record the detected country so the page can suggest a region.
  const res = NextResponse.next();
  if (country && !request.cookies.get(GEO_COOKIE)) {
    res.cookies.set(GEO_COOKIE, country.toUpperCase(), { maxAge: YEAR, path: "/" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
