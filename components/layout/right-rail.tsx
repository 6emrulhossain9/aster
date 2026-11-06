import Link from "next/link";
import { ArrowUpRight, Search, TrendingUp } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { FollowButton } from "@/components/people/follow-button";
import { getNowUsers, getSuggestedUsers, getTrends } from "@/lib/demo/queries";
import { formatCount } from "@/lib/utils";

export async function RightRail({ viewerId }: { viewerId: string }) {
  const [trends, people, nowUsers] = await Promise.all([
    getTrends(),
    getSuggestedUsers(viewerId, 3),
    getNowUsers(viewerId, 3),
  ]);

  return (
    <aside
      aria-label="Discover"
      className="hidden xl:block"
    >
      <div className="sticky top-8 space-y-4 pb-10">
        <form action="/explore" role="search" className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            name="q"
            placeholder="Search people, posts, rooms"
            aria-label="Search Aster"
            className="h-10 w-full rounded-full border border-line bg-card pl-10 pr-4 text-sm text-ink placeholder:text-faint transition-colors focus:border-vermilion focus:outline-none focus-visible:ring-4 focus-visible:ring-vermilion/10"
          />
        </form>

        {nowUsers.length > 0 ? (
          <section className="overflow-hidden rounded-2xl border border-transparent bg-[#241f18] text-[#f7f0e3] shadow-card">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#f0a07f] opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-[#e26c49]" />
                </span>
                <span className="font-code text-[0.6rem] uppercase tracking-[0.16em] text-[#d9cbb7]">
                  Now on Aster
                </span>
              </div>
              <span className="font-code text-[0.55rem] uppercase tracking-[0.1em] text-[#9b8d7a]">
                this moment
              </span>
            </div>
            <div className="divide-y divide-white/10">
              {nowUsers.map((person) => (
                <Link
                  key={person.id}
                  href={`/u/${person.handle}`}
                  className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/5"
                >
                  <Avatar src={person.avatar} name={person.name} size={36} />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      {person.now?.emoji} {person.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-[#c5b7a3]">
                      {person.now?.text}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
            <p className="border-t border-white/10 px-4 py-2.5 font-code text-[0.55rem] uppercase tracking-[0.12em] text-[#8f816e]">
              Statuses fade in a few hours
            </p>
          </section>
        ) : null}

        <section className="rounded-2xl border border-line bg-card/60 p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink">In the air</h2>
            <TrendingUp className="size-4 text-faint" />
          </div>
          <ol className="mt-2 divide-y divide-line/70">
            {trends.slice(0, 4).map((trend, index) => (
              <li key={trend.id}>
                <Link
                  href={`/explore?q=${encodeURIComponent(trend.label)}`}
                  className="group flex items-start gap-3 py-2.5"
                >
                  <span className="mt-0.5 w-4 font-code text-[0.6rem] text-faint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink group-hover:text-vermilion">
                      #{trend.label}
                    </span>
                    <span className="mt-0.5 block font-code text-[0.58rem] uppercase tracking-[0.08em] text-faint">
                      {trend.category} · {formatCount(trend.posts)} posts
                    </span>
                  </span>
                  <span className="flex items-center gap-0.5 font-code text-[0.6rem] text-sage">
                    <ArrowUpRight className="size-3" />
                    {trend.delta}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-line bg-card/60 p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink">Worth knowing</h2>
            <Link
              href="/explore"
              className="font-code text-[0.58rem] uppercase tracking-[0.1em] text-cobalt hover:underline"
            >
              Explore all
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {people.map((person) => (
              <div key={person.id} className="flex items-center gap-2.5">
                <Link href={`/u/${person.handle}`} className="shrink-0">
                  <Avatar src={person.avatar} name={person.name} size={38} />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/u/${person.handle}`}
                    className="block truncate text-sm font-medium text-ink hover:text-vermilion"
                  >
                    {person.name}
                  </Link>
                  <p className="truncate font-code text-[0.58rem] text-faint">
                    {person.mutualInterests.length > 0
                      ? `${person.mutualInterests.slice(0, 2).join(" · ")}`
                      : `${formatCount(person.followerCount)} followers`}
                  </p>
                </div>
                <FollowButton
                  userId={person.id}
                  initialFollowing={person.isFollowing}
                  initialOrbit={person.isOrbit}
                  size="sm"
                  variant="soft"
                />
              </div>
            ))}
          </div>
        </section>

        <p className="px-2 font-code text-[0.55rem] uppercase leading-relaxed tracking-[0.1em] text-faint">
          Aster · a quieter social world
          <br />© 2026 · made with care
        </p>
      </div>
    </aside>
  );
}
