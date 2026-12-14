import { NextRequest, NextResponse } from "next/server";
import { SECURITY_HEADERS, isProtectedApi, isProtectedPage, verifySessionToken } from "@/lib/session-gate";

// F-1: server-side auth gate. Anonymous requests to /dashboard/* are
// redirected to /login before any HTML is served; internal APIs get 401.
// F-5: security headers are applied to every response, including redirects.
function withHeaders(res: NextResponse): NextResponse {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.headers.set(k, v);
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const page = isProtectedPage(pathname);
  const api = isProtectedApi(pathname, req.method);
  if (page || api) {
    const secret = process.env.AUTH_SECRET
      || (process.env.NODE_ENV === "production" ? undefined : "dev-only-change-me");
    const authed = await verifySessionToken(req.cookies.get("session")?.value, secret);
    if (!authed) {
      if (api) return withHeaders(NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 }));
      const login = new URL("/login", req.url);
      login.searchParams.set("next", pathname);
      return withHeaders(NextResponse.redirect(login, 307));
    }
  }
  return withHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
