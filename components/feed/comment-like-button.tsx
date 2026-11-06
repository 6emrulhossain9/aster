"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { toggleCommentLikeAction } from "@/lib/actions/social";
import { useToast } from "@/components/ui/toast";
import { cn, formatCount } from "@/lib/utils";

export function CommentLikeButton({
  commentId,
  initialLiked,
  initialCount,
}: {
  commentId: string;
  initialLiked: boolean;
  initialCount: number;
}) {
  const [state, setState] = React.useState({
    liked: initialLiked,
    count: initialCount,
  });
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();

  const toggle = () => {
    const previous = state;
    setState({
      liked: !previous.liked,
      count: previous.count + (previous.liked ? -1 : 1),
    });
    startTransition(async () => {
      const result = await toggleCommentLikeAction(commentId);
      if (!result.ok) {
        setState(previous);
        toast({ title: "Could not update like", description: result.error, tone: "error" });
        return;
      }
      setState({ liked: result.liked, count: result.count });
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={state.liked}
      aria-label={state.liked ? "Unlike comment" : "Like comment"}
      className={cn(
        "inline-flex items-center gap-1 font-code text-[0.58rem] text-faint transition-colors hover:text-vermilion",
        state.liked && "text-vermilion",
      )}
    >
      <Heart
        className={cn("size-3", state.liked && "fill-current")}
        strokeWidth={1.8}
      />
      {state.count > 0 ? formatCount(state.count) : "Like"}
    </button>
  );
}
