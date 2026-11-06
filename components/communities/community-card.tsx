import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { JoinButton } from "@/components/communities/join-button";
import type { CommunityView } from "@/lib/types";
import { cn, formatCount } from "@/lib/utils";

export function CommunityCard({
  community,
  className,
  showJoin = true,
  compact = false,
}: {
  community: CommunityView;
  className?: string;
  showJoin?: boolean;
  compact?: boolean;
}) {
  return (
    <article
      className={cn(
        "group overflow-hidden rounded-3xl border border-line bg-card shadow-card",
        className,
      )}
    >
      <Link
        href={`/communities/${community.slug}`}
        className={cn("relative block overflow-hidden bg-surface", compact ? "h-28" : "h-36")}
      >
        <Image
          src={community.cover}
          alt={`${community.name} community cover`}
          fill
          sizes="(max-width: 768px) 100vw, 350px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1b150f]/70 via-transparent to-transparent" />
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between">
          <span className="rounded-full bg-white/15 px-2.5 py-1 font-code text-[0.54rem] uppercase tracking-[0.1em] text-white backdrop-blur">
            {community.category}
          </span>
          <span className="flex items-center gap-1 font-code text-[0.56rem] text-white/80">
            <Users className="size-3" /> {formatCount(community.memberCount)}
          </span>
        </div>
      </Link>
      <div className={cn("p-4", compact && "p-3.5")}>
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <Link
              href={`/communities/${community.slug}`}
              className="flex items-center gap-1 font-display text-2xl leading-none text-ink hover:text-vermilion"
            >
              {community.name}
              <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
              {community.tagline}
            </p>
          </div>
          {showJoin ? (
            <JoinButton
              communityId={community.id}
              initialJoined={community.joined}
              initialCount={community.memberCount}
              size="sm"
            />
          ) : null}
        </div>
        {!compact ? (
          <div className="mt-3.5 flex items-center justify-between border-t border-line/70 pt-3">
            <AvatarStack users={community.memberPreviews} size={22} max={3} />
            <span className="font-code text-[0.56rem] uppercase tracking-[0.08em] text-faint">
              {community.forums.length} forums · {formatCount(community.postCount)} posts
            </span>
          </div>
        ) : null}
      </div>
    </article>
  );
}
