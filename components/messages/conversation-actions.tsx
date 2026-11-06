"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellOff,
  CheckCheck,
  MoreHorizontal,
  Phone,
  UserRound,
} from "lucide-react";
import { CallDialog } from "@/components/messages/call-dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { useToast } from "@/components/ui/toast";
import {
  markConversationReadAction,
  setConversationMutedAction,
} from "@/lib/actions/social";
import type { UserView } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ConversationActions({
  conversationId,
  muted: initialMuted,
  other,
  isGroup,
}: {
  conversationId: string;
  muted: boolean;
  other?: UserView;
  isGroup: boolean;
}) {
  const [muted, setMuted] = React.useState(initialMuted);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const toggleMute = () => {
    const next = !muted;
    startTransition(async () => {
      const result = await setConversationMutedAction(conversationId, next);
      if (!result.ok) {
        toast({
          title: "Could not update notifications",
          description: result.error,
          tone: "error",
        });
        return;
      }
      setMuted(next);
      toast({
        title: next ? "Conversation muted" : "Conversation unmuted",
        tone: "info",
      });
      router.refresh();
    });
  };

  const markRead = () => {
    startTransition(async () => {
      const result = await markConversationReadAction(conversationId);
      if (!result.ok) {
        toast({ title: "Could not mark as read", tone: "error" });
        return;
      }
      toast({ title: "Marked as read", tone: "success" });
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-1.5">
      {!isGroup && other ? (
        <CallDialog
          other={other}
          conversationId={conversationId}
          trigger={<Phone className="size-4" />}
        />
      ) : null}
      <button
        type="button"
        onClick={toggleMute}
        disabled={pending}
        aria-pressed={muted}
        aria-label={muted ? "Unmute conversation" : "Mute conversation"}
        title={muted ? "Unmute conversation" : "Mute conversation"}
        className={cn(
          "flex size-9 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-ink/20 hover:text-ink disabled:opacity-50",
          muted && "border-gold/30 bg-gold-soft text-gold",
        )}
      >
        {muted ? <BellOff className="size-4" /> : <Bell className="size-4" />}
      </button>
      <Dropdown>
        <DropdownTrigger asChild>
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-ink/20 hover:text-ink"
            aria-label="Conversation options"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownTrigger>
        <DropdownContent>
          {other ? (
            <>
              <DropdownItem onSelect={() => router.push(`/u/${other.handle}`)}>
                <UserRound className="size-3.5" /> View profile
              </DropdownItem>
              <DropdownSeparator />
            </>
          ) : null}
          <DropdownItem onSelect={markRead}>
            <CheckCheck className="size-3.5" /> Mark as read
          </DropdownItem>
          <DropdownItem onSelect={toggleMute}>
            {muted ? <Bell className="size-3.5" /> : <BellOff className="size-3.5" />}
            {muted ? "Unmute notifications" : "Mute notifications"}
          </DropdownItem>
        </DropdownContent>
      </Dropdown>
    </div>
  );
}
