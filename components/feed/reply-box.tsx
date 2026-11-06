"use client";

import * as React from "react";
import { CornerDownRight, X } from "lucide-react";
import { CommentForm } from "@/components/feed/comment-form";

export function ReplyBox({
  targetType,
  targetId,
  parentId,
  viewer,
  name,
}: {
  targetType: "post" | "reel";
  targetId: string;
  parentId: string;
  viewer: { name: string; avatar: string };
  name: string;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-1 font-code text-[0.58rem] uppercase tracking-[0.06em] text-faint transition-colors hover:text-ink"
      >
        {open ? <X className="size-3" /> : <CornerDownRight className="size-3" />}
        {open ? "Cancel" : `Reply to ${name.split(" ")[0]}`}
      </button>
      {open ? (
        <CommentForm
          targetType={targetType}
          targetId={targetId}
          parentId={parentId}
          viewer={viewer}
          autoFocus
          placeholder={`Reply to ${name.split(" ")[0]}…`}
          className="mt-2.5"
        />
      ) : null}
    </div>
  );
}
