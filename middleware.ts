import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const role = req.cookies.get("astra_role")?.value;

  // Enforce role isolation at the edge when astra_role cookie is present
  if (pathname.startsWith("/admin")) {
    if (role && role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  if (pathname.startsWith("/enterprise")) {
    if (role && role !== "enterprise" && role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/enterprise/:path*"],
};
