import Link from "next/link";
import {
  BadgeCheck,
  Globe2,
  Lock,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { PostActions } from "@/components/feed/post-actions";
import { PostMedia } from "@/components/feed/post-media";
import { PostMenu } from "@/components/feed/post-menu";
import { PollCard } from "@/components/feed/poll-card";
import type { PostView } from "@/lib/types";
import { cn, formatCount, formatRelativeTime, truncate } from "@/lib/utils";

export function PostCard({
  post,
  viewerId,
  detail = false,
  className,
}: {
  post: PostView;
  viewerId: string;
  detail?: boolean;
  className?: string;
}) {
  const isOwn = post.authorId === viewerId;
  const textOnly = post.media.length === 0 && !post.poll;
  const audience =
    post.visibility === "close"
      ? { icon: Lock, label: "Orbit only" }
      : post.visibility === "followers"
        ? { icon: Users, label: "Followers" }
        : post.visibility === "community" && post.community
          ? { icon: Users, label: post.community.name }
          : null;

  return (
    <article
      className={cn(
        "overflow-hidden rounded-3xl border border-line bg-card shadow-card transition-colors",
        detail && "shadow-none",
        className,
      )}
    >
      <div className="flex items-start gap-3 px-4 pt-4">
        <Link href={`/u/${post.author.handle}`} className="shrink-0">
          <Avatar
            src={post.author.avatar}
            name={post.author.name}
            size={42}
            orbit={post.author.isOrbit}
          />
        </Link>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/u/${post.author.handle}`}
              className="truncate text-[0.92rem] font-medium text-ink hover:text-vermilion"
            >
              {post.author.name}
            </Link>
            {post.author.verified ? (
              <BadgeCheck
                className="size-3.5 shrink-0 text-cobalt"
                strokeWidth={2.3}
                aria-label="Verified"
              />
            ) : null}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 font-code text-[0.6rem] uppercase tracking-[0.06em] text-faint">
            <span className="truncate">@{post.author.handle}</span>
            <span aria-hidden>·</span>
            <time dateTime={post.createdAt}>
              {formatRelativeTime(post.createdAt)}
            </time>
            {audience ? (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <audience.icon className="size-2.5" />
                  <span className="normal-case tracking-normal">{audience.label}</span>
                </span>
              </>
            ) : null}
          </div>
        </div>
        <PostMenu
          postId={post.id}
          authorHandle={post.author.handle}
          isOwn={isOwn}
          redirectAfterDelete={detail}
        />
      </div>

      <div className="px-4 pb-3 pt-3">
        {post.community ? (
          <Link
            href={`/communities/${post.community.slug}`}
            className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 font-code text-[0.56rem] uppercase tracking-[0.08em] text-muted transition-colors hover:text-vermilion"
          >
            <Users className="size-3" />
            {post.community.name}
          </Link>
        ) : null}
        {post.body ? (
          <div
            className={cn(
              "whitespace-pre-line text-pretty text-ink",
              textOnly && !detail
                ? "font-display text-[1.55rem] leading-[1.28]"
                : detail
                  ? "text-[1.02rem] leading-[1.7]"
                  : "text-[0.94rem] leading-[1.65]",
            )}
          >
            {post.body}
          </div>
        ) : null}

        {post.media.length > 0 ? <PostMedia media={post.media} /> : null}
        {post.poll ? (
          <div className="mt-3.5">
            <PollCard postId={post.id} poll={post.poll} initialVote={post.pollVote} />
          </div>
        ) : null}

        {post.tags.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-x-2.5 gap-y-1">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/explore?q=${encodeURIComponent(tag)}`}
                className="font-code text-[0.6rem] lowercase tracking-[0.04em] text-faint transition-colors hover:text-vermilion"
              >
                #{tag}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {!detail && post.comments.length > 0 ? (
        <div className="mx-4 mb-3 border-t border-line/70 pt-3">
          <div className="space-y-2">
            {post.comments.slice(0, 2).map((comment) => (
              <div key={comment.id} className="flex gap-2">
                <Link href={`/u/${comment.author.handle}`} className="mt-0.5 shrink-0">
                  <Avatar
                    src={comment.author.avatar}
                    name={comment.author.name}
                    size={22}
                  />
                </Link>
                <p className="min-w-0 text-[0.78rem] leading-relaxed text-muted">
                  <Link
                    href={`/u/${comment.author.handle}`}
                    className="font-medium text-ink hover:text-vermilion"
                  >
                    {comment.author.name}
                  </Link>{" "}
                  {truncate(comment.body, 150)}
                </p>
              </div>
            ))}
          </div>
          {post.commentCount > post.comments.length ? (
            <Link
              href={`/post/${post.id}#comments`}
              className="mt-2.5 inline-block font-code text-[0.6rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
            >
              Open conversation · {formatCount(post.commentCount)}
            </Link>
          ) : post.comments.length > 2 ? (
            <Link
              href={`/post/${post.id}#comments`}
              className="mt-2.5 inline-block font-code text-[0.6rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
            >
              View all comments
            </Link>
          ) : null}
        </div>
      ) : !detail && post.commentCount > 0 ? (
        <div className="mx-4 mb-3 border-t border-line/70 pt-3">
          <Link
            href={`/post/${post.id}#comments`}
            className="font-code text-[0.6rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
          >
            Join {formatCount(post.commentCount)} people in the comments
          </Link>
        </div>
      ) : null}

      <PostActions
        postId={post.id}
        liked={post.liked}
        likeCount={post.likeCount}
        reposted={post.reposted}
        repostCount={post.repostCount}
        bookmarked={post.bookmarked}
        commentCount={post.commentCount}
        commentHref={`/post/${post.id}#comments`}
      />
      {post.editedAt ? (
        <p className="px-4 pb-2 text-right font-code text-[0.52rem] text-faint">
          edited {formatRelativeTime(post.editedAt)}
        </p>
      ) : null}
    </article>
  );
}

export function MiniPostCard({
  post,
  viewerId,
}: {
  post: PostView;
  viewerId: string;
}) {
  return (
    <PostCard
      post={post}
      viewerId={viewerId}
      className="[&_article]:shadow-none"
    />
  );
}

export function VisibilityNote({ visibility }: { visibility: PostView["visibility"] }) {
  const labels = {
    public: { icon: Globe2, copy: "Anyone on Aster" },
    followers: { icon: Users, copy: "Your followers" },
    close: { icon: Lock, copy: "Your orbit only" },
    community: { icon: Users, copy: "Community members" },
  } as const;
  const item = labels[visibility];
  const Icon = item.icon;
  return (
    <span className="inline-flex items-center gap-1.5 font-code text-[0.58rem] uppercase tracking-[0.1em] text-faint">
      <Icon className="size-3" />
      {item.copy}
    </span>
  );
}
