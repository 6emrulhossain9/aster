import Link from "next/link";
import { Plus } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AppNav } from "@/components/layout/app-nav";
import { UserMenu } from "@/components/layout/user-menu";
import type { User } from "@/lib/types";

export function Sidebar({
  user,
  counts,
}: {
  user: User;
  counts: { messages: number; notifications: number };
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-line/70 bg-surface/40 px-4 py-6 backdrop-blur-sm lg:flex">
      <div className="px-2">
        <Logo size="md" />
      </div>
      <Link
        href="/compose"
        prefetch
        className="mt-7 flex h-11 items-center justify-center gap-2 rounded-full bg-vermilion px-5 text-sm font-medium text-[#fffaf3] transition-colors hover:bg-vermilion-deep"
      >
        <Plus className="size-4" />
        Create
      </Link>
      <div className="mt-6">
        <AppNav counts={counts} />
      </div>
      <div className="mt-auto pt-4">
        <UserMenu user={user} />
      </div>
    </aside>
  );
}
