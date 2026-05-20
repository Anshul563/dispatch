import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get("host") || "";

  // 1. Define main domains to prevent infinite loops
  const mainDomains = ["localhost:3000", "dispatch.com", "www.dispatch.com"];
  const isMainDomain = mainDomains.includes(hostname.toLowerCase());

  // 2. Extract subdomain or custom domain slug
  let subdomain = "";
  if (!isMainDomain) {
    if (hostname.endsWith(".localhost:3000")) {
      subdomain = hostname.replace(".localhost:3000", "");
    } else if (hostname.endsWith(".dispatch.com")) {
      subdomain = hostname.replace(".dispatch.com", "");
    } else {
      // Treat custom domain as the custom slug
      subdomain = hostname;
    }
  }

  // 3. Rewrite non-static, non-api routes for subdomains
  const isApi = pathname.startsWith("/api");
  const isNextStatic = pathname.startsWith("/_next") || pathname.includes(".");
  const excludedPaths = ["/login", "/register", "/dashboard", "/two-factor", "/super-admin", "/api"];
  const isExcluded = excludedPaths.some(p => pathname.startsWith(p));

  if (subdomain && !isApi && !isNextStatic && !isExcluded) {
    // Rewrite path to client portal dynamic route
    return NextResponse.rewrite(new URL(`/${subdomain}${pathname}`, request.url));
  }

  // 4. Fetch the raw session data using Better-Auth's secure internal utilities
  const sessionCookie = getSessionCookie(request);

  // Define route classifications
  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register");
  const isDashboardRoute = pathname.startsWith("/dashboard");

  // 5. If trying to access protected dashboard without a session -> Redirect to login
  if (isDashboardRoute && !sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 6. If authenticated and trying to access login/register -> Skip to dashboard
  if (isAuthPage && sessionCookie) {
    try {
      const res = await fetch(`${request.nextUrl.origin}/api/auth/get-session`, {
        headers: {
          cookie: request.headers.get("cookie") || "",
        },
      });
      const data = await res.json();

      if (data?.session?.activeOrganizationId) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
    } catch (error) {
      console.error("Middleware Auth Page Verification Failure:", error);
    }
  }

  // Fetch session details from Better-Auth server engine for granular role routing
  if (isDashboardRoute && sessionCookie) {
    try {
      // Internal validation check against the Better-Auth API
      const res = await fetch(`${request.nextUrl.origin}/api/auth/get-session`, {
        headers: {
          cookie: request.headers.get("cookie") || "",
        },
      });
      const data = await res.json();
      const userRole = data?.member?.role; // 'admin' | 'member' | 'client'

      // Edge-case Protection: If a Client tries to access internal staff paths -> boot them
      if (userRole === "client" && pathname.startsWith("/dashboard/staff-only")) {
        return NextResponse.redirect(new URL("/dashboard/client-portal", request.url));
      }
    } catch (error) {
      console.error("Middleware Auth Verification Failure:", error);
    }
  }

  return NextResponse.next();
}

// Ensure middleware runs only on application and auth routes, skipping static assets
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|$).*)",
    "/",
  ],
};
