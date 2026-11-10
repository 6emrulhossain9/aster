"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Bookmark,
  Compass,
  Home,
  MessageCircle,
  Play,
  Users,
  type LucideIcon,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/brand";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  home: Home,
  compass: Compass,
  play: Play,
  users: Users,
  message: MessageCircle,
  bell: Bell,
  bookmark: Bookmark,
  chart: BarChart3,
};

export function AppNav({
  counts,
}: {
  counts: { messages: number; notifications: number };
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="flex flex-col gap-0.5">
      {NAV_ITEMS.map((item) => {
        const Icon = icons[item.icon] ?? Home;
        const active =
          pathname === item.href ||
          (item.href !== "/home" && pathname.startsWith(`${item.href}/`));
        const count =
          item.href === "/messages"
            ? counts.messages
            : item.href === "/notifications"
              ? counts.notifications
              : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.9rem] text-muted transition-colors hover:bg-surface hover:text-ink",
              active && "bg-surface font-medium text-ink",
            )}
          >
            <Icon
              className={cn(
                "size-[18px] text-faint transition-colors group-hover:text-ink",
                active && "text-vermilion",
              )}
              strokeWidth={active ? 2 : 1.7}
            />
            <span className="flex-1">{item.label}</span>
            {count > 0 ? (
              <span className="flex min-w-5 items-center justify-center rounded-full bg-vermilion px-1.5 py-0.5 font-code text-[0.58rem] font-medium text-white">
                {count > 9 ? "9+" : count}
              </span>
            ) : null}
            {active ? (
              <span className="size-1 rounded-full bg-vermilion" aria-hidden />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
