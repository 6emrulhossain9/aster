"use server";

import { redirect } from "next/navigation";
import { ensureProfileForAuth } from "@/lib/auth/profile";
import { readData } from "@/lib/demo/store";
import {
  completeOnboarding,
  createUserAccount,
  findUserForSignIn,
} from "@/lib/demo/mutations";
import {
  clearSessionCookie,
  getSessionUser,
  setSessionCookie,
} from "@/lib/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  onboardingSchema,
  passwordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validate";

export type AuthState = { error?: string };


export async function signInAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }
  const password = passwordSchema.safeParse(parsed.data.password);
  if (!password.success) {
    return { error: password.error.issues[0]?.message ?? "Check your password." };
  }

  if (!isSupabaseConfigured()) {
    const user = await findUserForSignIn(parsed.data.email);
    if (!user) {
      return {
        error: "No account matches that email or handle.",
      };
    }
    await setSessionCookie(user.id);
    redirect(user.onboardedAt ? "/home" : "/onboarding");
  }

  let email = parsed.data.email.trim().toLowerCase();
  if (!email.includes("@")) {
    const data = await readData();
    const match = data.users.find(
      (user) => user.handle.toLowerCase() === email.replace(/^@/, ""),
    );
    if (!match) {
      return { error: "That handle is not connected to an Aster account." };
    }
    email = match.email;
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.password,
  });
  if (error || !data.user) {
    return { error: "That email and password do not match. Try again." };
  }

  const account = await ensureProfileForAuth(data.user);
  redirect(account.onboardedAt ? "/home" : "/onboarding");
}

export async function signUpAction(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    age: formData.get("age"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }

  if (!isSupabaseConfigured()) {
    try {
      const account = await createUserAccount({
        name: parsed.data.name,
        email: parsed.data.email,
      });
      await setSessionCookie(account.userId);
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "We could not create that account.",
      };
    }
    redirect("/onboarding");
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { name: parsed.data.name },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/login`,
    },
  });

  if (error) {
    return {
      error: error.message.toLowerCase().includes("already")
        ? "An account with that email already exists. Sign in instead."
        : "We could not create that account. Check your details and try again.",
    };
  }
  if (!data.user) return { error: "We could not create that account. Try again." };

  if (!data.session) {
    return {
      error:
        "Check your inbox to confirm your email, then sign in.",
    };
  }

  try {
    await ensureProfileForAuth(data.user);
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "We could not create your profile.",
    };
  }

  redirect("/onboarding");
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
  }
  await clearSessionCookie();
  redirect("/");
}

export async function finishOnboardingAction(input: {
  name: string;
  handle: string;
  bio: string;
  location: string;
  interests: string[];
  followIds: string[];
  orbitIds: string[];
}): Promise<{ error?: string; ok?: boolean }> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session expired. Sign in again." };

  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }

  try {
    await completeOnboarding(user.id, parsed.data);
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "We could not save your profile.",
    };
  }

  // Navigate on the client instead of redirecting inside this action. The
  // action already read the pre-onboarding profile through React's request
  // cache; redirecting here can make the destination guard observe that stale
  // value and bounce between /home and /onboarding. A fresh navigation reads
  // the committed profile.
  return { ok: true as const };
}
