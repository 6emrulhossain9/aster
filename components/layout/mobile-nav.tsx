"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Home,
  MessageCircle,
  Plus,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileNav({
  handle,
  avatar,
  messages,
}: {
  handle: string;
  avatar: string;
  messages: number;
}) {
  const pathname = usePathname();
  const items: { href: string; label: string; icon: LucideIcon; count?: number }[] = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/messages", label: "Messages", icon: MessageCircle, count: messages },
    { href: `/u/${handle}`, label: "Profile", icon: UserRound },
  ];
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 py-1.5">
        {items.slice(0, 2).map((item) => (
          <MobileItem key={item.href} {...item} pathname={pathname} />
        ))}
        <Link
          href="/compose"
          prefetch
          className="mx-auto -mt-5 flex size-12 items-center justify-center rounded-full bg-vermilion text-white shadow-[0_12px_24px_-10px_rgba(200,69,39,0.7)] transition-transform active:scale-95"
          aria-label="Create a post"
        >
          <Plus className="size-5" />
        </Link>
        {items.slice(2).map((item) => (
          <MobileItem
            key={item.href}
            {...item}
            pathname={pathname}
            avatar={item.href === `/u/${handle}` ? avatar : undefined}
          />
        ))}
      </div>
    </nav>
  );
}

function MobileItem({
  href,
  label,
  icon: Icon,
  pathname,
  count,
  avatar,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  pathname: string;
  count?: number;
  avatar?: string;
}) {
  const active = pathname === href || (href !== "/home" && pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      prefetch
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[0.6rem] text-faint transition-colors",
        active && "text-ink",
      )}
    >
      {avatar ? (
        <span
          className={cn(
            "size-5 overflow-hidden rounded-full ring-1 ring-line",
            active && "ring-2 ring-vermilion",
          )}
          style={{ backgroundImage: `url(${avatar})`, backgroundSize: "cover" }}
          aria-hidden
        />
      ) : (
        <Icon className={cn("size-5", active && "text-vermilion")} strokeWidth={active ? 2.2 : 1.7} />
      )}
      <span>{label}</span>
      {count && count > 0 ? (
        <span className="absolute right-2 top-1 size-1.5 rounded-full bg-vermilion" />
      ) : null}
    </Link>
  );
}
