import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Hash, Search, Sparkles, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ChipLinks } from "@/components/ui/tab-links";
import { EmptyState } from "@/components/ui/empty-state";
import { FollowButton } from "@/components/people/follow-button";
import { PostCard } from "@/components/feed/post-card";
import { CommunityCard } from "@/components/communities/community-card";
import {
  getCommunities,
  getSearchResults,
  getSuggestedUsers,
  getTrends,
} from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import { formatCount } from "@/lib/utils";

export const metadata: Metadata = { title: "Explore" };

const TYPES = ["people", "posts", "communities", "tags"] as const;
type SearchType = (typeof TYPES)[number];

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const type: SearchType = TYPES.includes(params.type as SearchType)
    ? (params.type as SearchType)
    : "people";

  const [results, suggestions, communities, trends] = await Promise.all([
    query ? getSearchResults(user.id, query) : Promise.resolve(null),
    getSuggestedUsers(user.id, 6),
    getCommunities(user.id),
    getTrends(),
  ]);

  const tabHref = (nextType: SearchType) =>
    `/explore?q=${encodeURIComponent(query)}&type=${nextType}`;

  const resultCounts: Record<SearchType, number> = {
    people: results?.people.length ?? 0,
    posts: results?.posts.length ?? 0,
    communities: results?.communities.length ?? 0,
    tags: results?.tags.length ?? 0,
  };

  return (
    <div className="space-y-7">
      <header>
        <h1 className="font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
          Explore
        </h1>
      </header>

      <form action="/explore" role="search" className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-faint" />
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search people, posts, rooms, or topics"
          aria-label="Search Aster"
          autoFocus={false}
          className="h-12 w-full rounded-full bg-surface pl-11 pr-24 text-sm text-ink placeholder:text-faint transition-[background-color,box-shadow] focus:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion/20"
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-ink px-4 text-xs font-medium text-paper transition-opacity hover:opacity-90"
        >
          Search
        </button>
      </form>

      {!query ? (
        <>
          <section>
            <div className="mb-3 flex items-end justify-between">
              <h2 className="font-display text-2xl text-ink">Worth knowing</h2>
            </div>
            <div className="divide-y divide-line/60">
              {suggestions.map((person) => (
                <div key={person.id} className="flex items-start gap-3 py-4">
                  <Link href={`/u/${person.handle}`} className="shrink-0">
                    <Avatar src={person.avatar} name={person.name} size={48} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/u/${person.handle}`}
                        className="text-sm font-medium text-ink hover:text-vermilion"
                      >
                        {person.name}
                      </Link>
                      {person.verified ? <Badge tone="cobalt">verified</Badge> : null}
                    </div>
                    <p className="mt-0.5 font-code text-[0.58rem] text-faint">
                      @{person.handle} · {formatCount(person.followerCount)} followers
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                      {person.bio}
                    </p>
                    {person.mutualInterests.length > 0 ? (
                      <p className="mt-1 font-code text-[0.55rem] uppercase tracking-[0.06em] text-sage">
                        shared: {person.mutualInterests.slice(0, 3).join(" · ")}
                      </p>
                    ) : null}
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

          <section>
            <div className="mb-3 flex items-end justify-between">
              <h2 className="font-display text-2xl text-ink">Rooms</h2>
              <Link
                href="/communities"
                className="font-code text-[0.56rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
              >
                All rooms
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {communities.slice(0, 4).map((community) => (
                <CommunityCard key={community.id} community={community} compact />
              ))}
            </div>
          </section>

          <section className="border-t border-line/60 pt-5">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-vermilion" />
              <h2 className="font-display text-2xl text-ink">Topics</h2>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {trends.map((trend) => (
                <Link
                  key={trend.id}
                  href={`/explore?q=${encodeURIComponent(trend.label)}`}
                  className="group inline-flex items-center gap-2 rounded-full bg-surface/70 px-3.5 py-2 transition-colors hover:bg-surface"
                >
                  <Hash className="size-3 text-vermilion" />
                  <span className="text-xs font-medium text-ink">{trend.label}</span>
                  <span className="font-code text-[0.55rem] text-faint">
                    {formatCount(trend.posts)}
                  </span>
                  <ArrowUpRight className="size-3 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-vermilion" />
                </Link>
              ))}
            </div>
          </section>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/60 pb-1">
            <ChipLinks
              items={[
                { label: `People ${resultCounts.people}`, href: tabHref("people") },
                { label: `Posts ${resultCounts.posts}`, href: tabHref("posts") },
                { label: `Rooms ${resultCounts.communities}`, href: tabHref("communities") },
                { label: `Topics ${resultCounts.tags}`, href: tabHref("tags") },
              ]}
              active={tabHref(type)}
            />
            <p className="pb-1 font-code text-[0.56rem] uppercase tracking-[0.08em] text-faint">
              “{query}”
            </p>
          </div>

          {type === "people" ? (
            results && results.people.length > 0 ? (
              <div className="divide-y divide-line/60">
                {results.people.map((person) => (
                  <div key={person.id} className="flex items-start gap-3 py-4">
                    <Link href={`/u/${person.handle}`} className="shrink-0">
                      <Avatar src={person.avatar} name={person.name} size={48} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/u/${person.handle}`}
                          className="text-sm font-medium text-ink hover:text-vermilion"
                        >
                          {person.name}
                        </Link>
                        {person.verified ? <Badge tone="cobalt">verified</Badge> : null}
                      </div>
                      <p className="mt-0.5 font-code text-[0.58rem] text-faint">
                        @{person.handle} · {person.location || "somewhere on Aster"}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                        {person.bio}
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
            ) : (
              <EmptyState
                icon={<Users className="size-5" />}
                title="No people found"
                description="Try a handle, an interest, or a city."
              />
            )
          ) : null}

          {type === "posts" ? (
            results && results.posts.length > 0 ? (
              <div className="divide-y divide-line/60">
                {results.posts.map((post) => (
                  <PostCard key={post.id} post={post} viewerId={user.id} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Search className="size-5" />}
                title="No posts found"
                description="Try a broader topic or a trending tag."
              />
            )
          ) : null}

          {type === "communities" ? (
            results && results.communities.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {results.communities.map((community) => (
                  <CommunityCard key={community.id} community={community} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Users className="size-5" />}
                title="No rooms found"
                description="Try another category, or start a room of your own."
              />
            )
          ) : null}

          {type === "tags" ? (
            results && results.tags.length > 0 ? (
              <div className="divide-y divide-line/60">
                {results.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/explore?q=${encodeURIComponent(tag.label)}`}
                    className="flex items-center justify-between gap-4 py-3.5 hover:text-vermilion"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink">#{tag.label}</p>
                      <p className="mt-0.5 font-code text-[0.56rem] uppercase tracking-[0.06em] text-faint">
                        {tag.category}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 font-code text-[0.6rem] text-faint">
                      {formatCount(tag.posts)} posts
                      <ArrowUpRight className="size-3.5" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Hash className="size-5" />}
                title="No topics found"
                description="Try searching for a single word."
              />
            )
          ) : null}
        </>
      )}
    </div>
  );
}
