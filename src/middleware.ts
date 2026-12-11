import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me");

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const need = pathname.startsWith("/admin") ? "ADMIN" : pathname.startsWith("/barber") ? "BARBER" : null;
  if (!need) return NextResponse.next();
  const token = req.cookies.get("ab_session")?.value;
  try {
    if (!token) throw new Error();
    const { payload } = await jwtVerify(token, secret());
    if (payload.role !== need) throw new Error();
    return NextResponse.next();
  } catch {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
}

export const config = { matcher: ["/admin/:path*", "/barber/:path*"] };
