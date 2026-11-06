import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/home",
  className,
  size = "md",
  markOnly = false,
}: {
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  markOnly?: boolean;
}) {
  const mark = size === "lg" ? 30 : size === "sm" ? 20 : 24;
  const word = size === "lg" ? "text-[2.3rem]" : size === "sm" ? "text-xl" : "text-[1.65rem]";
  return (
    <Link
      href={href}
      aria-label="Aster home"
      className={cn(
        "group inline-flex items-center gap-2.5 text-ink transition-opacity hover:opacity-80",
        className,
      )}
    >
      <svg
        width={mark}
        height={mark}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="text-vermilion transition-transform duration-500 group-hover:rotate-45"
      >
        <path
          d="M16 2.5V29.5M2.5 16H29.5M6.8 6.8L25.2 25.2M25.2 6.8L6.8 25.2"
          stroke="currentColor"
          strokeWidth="2.15"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2.4" fill="currentColor" />
      </svg>
      {!markOnly ? (
        <span className={cn("font-display leading-none tracking-[-0.02em]", word)}>
          aster
          <span className="ml-0.5 align-super text-[0.42em] text-vermilion">✳</span>
        </span>
      ) : null}
    </Link>
  );
}
