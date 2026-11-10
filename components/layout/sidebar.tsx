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
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-line bg-surface/70 px-4 py-6 backdrop-blur-sm lg:flex">
      <div className="px-2">
        <Logo size="md" />
      </div>
      <Link
        href="/compose"
        prefetch
        className="mt-7 flex h-11 items-center justify-center gap-2 rounded-full bg-vermilion px-5 text-sm font-medium text-[#fffaf3] shadow-[0_8px_20px_-12px_rgba(200,69,39,0.65)] transition-colors hover:bg-vermilion-deep"
      >
        <Plus className="size-4" />
        Create
      </Link>
      <div className="mt-6">
        <AppNav counts={counts} />
      </div>
      <div className="mt-7 rounded-2xl border border-line bg-card/60 p-4">
        <p className="eyebrow">A note from aster</p>
        <p className="mt-2 font-display text-[1.3rem] leading-[1.18] text-ink">
          “The internet is a place. Let’s leave it a little warmer.”
        </p>
        <p className="mt-2.5 text-xs leading-relaxed text-muted">
          Follow slowly. Post what lasts. Keep your people close.
        </p>
      </div>
      <div className="mt-auto border-t border-line pt-4">
        <UserMenu user={user} />
        <p className="mt-3 px-2 font-code text-[0.55rem] uppercase tracking-[0.14em] text-faint">
          Aster · v1.0
        </p>
      </div>
    </aside>
  );
}
