import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { CommentForm } from "@/components/feed/comment-form";
import { CommentLikeButton } from "@/components/feed/comment-like-button";
import { ReplyBox } from "@/components/feed/reply-box";
import type { CommentView } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";

export function CommentThread({
  comments,
  totalCount,
  targetType,
  targetId,
  viewer,
  className,
}: {
  comments: CommentView[];
  totalCount?: number;
  targetType: "post" | "reel";
  targetId: string;
  viewer: { name: string; avatar: string };
  className?: string;
}) {
  const hiddenCount = Math.max(0, (totalCount ?? comments.length) - comments.length);

  return (
    <section id="comments" className={cn("scroll-mt-24", className)} aria-label="Comments">
      <div className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
        <h2 className="font-display text-2xl text-ink">The conversation</h2>
        {hiddenCount > 0 ? (
          <p className="mt-1 font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint">
            Latest {comments.length} of {totalCount} comments in this preview
          </p>
        ) : null}
        <CommentForm
          targetType={targetType}
          targetId={targetId}
          viewer={viewer}
          className="mt-4"
          placeholder="Add something worth reading…"
        />
        {comments.length > 0 ? (
          <div className="mt-6 divide-y divide-line/70 border-t border-line/70">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                targetType={targetType}
                targetId={targetId}
                viewer={viewer}
              />
            ))}
          </div>
        ) : (
          <p className="mt-5 border-t border-line/70 pt-4 text-sm leading-relaxed text-muted">
            No replies yet. A good conversation needs someone to go first.
          </p>
        )}
      </div>
    </section>
  );
}

function CommentItem({
  comment,
  targetType,
  targetId,
  viewer,
  nested = false,
}: {
  comment: CommentView;
  targetType: "post" | "reel";
  targetId: string;
  viewer: { name: string; avatar: string };
  nested?: boolean;
}) {
  return (
    <div className={cn("py-4", nested && "pl-1")}>
      <div className="flex gap-3">
        <Link href={`/u/${comment.author.handle}`} className="shrink-0">
          <Avatar
            src={comment.author.avatar}
            name={comment.author.name}
            size={nested ? 28 : 34}
          />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <Link
              href={`/u/${comment.author.handle}`}
              className="text-[0.82rem] font-medium text-ink hover:text-vermilion"
            >
              {comment.author.name}
            </Link>
            <span className="font-code text-[0.55rem] uppercase tracking-[0.06em] text-faint">
              @{comment.author.handle} · {formatRelativeTime(comment.createdAt)}
            </span>
          </div>
          <p className="mt-1 text-[0.84rem] leading-relaxed text-muted">{comment.body}</p>
          <div className="mt-2 flex items-center gap-4">
            <CommentLikeButton
              commentId={comment.id}
              initialLiked={comment.liked}
              initialCount={comment.likeCount}
            />
            {!nested ? (
              <ReplyBox
                targetType={targetType}
                targetId={targetId}
                parentId={comment.id}
                viewer={viewer}
                name={comment.author.name}
              />
            ) : null}
          </div>
          {comment.replies.length > 0 ? (
            <div className="mt-2 border-l border-line pl-3">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  targetType={targetType}
                  targetId={targetId}
                  viewer={viewer}
                  nested
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
