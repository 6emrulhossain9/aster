import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/brand/logo";
import type { User } from "@/lib/types";

export function MobileTopBar({
  user,
  unreadNotifications,
}: {
  user: User;
  unreadNotifications: number;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <Logo size="sm" href="/home" />
        <div className="flex items-center gap-1">
          <Link
            href="/explore"
            className="flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
            aria-label="Search and explore"
          >
            <Search className="size-[18px]" />
          </Link>
          <Link
            href="/notifications"
            className="relative flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
            aria-label={
              unreadNotifications
                ? `Notifications, ${unreadNotifications} unread`
                : "Notifications"
            }
          >
            <Bell className="size-[18px]" />
            {unreadNotifications > 0 ? (
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-vermilion ring-2 ring-paper" />
            ) : null}
          </Link>
          <Link href={`/u/${user.handle}`} className="ml-1" aria-label="Your profile">
            <Avatar src={user.avatar} name={user.name} size={30} />
          </Link>
        </div>
      </div>
    </header>
  );
}
