import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-surface text-muted border-line",
  vermilion: "bg-vermilion-soft text-vermilion-deep border-vermilion/20",
  cobalt: "bg-cobalt-soft text-cobalt border-cobalt/20",
  sage: "bg-sage-soft text-sage border-sage/20",
  gold: "bg-gold-soft text-gold border-gold/20",
  ink: "bg-ink text-paper border-transparent",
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
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-code text-[0.6rem] uppercase tracking-[0.12em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
