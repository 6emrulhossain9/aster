"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Orbit,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { Field, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { finishOnboardingAction } from "@/lib/actions/auth";
import { INTEREST_OPTIONS, brand } from "@/lib/brand";
import type { User, UserView } from "@/lib/types";
import { cn, formatCount } from "@/lib/utils";

const STEPS = [
  { label: "You", title: "Make it yours" },
  { label: "Interests", title: "What you return to" },
  { label: "People", title: "Find your orbit" },
  { label: "Begin", title: "The door is open" },
] as const;

export function OnboardingWizard({
  user,
  suggestions,
}: {
  user: User;
  suggestions: UserView[];
}) {
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState(user.name);
  const [handle, setHandle] = React.useState(user.handle);
  const [bio, setBio] = React.useState(user.bio);
  const [location, setLocation] = React.useState(user.location);
  const [interests, setInterests] = React.useState<string[]>(user.interests);
  const [follows, setFollows] = React.useState<string[]>([]);
  const [orbit, setOrbit] = React.useState<string[]>([]);
  const [error, setError] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const handleValid = /^[a-zA-Z0-9_.]{2,24}$/.test(handle.trim());
  const canContinueProfile = name.trim().length >= 2 && handleValid;
  const canContinueInterests = interests.length >= 3;

  const toggleInterest = (interest: string) => {
    setInterests((current) => {
      if (current.includes(interest)) {
        return current.filter((item) => item !== interest);
      }
      if (current.length >= 10) {
        toast({ title: "Ten interests is plenty", tone: "info" });
        return current;
      }
      return [...current, interest];
    });
  };

  const toggleFollow = (id: string) => {
    setFollows((current) => {
      if (current.includes(id)) {
        setOrbit((orbitIds) => orbitIds.filter((orbitId) => orbitId !== id));
        return current.filter((item) => item !== id);
      }
      return [...current, id];
    });
  };

  const toggleOrbit = (id: string) => {
    if (!follows.includes(id)) return;
    setOrbit((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const finish = () => {
    setError("");
    startTransition(async () => {
      const result = await finishOnboardingAction({
        name,
        handle,
        bio,
        location,
        interests,
        followIds: follows,
        orbitIds: orbit.filter((id) => follows.includes(id)),
      });
      if (result?.error) {
        setError(result.error);
        toast({
          title: "Could not finish onboarding",
          description: result.error,
          tone: "error",
        });
        return;
      }
      router.replace("/home");
      router.refresh();
    });
  };

  const next = () => {
    if (step === 0 && !canContinueProfile) return;
    if (step === 1 && !canContinueInterests) return;
    setStep((current) => Math.min(STEPS.length - 1, current + 1));
  };

  const back = () => {
    if (step === 0) {
      router.push("/login");
      return;
    }
    setStep((current) => Math.max(0, current - 1));
  };

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(200,69,39,0.08),transparent_30%),radial-gradient(circle_at_82%_20%,rgba(39,73,162,0.06),transparent_32%),radial-gradient(circle_at_50%_100%,rgba(144,101,31,0.06),transparent_38%)]" />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 py-6 sm:px-6 sm:py-8">
        <header className="flex items-center justify-between">
          <Logo size="md" />
          <p className="font-code text-[0.54rem] uppercase tracking-[0.14em] text-faint">
            {step + 1} / {STEPS.length} · {STEPS[step].label}
          </p>
        </header>

        <div className="mt-6 flex items-center gap-1.5">
          {STEPS.map((item, index) => (
            <span
              key={item.label}
              className={cn(
                "h-1 flex-1 rounded-full bg-line transition-colors duration-500",
                index <= step && "bg-vermilion",
              )}
            />
          ))}
        </div>

        <main className="flex flex-1 flex-col justify-center py-6 animate-fade-up" key={step}>
          {step === 0 ? (
            <section>
              <p className="eyebrow">A little introduction</p>
              <h1 className="mt-2 font-display text-[2.7rem] leading-[0.98] text-ink sm:text-[3.6rem]">
                Make it yours.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                Your name is already yours. The rest is just a way for people to find
                the right you. You can change all of it later.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-[minmax(0,1fr)_250px]">
                <div className="space-y-3.5 rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <Field label="Name" htmlFor="onboarding-name">
                      <Input
                        id="onboarding-name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        maxLength={60}
                        autoFocus
                        required
                      />
                    </Field>
                    <Field
                      label="Handle"
                      htmlFor="onboarding-handle"
                      hint="2–24 letters, numbers, . or _"
                    >
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-faint">
                          @
                        </span>
                        <Input
                          id="onboarding-handle"
                          value={handle}
                          onChange={(event) => setHandle(event.target.value.replace(/\s+/g, ""))}
                          maxLength={24}
                          className="pl-8"
                          required
                        />
                      </div>
                    </Field>
                  </div>
                  <Field
                    label="Bio"
                    htmlFor="onboarding-bio"
                    hint={`${bio.length}/240`}
                  >
                    <Textarea
                      id="onboarding-bio"
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      rows={3}
                      maxLength={240}
                      placeholder="What do you notice? What do you make? What are you looking for?"
                    />
                  </Field>
                  <Field
                    label="Location"
                    htmlFor="onboarding-location"
                    hint="optional"
                  >
                    <Input
                      id="onboarding-location"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      maxLength={80}
                      placeholder="City, country"
                    />
                  </Field>
                </div>

                <aside className="hidden sm:block">
                  <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
                    <div className="relative h-20 bg-gradient-to-br from-vermilion/25 via-gold-soft to-cobalt/15" />
                    <div className="px-3.5 pb-4">
                      <div className="-mt-6">
                        <Avatar src={user.avatar} name={name || "You"} size={52} ring />
                      </div>
                      <p className="mt-2 truncate font-display text-xl leading-tight text-ink">
                        {name || "Your name"}
                      </p>
                      <p className="font-code text-[0.56rem] text-faint">
                        @{handle || "handle"}
                      </p>
                      <p className="mt-2 line-clamp-3 text-[0.7rem] leading-relaxed text-muted">
                        {bio || "A sentence about the things you return to."}
                      </p>
                      <p className="mt-2 font-code text-[0.5rem] uppercase tracking-[0.08em] text-faint">
                        {location || "somewhere on Aster"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 px-1 text-[0.65rem] leading-relaxed text-faint">
                    A small sketch, not a verdict. Your profile grows with you.
                  </p>
                </aside>
              </div>
            </section>
          ) : null}

          {step === 1 ? (
            <section>
              <p className="eyebrow">Personalize the room</p>
              <h1 className="mt-2 font-display text-[2.7rem] leading-[0.98] text-ink sm:text-[3.6rem]">
                What do you return to?
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                Pick at least three. These help Aster introduce people, rooms, and
                posts with a little shared ground. Nothing here is permanent.
              </p>

              <div className="mt-6 rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((interest) => {
                    const active = interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        aria-pressed={active}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs transition-all",
                          active
                            ? "border-vermilion/30 bg-vermilion-soft text-vermilion-deep"
                            : "border-line bg-surface/60 text-muted hover:border-line-strong hover:text-ink",
                        )}
                      >
                        {active ? <Check className="size-3" /> : null}
                        {interest}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <p className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">
                    {interests.length}/10 chosen
                    {interests.length < 3 ? ` · pick ${3 - interests.length} more` : ""}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {interests.slice(0, 6).map((interest) => (
                      <span key={interest} className="text-[0.62rem] text-sage">
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {step === 2 ? (
            <section>
              <p className="eyebrow">A few introductions</p>
              <h1 className="mt-2 font-display text-[2.7rem] leading-[0.98] text-ink sm:text-[3.6rem]">
                Find your orbit.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                Follow the people whose work you want near you. Add someone to your
                orbit for the closer circle. You can skip this and find people later.
              </p>

              <div className="mt-5 max-h-[50dvh] space-y-2 overflow-y-auto pr-1">
                {suggestions.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-line-strong bg-surface/50 px-4 py-8 text-center">
                    <Users className="mx-auto size-5 text-faint" />
                    <p className="mt-3 font-display text-xl text-ink">
                      You&apos;re early.
                    </p>
                    <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted">
                      There are no other people to suggest yet. Skip this step and
                      find people later from Explore or your first room.
                    </p>
                  </div>
                ) : null}
                {suggestions.map((person) => {
                  const following = follows.includes(person.id);
                  const inOrbit = orbit.includes(person.id);
                  return (
                    <div
                      key={person.id}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl border bg-card p-3 transition-colors",
                        following ? "border-sage/25 bg-sage-soft/20" : "border-line",
                      )}
                    >
                      <Avatar
                        src={person.avatar}
                        name={person.name}
                        size={42}
                        orbit={inOrbit}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-ink">
                            {person.name}
                          </span>
                          {person.verified ? (
                            <Badge tone="cobalt">verified</Badge>
                          ) : null}
                          <span className="font-code text-[0.52rem] text-faint">
                            @{person.handle}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[0.72rem] leading-relaxed text-muted">
                          {person.bio}
                        </p>
                        <p className="mt-1 font-code text-[0.5rem] uppercase tracking-[0.06em] text-faint">
                          {formatCount(person.followerCount)} followers
                          {person.mutualInterests.length > 0
                            ? ` · ${person.mutualInterests.slice(0, 3).join(" · ")}`
                            : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={following ? "outline" : "soft"}
                          onClick={() => toggleFollow(person.id)}
                          className="min-w-[5.2rem]"
                        >
                          {following ? (
                            <UserCheck className="size-3.5" />
                          ) : (
                            <UserPlus className="size-3.5" />
                          )}
                          {following ? "Following" : "Follow"}
                        </Button>
                        {following ? (
                          <button
                            type="button"
                            onClick={() => toggleOrbit(person.id)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-code text-[0.48rem] uppercase tracking-[0.06em] transition-colors",
                              inOrbit
                                ? "bg-vermilion-soft text-vermilion"
                                : "text-faint hover:text-ink",
                            )}
                          >
                            <Orbit className="size-2.5" />
                            {inOrbit ? "in orbit" : "add to orbit"}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 flex items-center gap-1.5 font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
                <Sparkles className="size-3 text-gold" />
                chosen from shared interests · not a ranking of worth
              </p>
            </section>
          ) : null}

          {step === 3 ? (
            <section>
              <p className="eyebrow">The door is open</p>
              <h1 className="mt-2 font-display text-[2.7rem] leading-[0.98] text-ink sm:text-[3.6rem]">
                Your people, in orbit.
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                That&apos;s enough to begin. The feed will fill as you follow, post,
                and wander. Nothing here asks you to perform.
              </p>

              <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-card shadow-card">
                <div className="relative h-24 bg-gradient-to-br from-vermilion/25 via-gold-soft to-cobalt/15" />
                <div className="px-5 pb-5">
                  <div className="-mt-8 flex items-end justify-between gap-3">
                    <Avatar src={user.avatar} name={name} size={68} ring />
                    <Badge tone="sage">
                      <Check className="size-2.5" /> ready
                    </Badge>
                  </div>
                  <h2 className="mt-2 font-display text-3xl leading-none text-ink">
                    {name}
                  </h2>
                  <p className="mt-1 font-code text-[0.58rem] text-faint">
                    @{handle}
                    {location ? ` · ${location}` : ""}
                  </p>
                  {bio ? (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                      {bio}
                    </p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {interests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full border border-line bg-surface/60 px-2.5 py-1 font-code text-[0.52rem] uppercase tracking-[0.06em] text-muted"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-3 font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3" /> following {follows.length}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-vermilion">
                      <Orbit className="size-3" /> orbit {orbit.length}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-3 px-1 text-[0.68rem] leading-relaxed text-faint">
                By entering, you agree to keep Aster a place where people can be
                themselves. {brand.name} is built for ages {brand.ageGate}+.
              </p>
            </section>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-2xl border border-vermilion/30 bg-vermilion-soft/40 px-4 py-2.5 text-sm text-vermilion-deep"
            >
              {error}
            </p>
          ) : null}
        </main>

        <footer className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={back}
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm text-muted transition-colors hover:text-ink disabled:opacity-50"
          >
            <ArrowLeft className="size-4" />
            {step === 0 ? "Sign in" : "Back"}
          </button>
          <div className="flex items-center gap-2">
            {step === 2 && follows.length === 0 ? (
              <button
                type="button"
                onClick={next}
                className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint transition-colors hover:text-ink"
              >
                Skip for now
              </button>
            ) : null}
            {step < STEPS.length - 1 ? (
              <Button
                type="button"
                onClick={next}
                disabled={
                  (step === 0 && !canContinueProfile) ||
                  (step === 1 && !canContinueInterests)
                }
              >
                Continue <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button type="button" onClick={finish} disabled={pending || !canContinueProfile}>
                {pending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                Enter Aster
              </Button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
