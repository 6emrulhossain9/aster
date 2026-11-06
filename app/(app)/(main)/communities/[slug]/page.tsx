import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Lock,
  MessageCircle,
  PenLine,
  Pin,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TabLinks } from "@/components/ui/tab-links";
import { EmptyState } from "@/components/ui/empty-state";
import { JoinButton } from "@/components/communities/join-button";
import { ThreadComposer } from "@/components/communities/thread-composer";
import { FollowButton } from "@/components/people/follow-button";
import { PostCard } from "@/components/feed/post-card";
import {
  getCommunityBySlug,
  getFeed,
  getThreads,
  getUserView,
} from "@/lib/demo/queries";
import { getSessionUser, requireOnboardedUser } from "@/lib/session";
import {
  cn,
  formatCount,
  formatDate,
  formatRelativeTime,
  truncate,
} from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const viewer = await getSessionUser();
  const community = await getCommunityBySlug(slug, viewer?.id ?? "");
  return { title: community?.name ?? slug.replaceAll("-", " ") };
}

export default async function CommunityPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string; forum?: string }>;
}) {
  const user = await requireOnboardedUser();
  const { slug } = await params;
  const search = await searchParams;
  const community = await getCommunityBySlug(slug, user.id);
  if (!community) notFound();

  const tab = search.tab === "feed" || search.tab === "about" ? search.tab : "discussions";
  const activeForum = community.forums.find((forum) => forum.slug === search.forum);
  const [threads, posts, moderators] = await Promise.all([
    getThreads(community.id, user.id),
    getFeed(user.id, {
      communityId: community.id,
      includeComments: true,
      limit: 12,
    }),
    Promise.all(
      community.moderatorIds.map((id) => getUserView(user.id, id)),
    ),
  ]);

  const visibleThreads = activeForum
    ? threads.filter((thread) => thread.forum.id === activeForum.id)
    : threads;

  const tabItems = [
    { label: `Discussions ${threads.length}`, href: `/communities/${community.slug}` },
    { label: "Feed", href: `/communities/${community.slug}?tab=feed` },
    { label: "About", href: `/communities/${community.slug}?tab=about` },
  ];
  const activeTab =
    tab === "feed"
      ? tabItems[1].href
      : tab === "about"
        ? tabItems[2].href
        : tabItems[0].href;

  return (
    <div className="space-y-5">
      <Link
        href="/communities"
        className="inline-flex items-center gap-2 font-code text-[0.6rem] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" /> All rooms
      </Link>

      <header className="relative overflow-hidden rounded-3xl border border-line bg-card shadow-card">
        <div className="relative h-44 sm:h-52">
          <Image
            src={community.cover}
            alt={`${community.name} cover`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 720px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1d1711]/85 via-[#1d1711]/20 to-[#1d1711]/10" />
          <div className="absolute inset-x-4 top-3 flex items-center justify-between">
            <Badge tone="ink" className="border-white/10 bg-white/10 text-white backdrop-blur">
              {community.category}
            </Badge>
            {community.visibility === "private" ? (
              <span className="flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 font-code text-[0.54rem] uppercase tracking-[0.08em] text-white backdrop-blur">
                <Lock className="size-2.5" /> Private
              </span>
            ) : null}
          </div>
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div className="flex items-end gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-display text-xl text-white backdrop-blur">
                {community.icon}
              </span>
              <div>
                <h1 className="font-display text-[2.1rem] leading-none text-white sm:text-[2.5rem]">
                  {community.name}
                </h1>
                <p className="mt-1 text-xs text-white/75">{community.tagline}</p>
              </div>
            </div>
            <JoinButton
              communityId={community.id}
              initialJoined={community.joined}
              initialCount={community.memberCount}
              size="md"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <AvatarStack users={community.memberPreviews} size={24} max={3} />
            <p className="font-code text-[0.56rem] uppercase tracking-[0.08em] text-faint">
              {formatCount(community.memberCount)} members ·{" "}
              {formatCount(community.postCount)} posts · {community.forums.length} forums
            </p>
          </div>
          <div className="flex items-center gap-2">
            {community.isModerator ? (
              <Badge tone="sage">
                <ShieldCheck className="size-2.5" /> moderator
              </Badge>
            ) : null}
            {community.joined ? (
              <ThreadComposer
                communityId={community.id}
                communitySlug={community.slug}
                forums={community.forums}
                trigger={
                  <Button size="sm" variant="soft">
                    <PenLine className="size-3.5" /> New thread
                  </Button>
                }
              />
            ) : null}
          </div>
        </div>
      </header>

      <TabLinks items={tabItems} active={activeTab} ariaLabel="Community sections" />

      {tab === "discussions" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <Link
              href={`/communities/${community.slug}`}
              className={cn(
                "rounded-full border border-line px-3 py-1.5 font-code text-[0.58rem] uppercase tracking-[0.06em] text-muted transition-colors hover:border-line-strong hover:text-ink",
                !activeForum && "border-ink bg-ink text-paper hover:text-paper",
              )}
            >
              All forums
            </Link>
            {community.forums.map((forum) => (
              <Link
                key={forum.id}
                href={`/communities/${community.slug}?forum=${forum.slug}`}
                className={cn(
                  "rounded-full border border-line px-3 py-1.5 font-code text-[0.58rem] uppercase tracking-[0.06em] text-muted transition-colors hover:border-line-strong hover:text-ink",
                  activeForum?.id === forum.id &&
                    "border-ink bg-ink text-paper hover:text-paper",
                )}
              >
                {forum.name}
              </Link>
            ))}
          </div>

          <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
            {visibleThreads.length > 0 ? (
              visibleThreads.map((thread) => (
                <Link
                  key={thread.id}
                  href={`/communities/${community.slug}/threads/${thread.id}`}
                  className="group block border-b border-line last:border-b-0"
                >
                  <article className="flex gap-3 px-4 py-4 transition-colors group-hover:bg-surface/60 sm:px-5">
                    <Avatar
                      src={thread.author.avatar}
                      name={thread.author.name}
                      size={36}
                      className="mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {thread.pinned ? (
                          <Badge tone="gold">
                            <Pin className="size-2.5" /> pinned
                          </Badge>
                        ) : null}
                        <span className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">
                          {thread.forum.name}
                        </span>
                        {thread.solved ? <Badge tone="sage">solved</Badge> : null}
                      </div>
                      <h2 className="mt-1 text-[0.95rem] font-medium leading-snug text-ink group-hover:text-vermilion">
                        {thread.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                        {truncate(thread.body, 190)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-code text-[0.54rem] uppercase tracking-[0.06em] text-faint">
                        <span>{thread.author.name}</span>
                        <span>{formatRelativeTime(thread.lastActivityAt)} ago</span>
                        <span className="inline-flex items-center gap-1">
                          <MessageCircle className="size-3" /> {formatCount(thread.replyCount)}
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))
            ) : (
              <div className="p-4">
                <EmptyState
                  icon={<MessageCircle className="size-5" />}
                  title="No threads in this forum yet"
                  description={
                    community.joined
                      ? "Start the first one. A good question is enough."
                      : "Join the room to start a thread or reply to one."
                  }
                  action={
                    community.joined ? (
                      <ThreadComposer
                        communityId={community.id}
                        communitySlug={community.slug}
                        forums={community.forums}
                        trigger={
                          <Button>
                            <Plus className="size-4" /> Start a thread
                          </Button>
                        }
                      />
                    ) : (
                      <JoinButton
                        communityId={community.id}
                        initialJoined={community.joined}
                        initialCount={community.memberCount}
                      />
                    )
                  }
                />
              </div>
            )}
          </div>

          {community.joined ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3">
              <p className="text-xs text-muted">
                Have something longer to say? Threads are for the conversations worth keeping.
              </p>
              <ThreadComposer
                communityId={community.id}
                communitySlug={community.slug}
                forums={community.forums}
                trigger={
                  <Button size="sm">
                    <PenLine className="size-3.5" /> Start a thread
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3">
              <p className="text-xs text-muted">
                You&apos;re reading as a guest. Join to start threads and reply.
              </p>
              <JoinButton
                communityId={community.id}
                initialJoined={community.joined}
                initialCount={community.memberCount}
              />
            </div>
          )}
        </div>
      ) : null}

      {tab === "feed" ? (
        <div className="space-y-4">
          {community.joined ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3">
              <p className="text-xs text-muted">
                Share something with {community.name}. Posts are visible to members of this room.
              </p>
              <Button asChild size="sm">
                <Link href={`/compose?community=${community.slug}`}>
                  <PenLine className="size-3.5" /> Write a post
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3">
              <p className="text-xs text-muted">
                Join the room to post with its members.
              </p>
              <JoinButton
                communityId={community.id}
                initialJoined={community.joined}
                initialCount={community.memberCount}
              />
            </div>
          )}

          {posts.length > 0 ? (
            posts.map((post) => <PostCard key={post.id} post={post} viewerId={user.id} />)
          ) : (
            <EmptyState
              icon={<Users className="size-5" />}
              title="The room is quiet today"
              description={
                community.joined
                  ? "Be the first to share something. A small observation is a fine place to start."
                  : "Join this room to see and write posts with its members."
              }
              action={
                community.joined ? (
                  <Button asChild>
                    <Link href={`/compose?community=${community.slug}`}>
                      <PenLine className="size-4" /> Write the first post
                    </Link>
                  </Button>
                ) : (
                  <JoinButton
                    communityId={community.id}
                    initialJoined={community.joined}
                    initialCount={community.memberCount}
                  />
                )
              }
            />
          )}
        </div>
      ) : null}

      {tab === "about" ? (
        <div className="space-y-4">
          <section className="rounded-3xl border border-line bg-card p-5 shadow-card">
            <p className="eyebrow">About this room</p>
            <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">
              {community.description}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-4">
              <div>
                <dt className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">Members</dt>
                <dd className="mt-1 text-sm text-ink">{formatCount(community.memberCount)}</dd>
              </div>
              <div>
                <dt className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">Posts</dt>
                <dd className="mt-1 text-sm text-ink">{formatCount(community.postCount)}</dd>
              </div>
              <div>
                <dt className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">Founded</dt>
                <dd className="mt-1 flex items-center gap-1 text-sm text-ink">
                  <CalendarDays className="size-3.5 text-faint" />
                  {formatDate(community.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">Access</dt>
                <dd className="mt-1 flex items-center gap-1 text-sm capitalize text-ink">
                  <Lock className="size-3.5 text-faint" /> {community.visibility}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-3xl border border-line bg-card p-5 shadow-card">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-sage" />
              <h2 className="font-display text-2xl text-ink">Rules of the room</h2>
            </div>
            <ol className="mt-4 space-y-3">
              {community.rules.map((rule, index) => (
                <li key={rule} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span className="font-code text-[0.6rem] text-vermilion">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {rule}
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-3xl border border-line bg-card p-5 shadow-card">
            <h2 className="font-display text-2xl text-ink">The people holding the room</h2>
            <p className="mt-1 text-xs text-muted">
              Moderators keep the room kind and the conversation useful.
            </p>
            <div className="mt-4 divide-y divide-line">
              {moderators.filter(Boolean).map((moderator) =>
                moderator ? (
                  <div key={moderator.id} className="flex items-center gap-3 py-3">
                    <Link href={`/u/${moderator.handle}`} className="shrink-0">
                      <Avatar src={moderator.avatar} name={moderator.name} size={36} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/u/${moderator.handle}`}
                        className="text-sm font-medium text-ink hover:text-vermilion"
                      >
                        {moderator.name}
                      </Link>
                      <p className="font-code text-[0.56rem] text-faint">
                        @{moderator.handle} · moderator
                      </p>
                    </div>
                    <FollowButton
                      userId={moderator.id}
                      initialFollowing={moderator.isFollowing}
                      initialOrbit={moderator.isOrbit}
                      size="sm"
                      variant="soft"
                    />
                  </div>
                ) : null,
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-card p-5 shadow-card">
            <h2 className="font-display text-2xl text-ink">The forums</h2>
            <div className="mt-3 divide-y divide-line">
              {community.forums.map((forum) => (
                <Link
                  key={forum.id}
                  href={`/communities/${community.slug}?forum=${forum.slug}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:text-vermilion"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{forum.name}</p>
                    <p className="text-xs text-muted">{forum.description}</p>
                  </div>
                  <span className="font-code text-[0.56rem] text-faint">open →</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
