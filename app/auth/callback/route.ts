import { NextResponse, type NextRequest } from "next/server";
import { ensureProfileForAuth } from "@/lib/auth/profile";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/home";
  }
  return value;
}

function loginError(origin: string) {
  return NextResponse.redirect(new URL("/login?error=confirmation", origin));
}

/**
 * Handles the redirect from Supabase email links (PKCE flow).
 * Supabase verifies the token, then sends the browser here with ?code=.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const errorCode =
    url.searchParams.get("error_description") ?? url.searchParams.get("error");

  if (errorCode || !code || !isSupabaseConfigured()) {
    return loginError(url.origin);
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return loginError(url.origin);
  }

  try {
    const profile = await ensureProfileForAuth(data.user);
    const destination = profile.onboardedAt
      ? safeNext(url.searchParams.get("next"))
      : "/onboarding";
    return NextResponse.redirect(new URL(destination, url.origin));
  } catch {
    return NextResponse.redirect(new URL("/onboarding", url.origin));
  }
}
