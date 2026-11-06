import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create your account" };

export default async function SignUpPage() {
  const session = await getSessionUser();
  if (session) redirect(session.onboardedAt ? "/home" : "/onboarding");

  return (
    <AuthShell
      eyebrow="Make a place for yourself"
      title={
        <>
          Come in.
          <br />
          <em className="text-vermilion">Stay a while.</em>
        </>
      }
      description="One account for the people you follow, the rooms you keep, and the things you want to remember. No engagement games. No noise by default."
      image="/demo/landing/studio.jpg"
      quote="A good feed should feel like a walk, not a slot machine."
      quoteBy="Aster design principle no. 3"
      footer={
        <span>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-cobalt underline-offset-4 hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
