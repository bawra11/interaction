import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Demo mode (no Supabase) — skip edge auth work entirely for snappy local nav
  if (!url || !key) {
    return NextResponse.next();
  }

  const { updateSession } = await import("@/lib/supabase/middleware");
  return updateSession(request);
}

export const config = {
  // Only run on routes that need auth gating / session refresh
  matcher: ["/admin/:path*", "/login", "/register"],
};
