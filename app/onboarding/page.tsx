import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getSuggestedUsers } from "@/lib/demo/queries";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Welcome" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.onboardedAt) redirect("/home");

  const suggestions = await getSuggestedUsers(user.id, 8);

  return <OnboardingWizard user={user} suggestions={suggestions} />;
}
