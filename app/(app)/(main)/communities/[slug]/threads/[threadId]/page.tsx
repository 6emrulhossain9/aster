import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  MessageCircle,
  Pin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FollowButton } from "@/components/people/follow-button";
import { JoinButton } from "@/components/communities/join-button";
import { ThreadActions } from "@/components/communities/thread-actions";
import { ThreadReplyForm } from "@/components/communities/thread-reply-form";
import { ThreadReplyLikeButton } from "@/components/communities/thread-reply-like-button";
import {
  getCommunityBySlug,
  getThread,
  getThreads,
} from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import { formatCount, formatRelativeTime } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ threadId: string }>;
}): Promise<Metadata> {
  const user = await requireOnboardedUser();
  const { threadId } = await params;
  const thread = await getThread(threadId, user.id);
  if (!thread) return { title: "Thread not found" };
  return {
    title: thread.title,
    description: thread.body.slice(0, 160),
  };
}

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ slug: string; threadId: string }>;
}) {
  const user = await requireOnboardedUser();
  const { slug, threadId } = await params;
  const [thread, community] = await Promise.all([
    getThread(threadId, user.id),
    getCommunityBySlug(slug, user.id),
  ]);

  if (!thread || !community || thread.community.id !== community.id) notFound();

  const related = (await getThreads(community.id, user.id))
    .filter((item) => item.id !== thread.id)
    .slice(0, 3);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/communities/${community.slug}?forum=${thread.forum.slug}`}
          className="inline-flex items-center gap-2 font-code text-[0.6rem] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" /> Back to {community.name}
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-code text-[0.56rem] uppercase tracking-[0.08em] text-faint">
            {thread.forum.name}
          </span>
          <ThreadActions threadId={thread.id} />
        </div>
      </div>

      <article className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
        <header className="border-b border-line px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {thread.pinned ? (
              <Badge tone="gold">
                <Pin className="size-2.5" /> pinned
              </Badge>
            ) : null}
            {thread.solved ? <Badge tone="sage">solved</Badge> : null}
            <Badge>{thread.forum.name}</Badge>
          </div>
          <h1 className="mt-3 max-w-[24ch] text-balance font-display text-[2.2rem] leading-[1.02] text-ink sm:text-[2.65rem]">
            {thread.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href={`/u/${thread.author.handle}`} className="shrink-0">
                <Avatar
                  src={thread.author.avatar}
                  name={thread.author.name}
                  size={42}
                  orbit={thread.author.isOrbit}
                />
              </Link>
              <div>
                <Link
                  href={`/u/${thread.author.handle}`}
                  className="text-sm font-medium text-ink hover:text-vermilion"
                >
                  {thread.author.name}
                </Link>
                <p className="mt-0.5 font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint">
                  @{thread.author.handle} · {formatRelativeTime(thread.createdAt)} ago
                </p>
              </div>
              {thread.authorId !== user.id ? (
                <FollowButton
                  userId={thread.author.id}
                  initialFollowing={thread.author.isFollowing}
                  initialOrbit={thread.author.isOrbit}
                  variant="soft"
                  size="sm"
                />
              ) : null}
            </div>
            <div className="flex items-center gap-4 font-code text-[0.58rem] uppercase tracking-[0.08em] text-faint">
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="size-3.5" />
                {formatCount(thread.replyCount)} replies
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-3.5" />
                {formatCount(thread.views)} views
              </span>
            </div>
          </div>
        </header>
        <div className="px-5 py-6 sm:px-6">
          <div className="prose-editorial whitespace-pre-line">{thread.body}</div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface/50 px-5 py-3.5 sm:px-6">
          <Link
            href={`/communities/${community.slug}`}
            className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink"
          >
            <Users className="size-3.5 text-sage" />
            {community.name} · {formatCount(community.memberCount)} members
          </Link>
          {community.isModerator ? (
            <Badge tone="sage">
              <ShieldCheck className="size-2.5" /> moderator
            </Badge>
          ) : community.joined ? (
            <Badge tone="sage">member</Badge>
          ) : (
            <JoinButton
              communityId={community.id}
              initialJoined={community.joined}
              initialCount={community.memberCount}
              size="sm"
            />
          )}
        </div>
      </article>

      <section aria-label="Replies" className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">The conversation</p>
            <h2 className="mt-1 font-display text-2xl text-ink">
              {formatCount(thread.replyCount)} replies
            </h2>
          </div>
          <span className="text-right font-code text-[0.55rem] uppercase leading-relaxed tracking-[0.08em] text-faint">
            {thread.replies.length < thread.replyCount
              ? `showing ${thread.replies.length} of ${formatCount(thread.replyCount)} replies`
              : "oldest first"}
          </span>
        </div>

        {thread.replies.length > 0 ? (
          <div className="mt-5 divide-y divide-line/70 border-t border-line/70">
            {thread.replies.map((reply) => (
              <div key={reply.id} className="flex gap-3 py-4">
                <Link href={`/u/${reply.author.handle}`} className="shrink-0">
                  <Avatar
                    src={reply.author.avatar}
                    name={reply.author.name}
                    size={34}
                    orbit={reply.author.isOrbit}
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <Link
                      href={`/u/${reply.author.handle}`}
                      className="text-[0.84rem] font-medium text-ink hover:text-vermilion"
                    >
                      {reply.author.name}
                    </Link>
                    <span className="font-code text-[0.55rem] uppercase tracking-[0.06em] text-faint">
                      @{reply.author.handle} · {formatRelativeTime(reply.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[0.9rem] leading-relaxed text-muted">
                    {reply.body}
                  </p>
                  <div className="mt-2.5">
                    <ThreadReplyLikeButton
                      replyId={reply.id}
                      initialLiked={reply.liked}
                      initialCount={reply.likeCount}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState
              icon={<MessageCircle className="size-5" />}
              title="No replies yet"
              description="Be the first to add something useful, curious, or kind."
              className="border-line py-10"
            />
          </div>
        )}

        <div className="mt-5 border-t border-line pt-5">
          {community.joined ? (
            <ThreadReplyForm
              threadId={thread.id}
              viewer={{ name: user.name, avatar: user.avatar }}
            />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/60 px-4 py-3">
              <p className="text-xs leading-relaxed text-muted">
                Join {community.name} to reply and take part in the room.
              </p>
              <JoinButton
                communityId={community.id}
                initialJoined={community.joined}
                initialCount={community.memberCount}
              />
            </div>
          )}
        </div>
      </section>

      {related.length > 0 ? (
        <section className="rounded-3xl border border-line bg-surface/50 p-4 sm:p-5">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl text-ink">More from the room</h2>
            <Link
              href={`/communities/${community.slug}`}
              className="font-code text-[0.56rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
            >
              All threads
            </Link>
          </div>
          <div className="mt-3 divide-y divide-line">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/communities/${community.slug}/threads/${item.id}`}
                className="group flex items-start justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-snug text-ink group-hover:text-vermilion">
                    {item.title}
                  </p>
                  <p className="mt-0.5 font-code text-[0.54rem] uppercase tracking-[0.07em] text-faint">
                    {item.forum.name} · {formatCount(item.replyCount)} replies
                  </p>
                </div>
                <span className="shrink-0 font-code text-[0.55rem] text-faint">
                  {formatRelativeTime(item.lastActivityAt)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="flex justify-center pb-4">
        <Button asChild variant="outline" size="sm">
          <Link href={`/communities/${community.slug}`}>
            <ArrowLeft className="size-3.5" /> Back to {community.name}
          </Link>
        </Button>
      </div>
    </div>
  );
}
