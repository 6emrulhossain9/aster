"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, PenLine } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { createThreadAction } from "@/lib/actions/social";
import type { Forum } from "@/lib/types";

export function ThreadComposer({
  communityId,
  communitySlug,
  forums,
  trigger,
}: {
  communityId: string;
  communitySlug: string;
  forums: Forum[];
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [forumId, setForumId] = React.useState(forums[0]?.id ?? "");
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await createThreadAction({ communityId, forumId, title, body });
      if (!result.ok) {
        toast({ title: "Thread not posted", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "Thread started", description: "The room can hear you now.", tone: "success" });
      setOpen(false);
      router.push(`/communities/${communitySlug}/threads/${result.threadId}`);
      router.refresh();
    });
  };

  return (
    <Modal
      title="Start a thread"
      description="A longer thought, a question, or something unfinished. Give people a way in."
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Forum" htmlFor="thread-forum">
          <select
            id="thread-forum"
            value={forumId}
            onChange={(event) => setForumId(event.target.value)}
            className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:border-vermilion focus:outline-none"
          >
            {forums.map((forum) => (
              <option key={forum.id} value={forum.id}>
                {forum.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Title" htmlFor="thread-title" hint={`${title.length}/140`}>
          <Input
            id="thread-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What's worth talking about?"
            required
            minLength={6}
            maxLength={140}
          />
        </Field>
        <Field label="Context" htmlFor="thread-body" hint={`${body.length}/4000`}>
          <Textarea
            id="thread-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={7}
            placeholder="Say enough that someone can reply with something real."
            required
            minLength={10}
            maxLength={4000}
          />
        </Field>
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : <PenLine className="size-4" />}
            {pending ? "Starting…" : "Start thread"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
