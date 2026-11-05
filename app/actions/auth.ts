"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { loginSchema, signUpSchema } from "@/lib/validation";
import { redirect } from "next/navigation";

export type AuthActionState = { error: string | null };

export async function signUpAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    displayName: formData.get("displayName"),
    dateOfBirth: formData.get("dateOfBirth"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.displayName,
        date_of_birth: parsed.data.dateOfBirth.toISOString().slice(0, 10),
      },
    },
  });

  if (error) {
    // Never leak raw provider error text; map to a generic safe message.
    return { error: "Could not create account. That email may already be in use." };
  }

  // A DB trigger (see supabase/migrations) creates the profiles row from
  // auth metadata — no need to insert it client-side.
  if (data.session) {
    redirect("/");
  }

  return { error: null }; // email confirmation required
}

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: "Invalid email or password." };
  }

  redirect("/");
}
