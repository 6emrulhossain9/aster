"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Flag,
  Heart,
  Link2,
  MessageCircle,
  MoreHorizontal,
  Music2,
  Share2,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CommentForm } from "@/components/feed/comment-form";
import { CommentLikeButton } from "@/components/feed/comment-like-button";
import { ReportDialog } from "@/components/feed/report-dialog";
import { FollowButton } from "@/components/people/follow-button";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { useToast } from "@/components/ui/toast";
import {
  toggleReelLikeAction,
  toggleReelSaveAction,
} from "@/lib/actions/social";
import type { CommentView, ReelView, UserView } from "@/lib/types";
import { cn, formatCount, formatRelativeTime } from "@/lib/utils";

type Engagement = { liked: boolean; likeCount: number; saved: boolean; saveCount: number };

export function ReelExperience({
  reels,
  comments,
  viewer,
}: {
  reels: ReelView[];
  comments: Record<string, CommentView[]>;
  viewer: UserView;
}) {
  const [index, setIndex] = React.useState(0);
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [engagement, setEngagement] = React.useState<Record<string, Engagement>>(
    () =>
      Object.fromEntries(
        reels.map((reel) => [
          reel.id,
          {
            liked: reel.liked,
            likeCount: reel.likeCount,
            saved: reel.saved,
            saveCount: reel.saveCount,
          },
        ]),
      ),
  );
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const reel = reels[index];

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
      if (event.key === "ArrowLeft") setIndex((current) => Math.max(0, current - 1));
      if (event.key === "ArrowRight")
        setIndex((current) => Math.min(reels.length - 1, current + 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reels.length]);

  if (!reel) {
    return (
      <div className="rounded-3xl border border-dashed border-line-strong bg-surface/50 px-6 py-16 text-center">
        <p className="font-display text-3xl text-ink">The shelf is empty.</p>
        <p className="mt-2 text-sm text-muted">Share the first reel and give us something to watch.</p>
      </div>
    );
  }

  const state = engagement[reel.id];
  const reelComments = comments[reel.id] ?? [];

  const toggleLike = () => {
    const previous = state;
    setEngagement((current) => ({
      ...current,
      [reel.id]: {
        ...previous,
        liked: !previous.liked,
        likeCount: previous.likeCount + (previous.liked ? -1 : 1),
      },
    }));
    startTransition(async () => {
      const result = await toggleReelLikeAction(reel.id);
      if (!result.ok) {
        setEngagement((current) => ({ ...current, [reel.id]: previous }));
        toast({ title: "Could not update like", description: result.error, tone: "error" });
        return;
      }
      setEngagement((current) => ({
        ...current,
        [reel.id]: { ...previous, liked: result.liked, likeCount: result.count },
      }));
    });
  };

  const toggleSave = () => {
    const previous = state;
    setEngagement((current) => ({
      ...current,
      [reel.id]: {
        ...previous,
        saved: !previous.saved,
        saveCount: previous.saveCount + (previous.saved ? -1 : 1),
      },
    }));
    startTransition(async () => {
      const result = await toggleReelSaveAction(reel.id);
      if (!result.ok) {
        setEngagement((current) => ({ ...current, [reel.id]: previous }));
        toast({ title: "Could not save reel", description: result.error, tone: "error" });
        return;
      }
      setEngagement((current) => ({
        ...current,
        [reel.id]: { ...previous, saved: result.saved, saveCount: result.count },
      }));
      toast({
        title: result.saved ? "Reel saved" : "Reel removed from saved",
        tone: "success",
      });
    });
  };

  const share = async () => {
    const url = `${window.location.origin}/reels#${reel.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `A reel by ${reel.author.name} on Aster`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied", tone: "success" });
    } catch {
      toast({ title: "Could not share this reel", tone: "error" });
    }
  };

  return (
    <div className="overflow-hidden rounded-[2rem] border border-line bg-card shadow-card">
      <div className="grid lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div className="relative flex flex-col bg-[#14110e]">
          <div className="relative mx-auto aspect-[9/16] max-h-[72vh] w-full overflow-hidden">
            <video
              key={reel.id}
              src={reel.videoUrl}
              poster={reel.poster}
              controls
              playsInline
              autoPlay
              muted
              loop
              className="size-full object-cover"
              aria-label={`Reel by ${reel.author.name}: ${reel.caption}`}
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent" />
            <div className="absolute left-3 top-3">
              <Badge tone="ink" className="border-white/10 bg-black/30 text-white backdrop-blur">
                <Music2 className="size-2.5" /> {reel.audioLabel}
              </Badge>
            </div>
            <span className="absolute right-3 top-3 rounded-full bg-black/30 px-2.5 py-1 font-code text-[0.52rem] uppercase tracking-[0.1em] text-white/80 backdrop-blur">
              {index + 1} / {reels.length}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-white/80">
            <button
              type="button"
              onClick={() => setIndex((current) => Math.max(0, current - 1))}
              disabled={index === 0}
              className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs transition-colors hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronLeft className="size-4" /> Previous
            </button>
            <div className="flex gap-1">
              {reels.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(itemIndex)}
                  aria-label={`Show reel ${itemIndex + 1}`}
                  aria-current={itemIndex === index ? "true" : undefined}
                  className={cn(
                    "h-1 rounded-full transition-all",
                    itemIndex === index ? "w-5 bg-white" : "w-1 bg-white/35 hover:bg-white/60",
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIndex((current) => Math.min(reels.length - 1, current + 1))}
              disabled={index === reels.length - 1}
              className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs transition-colors hover:bg-white/10 disabled:opacity-30"
            >
              Next <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex min-h-[420px] flex-col">
          <div className="flex items-start gap-3 border-b border-line px-4 py-4 sm:px-5">
            <Link href={`/u/${reel.author.handle}`} className="shrink-0">
              <Avatar
                src={reel.author.avatar}
                name={reel.author.name}
                size={42}
                orbit={reel.author.isOrbit}
              />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/u/${reel.author.handle}`}
                  className="text-sm font-medium text-ink hover:text-vermilion"
                >
                  {reel.author.name}
                </Link>
                {reel.author.verified ? <Badge tone="cobalt">verified</Badge> : null}
              </div>
              <p className="mt-0.5 font-code text-[0.56rem] uppercase tracking-[0.07em] text-faint">
                @{reel.author.handle} · {formatRelativeTime(reel.createdAt)} ago
              </p>
            </div>
            {reel.authorId !== viewer.id ? (
              <FollowButton
                userId={reel.author.id}
                initialFollowing={reel.author.isFollowing}
                initialOrbit={reel.author.isOrbit}
                size="sm"
                variant="soft"
              />
            ) : null}
            <Dropdown>
              <DropdownTrigger asChild>
                <button
                  type="button"
                  className="flex size-8 items-center justify-center rounded-full text-faint hover:bg-surface hover:text-ink"
                  aria-label="Reel options"
                >
                  <MoreHorizontal className="size-4" />
                </button>
              </DropdownTrigger>
              <DropdownContent>
                <DropdownItem onSelect={() => setReportOpen(true)}>
                  <Flag className="size-3.5" /> Report reel
                </DropdownItem>
                <DropdownItem onSelect={() => void share()}>
                  <Link2 className="size-3.5" /> Copy link
                </DropdownItem>
              </DropdownContent>
            </Dropdown>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
            <p className="text-[0.95rem] leading-relaxed text-ink">{reel.caption}</p>
            <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1">
              {reel.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?q=${encodeURIComponent(tag)}`}
                  className="font-code text-[0.6rem] lowercase text-faint hover:text-vermilion"
                >
                  #{tag}
                </Link>
              ))}
            </div>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 font-code text-[0.55rem] uppercase tracking-[0.06em] text-muted">
              <Music2 className="size-3 text-sage" /> {reel.audioLabel}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-1 border-t border-line pt-4">
              <button
                type="button"
                onClick={toggleLike}
                disabled={pending}
                aria-pressed={state.liked}
                aria-label={state.liked ? "Unlike reel" : "Like reel"}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs text-muted transition-colors hover:bg-surface",
                  state.liked && "text-vermilion",
                )}
              >
                <Heart className={cn("size-4", state.liked && "fill-current")} />
                {formatCount(state.likeCount)}
              </button>
              <button
                type="button"
                onClick={() => setPanelOpen((open) => !open)}
                aria-expanded={panelOpen}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs text-muted transition-colors hover:bg-surface"
              >
                <MessageCircle className="size-4" />
                {formatCount(reel.commentCount)}
              </button>
              <button
                type="button"
                onClick={toggleSave}
                disabled={pending}
                aria-pressed={state.saved}
                aria-label={state.saved ? "Remove saved reel" : "Save reel"}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs text-muted transition-colors hover:bg-surface",
                  state.saved && "text-cobalt",
                )}
              >
                <Bookmark className={cn("size-4", state.saved && "fill-current")} />
                {formatCount(state.saveCount)}
              </button>
              <button
                type="button"
                onClick={() => void share()}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs text-muted transition-colors hover:bg-surface"
              >
                <Share2 className="size-4" />
                Share
              </button>
            </div>

            {panelOpen ? (
              <div className="mt-4 rounded-2xl border border-line bg-surface/50 p-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-xl text-ink">
                      {formatCount(reel.commentCount)} comments
                    </h2>
                    {reelComments.length < reel.commentCount ? (
                      <p className="mt-0.5 font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
                        Latest {reelComments.length} of {formatCount(reel.commentCount)} in this preview
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPanelOpen(false)}
                    className="font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint hover:text-ink"
                  >
                    Close
                  </button>
                </div>
                <CommentForm
                  targetType="reel"
                  targetId={reel.id}
                  viewer={{ name: viewer.name, avatar: viewer.avatar }}
                  className="mt-3"
                  placeholder="Add a thought…"
                />
                <div className="mt-3 max-h-64 divide-y divide-line/70 overflow-y-auto border-t border-line/70">
                  {reelComments.length > 0 ? (
                    reelComments.map((comment) => (
                      <ReelComment key={comment.id} comment={comment} />
                    ))
                  ) : (
                    <p className="py-4 text-xs leading-relaxed text-muted">
                      No comments yet. Say the first true thing.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPanelOpen(true)}
                className="mt-4 flex w-full items-center justify-between rounded-2xl border border-line bg-surface/60 px-4 py-3 text-left transition-colors hover:border-line-strong"
              >
                <span className="text-xs text-muted">
                  {reelComments.length > 0
                    ? `${reelComments[0].author.name}: ${reelComments[0].body}`
                    : "Be the first to comment."}
                </span>
                <span className="shrink-0 font-code text-[0.55rem] uppercase tracking-[0.08em] text-cobalt">
                  Open {formatCount(reel.commentCount)}
                </span>
              </button>
            )}
          </div>

          <div className="border-t border-line bg-surface/40 px-4 py-3 sm:px-5">
            <Link
              href={`/u/${reel.author.handle}`}
              className="inline-flex items-center gap-1.5 font-code text-[0.55rem] uppercase tracking-[0.08em] text-muted hover:text-vermilion"
            >
              See more from @{reel.author.handle}
            </Link>
          </div>
        </div>
      </div>

      <ReportDialog
        targetType="reel"
        targetId={reel.id}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </div>
  );
}

function ReelComment({ comment, nested = false }: { comment: CommentView; nested?: boolean }) {
  return (
    <div className={cn("py-3", nested && "pl-4")}>
      <div className="flex gap-2.5">
        <Link href={`/u/${comment.author.handle}`} className="shrink-0">
          <Avatar src={comment.author.avatar} name={comment.author.name} size={nested ? 24 : 30} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <Link
              href={`/u/${comment.author.handle}`}
              className="text-[0.78rem] font-medium text-ink hover:text-vermilion"
            >
              {comment.author.name}
            </Link>
            <span className="font-code text-[0.52rem] uppercase tracking-[0.05em] text-faint">
              {formatRelativeTime(comment.createdAt)}
            </span>
          </div>
          <p className="mt-1 text-[0.8rem] leading-relaxed text-muted">{comment.body}</p>
          <div className="mt-1.5">
            <CommentLikeButton
              commentId={comment.id}
              initialLiked={comment.liked}
              initialCount={comment.likeCount}
            />
          </div>
          {comment.replies.map((reply) => (
            <ReelComment key={reply.id} comment={reply} nested />
          ))}
        </div>
      </div>
    </div>
  );
}
