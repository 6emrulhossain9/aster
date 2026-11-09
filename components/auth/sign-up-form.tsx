"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { signUpAction, type AuthState } from "@/lib/actions/auth";

export function SignUpForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    signUpAction,
    {},
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <Field label="What should we call you?" htmlFor="name">
        <Input
          id="name"
          name="name"
          autoComplete="name"
          placeholder="Maya Chen"
          required
          minLength={2}
          maxLength={60}
        />
      </Field>
      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
      </Field>
      <Field
        label="Password"
        htmlFor="password"
        hint="Use at least 8 characters"
      >
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            className="pr-11"
            required
            minLength={8}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface hover:text-ink"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface/60 p-3.5 text-xs leading-relaxed text-muted">
        <input
          type="checkbox"
          name="age"
          required
          className="mt-0.5 size-4 rounded border-line accent-vermilion"
        />
        <span>
          I confirm I am at least <strong className="font-medium text-ink">16 years old</strong>{" "}
          and agree to keep this place kind. Aster&apos;s community guidelines apply to
          every room.
        </span>
      </label>

      {state.error ? (
        <p
          role="alert"
          className="rounded-xl border border-vermilion/20 bg-vermilion-soft px-3.5 py-2.5 text-xs leading-relaxed text-vermilion-deep"
        >
          {state.error}
        </p>
      ) : null}
      {state.notice ? (
        <p
          role="status"
          className="rounded-xl border border-cobalt/25 bg-cobalt-soft px-3.5 py-2.5 text-xs leading-relaxed text-cobalt"
        >
          {state.notice}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        {pending ? "Finding your corner…" : "Create your account"}
      </Button>
      <p className="text-center text-xs leading-relaxed text-faint">
        Your account is protected by Supabase Auth. No password is stored in this app.
      </p>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-cobalt underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
