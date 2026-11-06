import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { Avatar } from "@/components/ui/avatar";
import { enterDemoAction } from "@/lib/actions/auth";
import { getUserById } from "@/lib/demo/queries";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const session = await getSessionUser();
  if (session) redirect(session.onboardedAt ? "/home" : "/onboarding");

  const personas = (
    await Promise.all([
      getUserById("usr_maya"),
      getUserById("usr_jonas"),
      getUserById("usr_amara"),
    ])
  ).filter((user) => user !== null);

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

      <div className="my-7 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="font-code text-[0.55rem] uppercase tracking-[0.14em] text-faint">
          or step into a demo account
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid gap-2">
        {personas.map((person) => (
          <form key={person.id} action={enterDemoAction}>
            <input type="hidden" name="userId" value={person.id} />
            <button
              type="submit"
              className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3.5 py-3 text-left transition-colors hover:border-vermilion/40 hover:bg-surface"
            >
              <Avatar src={person.avatar} name={person.name} size={38} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink">
                  {person.name}{" "}
                  <span className="font-code text-[0.6rem] font-normal text-faint">
                    @{person.handle}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted">
                  {person.now ? `${person.now.emoji} ${person.now.text}` : person.bio}
                </span>
              </span>
              <ArrowRight className="size-4 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-vermilion" />
            </button>
          </form>
        ))}
      </div>
    </AuthShell>
  );
}
