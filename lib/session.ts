import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ensureProfileForAuth } from "@/lib/auth/profile";
import { readData } from "@/lib/demo/store";
import { adminRpc } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";
import type { User } from "@/lib/types";

export const SESSION_COOKIE = "aster_session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

const getCachedSessionUser = cache(async (): Promise<User | null> => {
  if (!isSupabaseConfigured()) {
    const store = await cookies();
    const userId = store.get(SESSION_COOKIE)?.value;
    if (!userId || !userId.startsWith("usr_")) return null;
    const data = await readData();
    return data.users.find((user) => user.id === userId) ?? null;
  }

  const supabase = await createServerSupabase();
  // `getClaims()` verifies the JWT signature against the project's cached JWKS
  // instead of calling the Auth server on every request. It still refreshes an
  // expired session, so this remains the authoritative identity check.
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;

  const authUser = {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
    user_metadata: (claims.user_metadata ?? null) as Record<string, unknown> | null,
  };

  const profile = await adminRpc<User>("aster_profile_for_auth", {
    p_auth_id: authUser.id,
  });
  if (profile.error) return null;
  if (profile.data) return profile.data;

  try {
    return await ensureProfileForAuth(authUser);
  } catch {
    return null;
  }
});

export async function getSessionUser(): Promise<User | null> {
  return getCachedSessionUser();
}

export async function requireUser(): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireOnboardedUser(): Promise<User> {
  const user = await requireUser();
  if (!user.onboardedAt) redirect("/onboarding");
  return user;
}

/**
 * Local development session cookie helpers. Supabase sessions are managed by
 * @supabase/ssr when the production backend is configured.
 */
export async function setSessionCookie(userId: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: THIRTY_DAYS,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
