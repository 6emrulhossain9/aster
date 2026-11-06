"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Monitor, Moon, Sparkles, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/components/theme/theme-provider";
import { useToast } from "@/components/ui/toast";
import { updateSettingsAction } from "@/lib/actions/social";
import type { ThemePreference } from "@/lib/types";
import { cn } from "@/lib/utils";

const THEMES: {
  value: ThemePreference;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "light",
    label: "Paper",
    description: "Warm oat and ink, like a page in daylight.",
    icon: <Sun className="size-4" />,
  },
  {
    value: "dark",
    label: "Late studio",
    description: "Low light, warm surfaces, no glare.",
    icon: <Moon className="size-4" />,
  },
  {
    value: "system",
    label: "Follow your device",
    description: "Changes with your system setting.",
    icon: <Monitor className="size-4" />,
  },
];

export function AppearanceSettings({
  initialReduceMotion,
}: {
  initialReduceMotion: boolean;
}) {
  const { theme, setTheme, reduceMotion, setReduceMotion } = useTheme();
  const [pending, startTransition] = React.useTransition();
  const [motion, setMotion] = React.useState(initialReduceMotion);
  const { toast } = useToast();
  const router = useRouter();

  const chooseTheme = (next: ThemePreference) => {
    setTheme(next);
    startTransition(async () => {
      const result = await updateSettingsAction({ theme: next });
      if (!result.ok) {
        toast({
          title: "Theme not saved to your account",
          description: result.error,
          tone: "error",
        });
        return;
      }
      router.refresh();
    });
  };

  const toggleMotion = (next: boolean) => {
    setMotion(next);
    setReduceMotion(next);
    startTransition(async () => {
      const result = await updateSettingsAction({ reduceMotion: next });
      if (!result.ok) {
        setMotion(!next);
        setReduceMotion(!next);
        toast({
          title: "Could not update motion",
          description: result.error,
          tone: "error",
        });
      }
    });
  };

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Atmosphere</p>
            <h2 className="mt-1 font-display text-2xl text-ink">Choose your light</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Aster is a reading surface first. Pick the one that feels easiest on
              your eyes.
            </p>
          </div>
          {pending ? <Loader2 className="mt-1 size-4 animate-spin text-faint" /> : null}
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {THEMES.map((option) => {
            const active = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => chooseTheme(option.value)}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border p-3.5 text-left transition-colors",
                  active
                    ? "border-vermilion/40 bg-vermilion-soft/30"
                    : "border-line bg-surface/50 hover:border-line-strong",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border border-line bg-card text-muted",
                    active && "border-vermilion/30 text-vermilion",
                  )}
                >
                  {option.icon}
                </span>
                <span className="mt-3 block text-sm font-medium text-ink">
                  {option.label}
                </span>
                <span className="mt-0.5 block text-[0.7rem] leading-relaxed text-muted">
                  {option.description}
                </span>
                {active ? (
                  <span className="mt-2 block font-code text-[0.5rem] uppercase tracking-[0.08em] text-vermilion">
                    current
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Movement</p>
            <h2 className="mt-1 font-display text-2xl text-ink">Reduce motion</h2>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
              Turns off story progress animation, fades, and most transitions. Your
              system&apos;s reduced-motion setting is always respected, too.
            </p>
          </div>
          <Switch
            checked={motion || reduceMotion}
            onCheckedChange={toggleMotion}
            label="Reduce motion"
          />
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-line bg-surface/60 px-3 py-2.5">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-gold" />
          <p className="text-xs leading-relaxed text-muted">
            The interface should still feel alive without moving underneath you.
          </p>
        </div>
      </section>
    </div>
  );
}
