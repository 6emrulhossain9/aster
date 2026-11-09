import "server-only";

import { adminRpc } from "@/lib/supabase/admin";
import {
  createUserAccount,
  isConfiguredAdminEmail,
  promoteConfiguredAdmin,
} from "@/lib/demo/mutations";
import { readData } from "@/lib/demo/store";
import type { User } from "@/lib/types";

type AuthUserLike = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

/**
 * Every Supabase Auth user gets exactly one Aster profile. Seeded personas are
 * linked by email; new accounts get a fresh profile created here.
 */
export async function ensureProfileForAuth(authUser: AuthUserLike): Promise<User> {
  const existing = await adminRpc<User>("aster_profile_for_auth", {
    p_auth_id: authUser.id,
  });
  if (existing.error) {
    throw new Error(`Could not read your Aster profile: ${existing.error.message}`);
  }
  if (existing.data) return existing.data;

  const email = authUser.email?.trim().toLowerCase();
  if (!email) {
    throw new Error("A verified email address is required to use Aster.");
  }

  const data = await readData();
  let profile = data.users.find(
    (user) => user.email.trim().toLowerCase() === email,
  );

  if (!profile) {
    const name =
      (typeof authUser.user_metadata?.name === "string" &&
        authUser.user_metadata.name.trim()) ||
      email.split("@")[0] ||
      "New friend";
    const account = await createUserAccount({ name, email });
    const next = await readData();
    profile = next.users.find((user) => user.id === account.userId);
  }

  if (!profile) throw new Error("Could not create your Aster profile.");

  if (profile.role !== "admin" && isConfiguredAdminEmail(email)) {
    await promoteConfiguredAdmin(profile.id);
    profile = { ...profile, role: "admin" };
  }

  const link = await adminRpc("aster_link_account", {
    p_auth_id: authUser.id,
    p_profile_id: profile.id,
    p_email: email,
  });
  if (link.error) {
    throw new Error(`Could not link your Aster profile: ${link.error.message}`);
  }

  return profile;
}
