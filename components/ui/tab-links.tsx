import Link from "next/link";
import { cn } from "@/lib/utils";

export function TabLinks({
  items,
  active,
  className,
  ariaLabel = "Sections",
}: {
  items: { label: string; href: string; count?: number }[];
  active: string;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "flex gap-1 overflow-x-auto border-b border-line scrollbar-none",
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.href === active;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative shrink-0 px-3 py-3 text-sm font-medium text-muted transition-colors hover:text-ink",
              isActive && "text-ink",
            )}
          >
            {item.label}
            {typeof item.count === "number" ? (
              <span className="ml-1.5 font-code text-[0.62rem] text-faint">
                {item.count}
              </span>
            ) : null}
            {isActive ? (
              <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-vermilion" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

export function ChipLinks({
  items,
  active,
  className,
}: {
  items: { label: string; href: string }[];
  active: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => {
        const isActive = item.href === active;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-ink",
              isActive && "border-ink bg-ink text-paper hover:text-paper",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
