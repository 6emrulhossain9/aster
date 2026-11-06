"use client";

import Link from "next/link";
import * as React from "react";
import { Bookmark, Heart, MessageCircle, Repeat2, Share2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import {
  toggleBookmarkAction,
  toggleLikeAction,
  toggleRepostAction,
} from "@/lib/actions/social";
import { cn, formatCount } from "@/lib/utils";

function ActionButton({
  active,
  onClick,
  label,
  count,
  children,
  className,
  disabled,
}: {
  active?: boolean;
  onClick?: () => void;
  label: string;
  count?: number;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "group inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-muted transition-colors hover:bg-surface hover:text-ink disabled:opacity-60",
        active && "text-vermilion hover:text-vermilion",
        className,
      )}
    >
      {children}
      {typeof count === "number" ? (
        <span className="font-code text-[0.62rem] tabular-nums">
          {formatCount(count)}
        </span>
      ) : null}
    </button>
  );
}

export function PostActions({
  postId,
  liked,
  likeCount,
  reposted,
  repostCount,
  bookmarked,
  commentCount,
  commentHref,
}: {
  postId: string;
  liked: boolean;
  likeCount: number;
  reposted: boolean;
  repostCount: number;
  bookmarked: boolean;
  commentCount: number;
  commentHref: string;
}) {
  const [state, setState] = React.useState({ liked, likeCount, reposted, repostCount, bookmarked });
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();

  const refresh = (fn: () => void) => {
    startTransition(fn);
  };

  const onLike = () => {
    const wasLiked = state.liked;
    setState((current) => ({
      ...current,
      liked: !wasLiked,
      likeCount: current.likeCount + (wasLiked ? -1 : 1),
    }));
    refresh(async () => {
      const result = await toggleLikeAction(postId);
      if (!result.ok) {
        setState((current) => ({
          ...current,
          liked: wasLiked,
          likeCount: current.likeCount + (wasLiked ? 1 : -1),
        }));
        toast({ title: "Could not like this post", description: result.error, tone: "error" });
        return;
      }
      setState((current) => ({
        ...current,
        liked: result.liked,
        likeCount: result.count,
      }));
    });
  };

  const onRepost = () => {
    const wasReposted = state.reposted;
    setState((current) => ({
      ...current,
      reposted: !wasReposted,
      repostCount: current.repostCount + (wasReposted ? -1 : 1),
    }));
    refresh(async () => {
      const result = await toggleRepostAction(postId);
      if (!result.ok) {
        setState((current) => ({
          ...current,
          reposted: wasReposted,
          repostCount: current.repostCount + (wasReposted ? 1 : -1),
        }));
        toast({ title: "Could not repost", description: result.error, tone: "error" });
        return;
      }
      setState((current) => ({
        ...current,
        reposted: result.reposted,
        repostCount: result.count,
      }));
      toast({
        title: result.reposted ? "Shared with your followers" : "Repost removed",
        tone: "success",
      });
    });
  };

  const onBookmark = () => {
    const wasBookmarked = state.bookmarked;
    setState((current) => ({ ...current, bookmarked: !wasBookmarked }));
    refresh(async () => {
      const result = await toggleBookmarkAction(postId);
      if (!result.ok) {
        setState((current) => ({ ...current, bookmarked: wasBookmarked }));
        toast({ title: "Could not save this post", description: result.error, tone: "error" });
        return;
      }
      setState((current) => ({ ...current, bookmarked: result.bookmarked }));
      toast({
        title: result.bookmarked ? "Saved to your bookmarks" : "Removed from bookmarks",
        description: result.bookmarked
          ? "Find it under Bookmarks. You can file it into a collection there."
          : undefined,
        tone: "success",
      });
    });
  };

  const onShare = async () => {
    const url = `${window.location.origin}/post/${postId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "A post on Aster", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied", description: "The post is ready to share.", tone: "success" });
    } catch {
      toast({ title: "Could not share", description: "Copy the address from your browser instead.", tone: "error" });
    }
  };

  return (
    <div className="flex items-center justify-between border-t border-line/70 px-3 py-1.5">
      <Link
        href={commentHref}
        className="inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-muted transition-colors hover:bg-surface hover:text-ink"
        aria-label={`View ${formatCount(commentCount)} comments`}
      >
        <MessageCircle className="size-[17px]" strokeWidth={1.7} />
        <span className="font-code text-[0.62rem] tabular-nums">
          {formatCount(commentCount)}
        </span>
      </Link>
      <ActionButton
        active={state.reposted}
        onClick={onRepost}
        label={state.reposted ? "Undo repost" : "Repost"}
        count={state.repostCount}
        disabled={pending}
      >
        <Repeat2 className={cn("size-[18px]", state.reposted && "text-sage")} strokeWidth={1.7} />
      </ActionButton>
      <ActionButton
        active={state.liked}
        onClick={onLike}
        label={state.liked ? "Unlike post" : "Like post"}
        count={state.likeCount}
        disabled={pending}
      >
        <Heart
          className={cn("size-[18px] transition-transform", state.liked && "scale-110 fill-current")}
          strokeWidth={1.7}
        />
      </ActionButton>
      <ActionButton
        active={state.bookmarked}
        onClick={onBookmark}
        label={state.bookmarked ? "Remove bookmark" : "Save to bookmarks"}
        disabled={pending}
      >
        <Bookmark
          className={cn("size-[18px]", state.bookmarked && "fill-current")}
          strokeWidth={1.7}
        />
      </ActionButton>
      <ActionButton onClick={onShare} label="Share post">
        <Share2 className="size-[17px]" strokeWidth={1.7} />
      </ActionButton>
    </div>
  );
}
