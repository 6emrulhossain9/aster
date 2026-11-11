import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Mail, Users } from "lucide-react";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ConversationActions } from "@/components/messages/conversation-actions";
import { ConversationThread } from "@/components/messages/conversation-thread";
import { RequestActions } from "@/components/messages/request-actions";
import {
  getConversation,
  getConversationMessages,
  getViewer,
} from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";

export const metadata: Metadata = { title: "Conversation" };

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewerUser = await requireOnboardedUser();
  const { id } = await params;
  const conversation = await getConversation(id, viewerUser.id);
  if (!conversation) notFound();

  const [messages, viewer] = await Promise.all([
    getConversationMessages(conversation.id, viewerUser.id),
    getViewer(viewerUser.id),
  ]);
  if (!viewer) notFound();

  const isGroup = conversation.kind === "group";
  const title = conversation.title ?? conversation.other?.name ?? "Conversation";
  const other = conversation.other;

  return (
    <div className="flex h-[calc(100dvh-10.75rem)] flex-col overflow-hidden lg:h-[calc(100dvh-5rem)]">
      <header className="flex items-center gap-2.5 border-b border-line/60 pb-3 sm:gap-3">
        <Link
          href="/messages"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
          aria-label="All messages"
        >
          <ArrowLeft className="size-4" />
        </Link>
        {isGroup ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-muted">
            <Users className="size-5" />
          </span>
        ) : (
          <Link href={other ? `/u/${other.handle}` : "/explore"} className="shrink-0">
            <Avatar src={other?.avatar} name={title} size={40} />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {isGroup ? (
              <h1 className="truncate font-display text-[1.35rem] leading-none text-ink">
                {title}
              </h1>
            ) : (
              <Link
                href={other ? `/u/${other.handle}` : "/explore"}
                className="truncate font-display text-[1.35rem] leading-none text-ink hover:text-vermilion"
              >
                {title}
              </Link>
            )}
            {other?.verified ? (
              <BadgeCheck
                className="size-3.5 shrink-0 text-cobalt"
                aria-label="Verified"
              />
            ) : null}
            {conversation.isRequest ? (
              <Badge tone="gold">
                <Mail className="size-2.5" /> request
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 flex items-center gap-1.5 truncate font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">
            {isGroup ? (
              <>
                <AvatarStack
                  users={conversation.members}
                  size={14}
                  max={3}
                  className="mr-0.5"
                />
                {conversation.members.length} people
              </>
            ) : (
              <>@{other?.handle ?? "unknown"}</>
            )}
            {conversation.muted ? (
              <>
                <span aria-hidden>·</span>
                <span>muted</span>
              </>
            ) : null}
          </p>
        </div>
        <ConversationActions
          conversationId={conversation.id}
          muted={conversation.muted}
          other={other}
        />
      </header>

      {conversation.isRequest ? (
        <div className="mx-4 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gold-soft/30 px-3.5 py-2.5 sm:mx-6">
          <p className="text-xs text-muted">
            {other?.name ?? "Someone"} wants to start a conversation.
          </p>
          <RequestActions conversationId={conversation.id} compact />
        </div>
      ) : null}

      <ConversationThread
        conversationId={conversation.id}
        messages={messages}
        viewer={viewer}
        isGroup={isGroup}
        canReply={!conversation.isRequest}
        readReceipts={viewer.settings.readReceipts}
      />
    </div>
  );
}
