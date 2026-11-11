"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { addThreadReplyAction } from "@/lib/actions/social";

export function ThreadReplyForm({
  threadId,
  viewer,
}: {
  threadId: string;
  viewer: { name: string; avatar: string };
}) {
  const [body, setBody] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!body.trim()) return;
    startTransition(async () => {
      const result = await addThreadReplyAction(threadId, body);
      if (!result.ok) {
        toast({ title: "Reply not posted", description: result.error, tone: "error" });
        return;
      }
      setBody("");
      toast({ title: "Reply added", tone: "success" });
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="flex items-start gap-3">
      <Avatar src={viewer.avatar} name={viewer.name} size={32} className="mt-0.5" />
      <div className="flex-1">
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="Add to the thread…"
          aria-label="Your reply"
          className="w-full resize-none rounded-xl bg-surface px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-faint focus:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion/20"
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="font-code text-[0.55rem] text-faint">{body.length}/2000</span>
          <Button type="submit" size="sm" disabled={pending || !body.trim()}>
            {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
            Reply
          </Button>
        </div>
      </div>
    </form>
  );
}
