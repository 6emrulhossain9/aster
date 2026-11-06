"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCirclePlus, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { startConversationAction } from "@/lib/actions/social";
import type { UserView } from "@/lib/types";
import { cn } from "@/lib/utils";

export function NewMessageDialog({
  people,
  trigger,
}: {
  people: Pick<UserView, "id" | "name" | "handle" | "avatar" | "bio" | "isFollowing">[];
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const needle = query.trim().toLowerCase();
  const results = people
    .filter(
      (person) =>
        !needle ||
        person.name.toLowerCase().includes(needle) ||
        person.handle.toLowerCase().includes(needle),
    )
    .slice(0, 30);

  const start = () => {
    if (!selected) return;
    startTransition(async () => {
      const result = await startConversationAction(selected);
      if (!result.ok) {
        toast({
          title: "Could not start the conversation",
          description: result.error,
          tone: "error",
        });
        return;
      }
      setOpen(false);
      setQuery("");
      setSelected(null);
      router.push(`/messages/${result.conversationId}`);
    });
  };

  return (
    <Modal
      title="New message"
      description="A quiet hello is a good place to start. Pick someone you'd like to talk to."
      trigger={trigger}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery("");
          setSelected(null);
        }
      }}
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or handle"
            aria-label="Search people to message"
            className="h-11 w-full rounded-xl border border-line bg-surface/60 pl-10 pr-3 text-sm text-ink placeholder:text-faint focus:border-vermilion focus:outline-none focus-visible:ring-4 focus-visible:ring-vermilion/10"
          />
        </div>

        <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
          {results.length > 0 ? (
            results.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => setSelected(person.id)}
                aria-pressed={selected === person.id}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-left transition-colors hover:bg-surface",
                  selected === person.id && "border-vermilion/25 bg-vermilion-soft/40",
                )}
              >
                <Avatar src={person.avatar} name={person.name} size={38} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">
                    {person.name}
                  </span>
                  <span className="block truncate font-code text-[0.58rem] text-faint">
                    @{person.handle}
                  </span>
                </span>
                <span
                  className={cn(
                    "size-2 rounded-full border border-line",
                    selected === person.id && "border-vermilion bg-vermilion",
                  )}
                  aria-hidden
                />
              </button>
            ))
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              No one by that name yet.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={start} disabled={!selected || pending}>
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MessageCirclePlus className="size-4" />
            )}
            Start conversation
          </Button>
        </div>
      </div>
    </Modal>
  );
}
