import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; confirmed?: string }>;
}) {
  const session = await getSessionUser();
  if (session) redirect(session.onboardedAt ? "/home" : "/onboarding");

  const params = await searchParams;
  const initialNotice =
    params.confirmed !== undefined
      ? "Your email is confirmed. Sign in to continue."
      : params.error === "confirmation"
        ? "We could not finish that confirmation link. If you already confirmed your email, sign in below; otherwise resend a new link."
        : undefined;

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
      <SignInForm initialNotice={initialNotice} />
    </AuthShell>
  );
}
