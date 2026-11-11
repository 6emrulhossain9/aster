import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-surface text-muted",
  vermilion: "bg-vermilion-soft text-vermilion-deep",
  cobalt: "bg-cobalt-soft text-cobalt",
  sage: "bg-sage-soft text-sage",
  gold: "bg-gold-soft text-gold",
  ink: "bg-ink text-paper",
} as const;

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-code text-[0.6rem] uppercase tracking-[0.12em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
