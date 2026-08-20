import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@orderly/database/middleware";

const AUTH_EXEMPT_PATHS = ["/login", "/signup"];
const ONBOARDING_PATH = "/onboarding";

export async function middleware(request: NextRequest) {
  const { response, user, supabase } = await updateSession(request);
  const { pathname } = request.nextUrl;
  const isAuthExempt = AUTH_EXEMPT_PATHS.some((path) => pathname.startsWith(path));

  if (!user) {
    if (isAuthExempt) return response;
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const { data: membership } = await supabase
    .from("store_members")
    .select("store_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership) {
    // Allow platform admins to continue into the admin app (they can view all stores)
    const { data: profile } = await supabase.from("profiles").select("is_platform_admin").eq("id", user.id).maybeSingle();
    if (profile?.is_platform_admin) {
      return response;
    }

    if (pathname === ONBOARDING_PATH) return response;
    const url = request.nextUrl.clone();
    url.pathname = ONBOARDING_PATH;
    return NextResponse.redirect(url);
  }

  if (isAuthExempt || pathname === ONBOARDING_PATH) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
