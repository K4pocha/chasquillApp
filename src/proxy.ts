import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PROFESSIONAL = /^\/dashboard\/profesional/;
const PROTECTED_CLIENT = /^\/dashboard\/cliente/;
const PROTECTED_ADMIN = /^\/dashboard\/admin/;
const AUTH_PAGES = /^\/auth\/(login|registro)/;

export default auth(async function middleware(req: NextRequest & { auth: { user?: { role?: string } } | null }) {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const role = session?.user?.role;

  // Redirect authenticated users away from auth pages
  if (AUTH_PAGES.test(pathname) && session) {
    const dest =
      role === "PROFESSIONAL"
        ? "/dashboard/profesional"
        : role === "ADMIN"
        ? "/dashboard/admin"
        : "/dashboard/cliente";
    return NextResponse.redirect(new URL(dest, req.url));
  }

  // Guard professional dashboard
  if (PROTECTED_PROFESSIONAL.test(pathname)) {
    if (!session) {
      return NextResponse.redirect(new URL(`/auth/login?callbackUrl=${pathname}`, req.url));
    }
    if (role !== "PROFESSIONAL" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard/cliente", req.url));
    }
  }

  // Guard client dashboard
  if (PROTECTED_CLIENT.test(pathname)) {
    if (!session) {
      return NextResponse.redirect(new URL(`/auth/login?callbackUrl=${pathname}`, req.url));
    }
    if (role !== "CLIENT" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard/profesional", req.url));
    }
  }

  // Guard admin
  if (PROTECTED_ADMIN.test(pathname)) {
    if (!session || role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/auth/:path*",
  ],
};
