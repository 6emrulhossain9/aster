import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { ensureProfileForAuth } from "@/lib/auth/profile";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Handles token-hash links, which is what custom Supabase email templates use:
 * /auth/confirm?token_hash=...&type=email
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  if (!isSupabaseConfigured() || !tokenHash || !type) {
    return NextResponse.redirect(
      new URL("/login?error=confirmation", url.origin),
    );
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.verifyOtp({
    type,
    token_hash: tokenHash,
  });

  if (error || !data.user) {
    return NextResponse.redirect(
      new URL("/login?error=confirmation", url.origin),
    );
  }

  try {
    const profile = await ensureProfileForAuth(data.user);
    return NextResponse.redirect(
      new URL(profile.onboardedAt ? "/home" : "/onboarding", url.origin),
    );
  } catch {
    return NextResponse.redirect(new URL("/onboarding", url.origin));
  }
}
