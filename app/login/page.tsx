import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const session = await getSessionUser();
  if (session) redirect(session.onboardedAt ? "/home" : "/onboarding");

  return (
    <AuthShell
      eyebrow="Welcome back"
      title={
        <>
          The light is still
          <br />
          <em className="text-vermilion">on for you.</em>
        </>
      }
      description="Pick up the conversations, people, and small observations you left here. Your orbit remembers."
      footer={
        <span>
          Just looking around?{" "}
          <Link href="/" className="font-medium text-cobalt underline-offset-4 hover:underline">
            See what Aster is
          </Link>
        </span>
      }
    >
      <SignInForm />
    </AuthShell>
  );
}
