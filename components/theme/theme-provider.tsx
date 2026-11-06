"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import type { ThemePreference } from "@/lib/types";
import { cn } from "@/lib/utils";

type ThemeContextValue = {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  reduceMotion: boolean;
  setReduceMotion: (value: boolean) => void;
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function resolveTheme(theme: ThemePreference) {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return theme;
}

function applyTheme(theme: ThemePreference) {
  const resolved = resolveTheme(theme);
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.style.colorScheme = resolved;
}

export function ThemeProvider({
  children,
  initialTheme = "system",
  initialReduceMotion = false,
}: {
  children: React.ReactNode;
  initialTheme?: ThemePreference;
  initialReduceMotion?: boolean;
}) {
  const [theme, setThemeState] = React.useState<ThemePreference>(initialTheme);
  const [reduceMotion, setReduceMotionState] =
    React.useState(initialReduceMotion);

  React.useEffect(() => {
    const stored = window.localStorage.getItem("aster-theme");
    if (stored === "light" || stored === "dark" || stored === "system") {
      applyTheme(stored);
    } else {
      applyTheme(initialTheme);
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const current = window.localStorage.getItem("aster-theme");
      if (current === "system" || !current) {
        applyTheme("system");
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [initialTheme]);

  React.useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reduceMotion);
  }, [reduceMotion]);

  const setTheme = React.useCallback((next: ThemePreference) => {
    setThemeState(next);
    window.localStorage.setItem("aster-theme", next);
    applyTheme(next);
  }, []);

  const setReduceMotion = React.useCallback((value: boolean) => {
    setReduceMotionState(value);
    window.localStorage.setItem("aster-reduce-motion", String(value));
  }, []);

  const value = React.useMemo(
    () => ({ theme, setTheme, reduceMotion, setReduceMotion }),
    [theme, setTheme, reduceMotion, setReduceMotion],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const options: { value: ThemePreference; icon: React.ReactNode; label: string }[] =
    [
      { value: "light", icon: <Sun className="size-3.5" />, label: "Light" },
      { value: "dark", icon: <Moon className="size-3.5" />, label: "Dark" },
      { value: "system", icon: <Monitor className="size-3.5" />, label: "System" },
    ];
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5",
        className,
      )}
      role="group"
      aria-label="Color theme"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setTheme(option.value)}
          aria-pressed={theme === option.value}
          className={cn(
            "flex size-7 items-center justify-center rounded-full text-faint transition-colors hover:text-ink",
            theme === option.value && "bg-card text-ink shadow-sm",
          )}
          title={option.label}
        >
          {option.icon}
          <span className="sr-only">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
