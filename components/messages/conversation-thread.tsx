"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Phone, SendHorizontal, ShieldAlert } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  markConversationReadAction,
  sendMessageAction,
} from "@/lib/actions/social";
import type { MessageView, UserView } from "@/lib/types";
import { cn } from "@/lib/utils";

function dayLabel(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

function timeLabel(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function ConversationThread({
  conversationId,
  messages,
  viewer,
  isGroup,
  canReply,
  readReceipts,
}: {
  conversationId: string;
  messages: MessageView[];
  viewer: UserView;
  isGroup: boolean;
  canReply: boolean;
  readReceipts: boolean;
}) {
  const [draft, setDraft] = React.useState("");
  const [error, setError] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();
  const endRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (!canReply) return;
    const timeout = window.setTimeout(() => {
      void markConversationReadAction(conversationId);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [conversationId, canReply]);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  const grow = () => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(160, element.scrollHeight)}px`;
  };

  const send = () => {
    const body = draft.trim();
    if (!body || pending || !canReply) return;
    setError("");
    startTransition(async () => {
      const result = await sendMessageAction({ conversationId, body });
      if (!result.ok) {
        setError(result.error);
        toast({
          title: "Message not sent",
          description: result.error,
          tone: "error",
        });
        return;
      }
      setDraft("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
      router.refresh();
      window.setTimeout(() => textareaRef.current?.focus(), 50);
    });
  };

  const lastOwn = [...messages].reverse().find((message) => message.mine);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full border border-line bg-card text-vermilion">
            <ShieldAlert className="size-5" />
          </span>
          <h2 className="mt-4 font-display text-2xl text-ink">A blank page, together</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            Say hello. Tell them why you&apos;re here. The best conversations rarely
            start with something clever.
          </p>
        </div>
        <Composer
          draft={draft}
          setDraft={setDraft}
          grow={grow}
          send={send}
          pending={pending}
          canReply={canReply}
          error={error}
          textareaRef={textareaRef}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-1 overflow-y-auto px-4 py-5 sm:px-5">
        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const showDay =
            !previous ||
            new Date(previous.createdAt).toDateString() !==
              new Date(message.createdAt).toDateString();

          if (message.type === "call") {
            return (
              <React.Fragment key={message.id}>
                {showDay ? <DayDivider label={dayLabel(message.createdAt)} /> : null}
                <div className="flex justify-center py-3">
                  <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint">
                    <Phone className="size-3 text-sage" />
                    {message.body} · {timeLabel(message.createdAt)}
                  </div>
                </div>
              </React.Fragment>
            );
          }

          return (
            <React.Fragment key={message.id}>
              {showDay ? <DayDivider label={dayLabel(message.createdAt)} /> : null}
              <div
                className={cn(
                  "flex items-end gap-2 py-1",
                  message.mine ? "justify-end" : "justify-start",
                )}
              >
                {!message.mine ? (
                  isGroup ? (
                    <Avatar
                      src={message.sender.avatar}
                      name={message.sender.name}
                      size={26}
                      className="mb-4"
                    />
                  ) : null
                ) : null}
                <div
                  className={cn(
                    "max-w-[82%] sm:max-w-[75%]",
                    message.mine ? "items-end" : "items-start",
                  )}
                >
                  {isGroup && !message.mine ? (
                    <p className="mb-1 pl-1 text-[0.68rem] font-medium text-muted">
                      {message.sender.name}
                    </p>
                  ) : null}
                  <div
                    className={cn(
                      "rounded-2xl px-3.5 py-2.5 text-[0.88rem] leading-relaxed shadow-sm",
                      message.mine
                        ? "rounded-br-md bg-ink text-paper"
                        : "rounded-bl-md border border-line bg-card text-ink",
                    )}
                  >
                    {message.media ? (
                      <div className="relative mb-2 aspect-[4/3] w-56 overflow-hidden rounded-xl">
                        <Image
                          src={message.media.url}
                          alt={message.media.alt}
                          fill
                          sizes="224px"
                          className="object-cover"
                        />
                      </div>
                    ) : null}
                    <p className="whitespace-pre-line break-words">{message.body}</p>
                    {message.reactions?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {message.reactions.map((reaction) => (
                          <span
                            key={reaction.emoji}
                            className={cn(
                              "rounded-full px-2 py-0.5 text-xs",
                              message.mine
                                ? "bg-white/10"
                                : "border border-line bg-surface",
                            )}
                          >
                            {reaction.emoji}{" "}
                            <span className="font-code text-[0.55rem] opacity-70">
                              {reaction.userIds.length}
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div
                    className={cn(
                      "mt-1 flex items-center gap-1.5 px-1 font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint",
                      message.mine ? "justify-end" : "justify-start",
                    )}
                  >
                    <time
                      dateTime={message.createdAt}
                      suppressHydrationWarning
                      title={new Date(message.createdAt).toLocaleString("en-US")}
                    >
                      {timeLabel(message.createdAt)}
                    </time>
                    {message.mine &&
                    readReceipts &&
                    lastOwn?.id === message.id ? (
                      <span className={message.readByOthers ? "text-sage" : ""}>
                        · {message.readByOthers ? "Read" : "Sent"}
                      </span>
                    ) : null}
                  </div>
                </div>
                {message.mine ? (
                  <Avatar
                    src={viewer.avatar}
                    name={viewer.name}
                    size={26}
                    className="mb-4 hidden sm:inline-flex"
                  />
                ) : null}
              </div>
            </React.Fragment>
          );
        })}
        <div ref={endRef} />
      </div>

      <Composer
        draft={draft}
        setDraft={setDraft}
        grow={grow}
        send={send}
        pending={pending}
        canReply={canReply}
        error={error}
        textareaRef={textareaRef}
      />
    </div>
  );
}

function DayDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 py-5">
      <span className="h-px flex-1 bg-line" />
      <span
        suppressHydrationWarning
        className="font-code text-[0.54rem] uppercase tracking-[0.1em] text-faint"
      >
        {label}
      </span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

function Composer({
  draft,
  setDraft,
  grow,
  send,
  pending,
  canReply,
  error,
  textareaRef,
}: {
  draft: string;
  setDraft: (value: string) => void;
  grow: () => void;
  send: () => void;
  pending: boolean;
  canReply: boolean;
  error: string;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}) {
  return (
    <div className="border-t border-line bg-card/60 px-3 py-3 sm:px-4">
      {error ? (
        <p className="mb-2 text-xs text-vermilion" role="alert">
          {error}
        </p>
      ) : null}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="flex items-end gap-2"
      >
        <label htmlFor="message-composer" className="sr-only">
          Write a message
        </label>
        <textarea
          ref={textareaRef}
          id="message-composer"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            grow();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          rows={1}
          maxLength={2000}
          disabled={!canReply || pending}
          placeholder={
            canReply
              ? "Write a message…"
              : "Accept this message request to reply"
          }
          className="max-h-40 min-h-11 flex-1 resize-none rounded-2xl border border-line bg-surface/60 px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-faint transition-colors focus:border-vermilion focus:outline-none focus-visible:ring-4 focus-visible:ring-vermilion/10 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!canReply || pending || !draft.trim()}
          aria-label="Send message"
          className="mb-0.5"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <SendHorizontal className="size-4" />
          )}
        </Button>
      </form>
      <div className="mt-1.5 flex items-center justify-between px-1">
        <p className="font-code text-[0.5rem] uppercase tracking-[0.09em] text-faint">
          Enter to send · Shift + Enter for a new line
        </p>
        {draft.length > 1800 ? (
          <span className="font-code text-[0.5rem] text-faint">{draft.length}/2000</span>
        ) : null}
      </div>
    </div>
  );
}
