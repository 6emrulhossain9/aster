"use server";

import { redirect } from "next/navigation";
import { readData } from "@/lib/demo/store";
import {
  completeOnboarding,
  createUserAccount,
  findUserForSignIn,
} from "@/lib/demo/mutations";
import { getSessionUser, setSessionCookie, clearSessionCookie } from "@/lib/session";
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

  const user = await findUserForSignIn(parsed.data.email);
  if (!user) {
    return {
      error:
        "No account matches that email or handle. Try one of the preview accounts below.",
    };
  }

  await setSessionCookie(user.id);
  redirect(user.onboardedAt ? "/home" : "/onboarding");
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

  try {
    const account = await createUserAccount({
      name: parsed.data.name,
      email: parsed.data.email,
    });
    await setSessionCookie(account.userId);
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "We could not create that account.",
    };
  }

  redirect("/onboarding");
}

export async function enterDemoAction(formData?: FormData) {
  const requestedId = formData?.get("userId");
  const data = await readData();
  const user = data.users.find(
    (candidate) =>
      candidate.id === (typeof requestedId === "string" ? requestedId : data.defaultUserId),
  );
  await setSessionCookie(user?.id ?? data.defaultUserId);
  redirect("/home");
}

export async function switchPersonaAction(formData: FormData) {
  const current = await getSessionUser();
  if (!current) redirect("/login");
  const userId = formData.get("userId");
  if (typeof userId !== "string") redirect("/settings");
  const data = await readData();
  const next = data.users.find((candidate) => candidate.id === userId);
  if (!next) redirect("/settings");
  await setSessionCookie(next.id);
  redirect("/home");
}

export async function signOutAction() {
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
}): Promise<{ error?: string }> {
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
        error instanceof Error ? error.message : "We could not save your profile.",
    };
  }
  redirect("/home");
}
