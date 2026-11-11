"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { addCommentAction } from "@/lib/actions/social";
import { cn } from "@/lib/utils";

export function CommentForm({
  targetType,
  targetId,
  parentId,
  viewer,
  placeholder = "Add to the conversation…",
  autoFocus = false,
  className,
}: {
  targetType: "post" | "reel";
  targetId: string;
  parentId?: string;
  viewer: { name: string; avatar: string };
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const [body, setBody] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!body.trim() || pending) return;
    startTransition(async () => {
      const result = await addCommentAction({
        targetType,
        targetId,
        body,
        parentId,
      });
      if (!result.ok) {
        toast({ title: "Comment not posted", description: result.error, tone: "error" });
        return;
      }
      setBody("");
      toast({ title: parentId ? "Reply posted" : "Comment posted", tone: "success" });
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className={cn("flex items-start gap-2.5", className)}>
      <Avatar
        src={viewer.avatar}
        name={viewer.name}
        size={parentId ? 26 : 32}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-end gap-2 rounded-xl bg-surface p-1.5 pl-3 transition-[background-color,box-shadow] focus-within:bg-card focus-within:ring-2 focus-within:ring-vermilion/15">
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onInput={(event) => {
              const target = event.currentTarget;
              target.style.height = "auto";
              target.style.height = `${Math.min(160, target.scrollHeight)}px`;
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                submit(event);
              }
            }}
            rows={1}
            maxLength={600}
            autoFocus={autoFocus}
            placeholder={placeholder}
            aria-label={placeholder}
            className="max-h-40 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-ink placeholder:text-faint focus:outline-none"
          />
          <Button
            type="submit"
            size="iconSm"
            disabled={pending || !body.trim()}
            aria-label="Post comment"
            className="shrink-0"
          >
            {pending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
          </Button>
        </div>
        {body.length > 500 ? (
          <p className="mt-1 text-right font-code text-[0.55rem] text-faint">
            {body.length}/600
          </p>
        ) : null}
      </div>
    </form>
  );
}
