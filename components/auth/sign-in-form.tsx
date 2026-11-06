"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { signInAction, type AuthState } from "@/lib/actions/auth";

export function SignInForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    signInAction,
    {},
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <Field label="Email or handle" htmlFor="email">
        <Input
          id="email"
          name="email"
          type="text"
          autoComplete="username"
          placeholder="maya@aster.place"
          required
        />
      </Field>
      <Field
        label="Password"
        htmlFor="password"
        hint="Any 6+ characters in preview"
      >
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Your password"
            className="pr-11"
            required
            minLength={6}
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
      {state.error ? (
        <p
          role="alert"
          className="rounded-xl border border-vermilion/20 bg-vermilion-soft px-3.5 py-2.5 text-xs leading-relaxed text-vermilion-deep"
        >
          {state.error}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        {pending ? "Opening your orbit…" : "Sign in to Aster"}
      </Button>
      <p className="text-center text-xs leading-relaxed text-faint">
        Preview auth is simulated. Use any seeded account and any password with six
        or more characters.
      </p>
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="font-medium text-cobalt underline-offset-4 hover:underline">
          Make an account
        </Link>
      </p>
    </form>
  );
}
