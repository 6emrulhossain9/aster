"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Monitor, Moon, Sun } from "lucide-react";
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
    description: "Warm oat and ink.",
    icon: <Sun className="size-4" />,
  },
  {
    value: "dark",
    label: "Late studio",
    description: "Low light, warm surfaces.",
    icon: <Moon className="size-4" />,
  },
  {
    value: "system",
    label: "Follow your device",
    description: "Matches your system setting.",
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
    <div className="space-y-6">
      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-ink">Light</h2>
          {pending ? <Loader2 className="size-4 animate-spin text-faint" /> : null}
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {THEMES.map((option) => {
            const active = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => chooseTheme(option.value)}
                aria-pressed={active}
                className={cn(
                  "rounded-xl bg-surface/60 p-3.5 text-left transition-colors hover:bg-surface",
                  active && "bg-vermilion-soft/35 ring-1 ring-vermilion/25",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full bg-card text-muted",
                    active && "text-vermilion",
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
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex items-start justify-between gap-4 border-t border-line/60 pt-5">
        <div>
          <h2 className="font-display text-2xl text-ink">Reduce motion</h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
            Turns off fades, story progress, and most transitions.
          </p>
        </div>
        <Switch
          checked={motion || reduceMotion}
          onCheckedChange={toggleMotion}
          label="Reduce motion"
        />
      </section>
    </div>
  );
}
