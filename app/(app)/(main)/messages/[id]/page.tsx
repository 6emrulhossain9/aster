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
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Link
          href="/messages"
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-code text-[0.58rem] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" /> All messages
        </Link>
        {conversation.isRequest ? (
          <Badge tone="gold">
            <Mail className="size-2.5" /> request
          </Badge>
        ) : null}
      </div>

      <section className="flex flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-card">
        <header className="flex items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            {isGroup ? (
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted">
                <Users className="size-5" />
              </span>
            ) : (
              <Link href={other ? `/u/${other.handle}` : "/explore"} className="shrink-0">
                <Avatar src={other?.avatar} name={title} size={44} />
              </Link>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {isGroup ? (
                  <h1 className="truncate font-display text-2xl leading-none text-ink">
                    {title}
                  </h1>
                ) : (
                  <Link
                    href={other ? `/u/${other.handle}` : "/explore"}
                    className="truncate font-display text-2xl leading-none text-ink hover:text-vermilion"
                  >
                    {title}
                  </Link>
                )}
                {other?.verified ? (
                  <BadgeCheck
                    className="size-4 shrink-0 text-cobalt"
                    aria-label="Verified"
                  />
                ) : null}
              </div>
              <p className="mt-1 flex items-center gap-1.5 font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint">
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
          </div>
          <ConversationActions
            conversationId={conversation.id}
            muted={conversation.muted}
            other={other}
            isGroup={isGroup}
          />
        </header>

        {conversation.isRequest ? (
          <div className="border-b border-gold/20 bg-gold-soft/30 px-4 py-3.5 sm:px-5">
            <p className="text-sm font-medium text-ink">
              {other?.name ?? "Someone"} wants to start a conversation.
            </p>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-muted">
              They aren&apos;t in your circle yet. Accept the request to reply, or
              decline to remove the conversation. Accepting won&apos;t follow them
              automatically.
            </p>
            <div className="mt-3">
              <RequestActions conversationId={conversation.id} />
            </div>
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
      </section>

      <p className="px-1 text-center font-code text-[0.52rem] uppercase tracking-[0.09em] text-faint">
        Messages are encrypted in transit and at rest in production. End-to-end
        encryption is on the roadmap.
      </p>
    </div>
  );
}
