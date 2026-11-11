"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  Loader2,
  MessageCircle,
  Phone,
  SendHorizontal,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  markConversationReadAction,
  sendMessageAction,
} from "@/lib/actions/social";
import type { MessageView, UserView } from "@/lib/types";
import { cn } from "@/lib/utils";

const GROUP_WINDOW = 5 * 60 * 1000;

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

function sameGroup(a: MessageView, b: MessageView) {
  return (
    a.sender.id === b.sender.id &&
    a.type === b.type &&
    new Date(a.createdAt).toDateString() === new Date(b.createdAt).toDateString() &&
    Math.abs(new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) <
      GROUP_WINDOW
  );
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
  const [showJump, setShowJump] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const stickRef = React.useRef(true);
  const lastConversationRef = React.useRef(conversationId);

  const scrollToLatest = React.useCallback((behavior: ScrollBehavior = "auto") => {
    const element = scrollRef.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior });
    stickRef.current = true;
    setShowJump(false);
  }, []);

  React.useEffect(() => {
    if (!canReply) return;
    const timeout = window.setTimeout(() => {
      void markConversationReadAction(conversationId);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [conversationId, canReply]);

  React.useEffect(() => {
    const changedConversation = lastConversationRef.current !== conversationId;
    lastConversationRef.current = conversationId;
    if (changedConversation || stickRef.current) {
      scrollToLatest();
    } else {
      setShowJump(true);
    }
  }, [conversationId, messages.length, scrollToLatest]);

  const onScroll = () => {
    const element = scrollRef.current;
    if (!element) return;
    const distance =
      element.scrollHeight - element.scrollTop - element.clientHeight;
    stickRef.current = distance < 120;
    setShowJump(distance > 280);
  };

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
    stickRef.current = true;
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
      window.setTimeout(() => {
        scrollToLatest();
        textareaRef.current?.focus();
      }, 80);
    });
  };

  const lastOwn = [...messages].reverse().find((message) => message.mine);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        onScroll={onScroll}
        role="log"
        aria-label="Messages"
        aria-live="polite"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-surface text-vermilion">
              <MessageCircle className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl text-ink">No messages yet</h2>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted">
              Say hello. That&apos;s usually enough.
            </p>
          </div>
        ) : (
          messages.map((message, index) => {
            const previous = messages[index - 1];
            const next = messages[index + 1];
            const showDay =
              !previous ||
              new Date(previous.createdAt).toDateString() !==
                new Date(message.createdAt).toDateString();
            const groupStart = !previous || !sameGroup(previous, message) || showDay;
            const groupEnd = !next || !sameGroup(message, next);

            if (message.type === "call") {
              return (
                <React.Fragment key={message.id}>
                  {showDay ? <DayDivider label={dayLabel(message.createdAt)} /> : null}
                  <div className="flex justify-center py-3">
                    <div className="inline-flex items-center gap-2 rounded-full bg-surface px-3.5 py-1.5 font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint">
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
                    "flex items-end gap-2",
                    groupStart ? "mt-3" : "mt-0.5",
                    message.mine ? "justify-end" : "justify-start",
                  )}
                >
                  {!message.mine && isGroup ? (
                    groupEnd ? (
                      <Avatar
                        src={message.sender.avatar}
                        name={message.sender.name}
                        size={24}
                        className="mb-0.5"
                      />
                    ) : (
                      <span className="w-6 shrink-0" aria-hidden />
                    )
                  ) : null}
                  <div
                    className={cn(
                      "flex max-w-[85%] flex-col sm:max-w-[74%]",
                      message.mine ? "items-end" : "items-start",
                    )}
                  >
                    {isGroup && !message.mine && groupStart ? (
                      <p className="mb-1 pl-1 text-[0.68rem] font-medium text-muted">
                        {message.sender.name}
                      </p>
                    ) : null}
                    <div
                      className={cn(
                        "px-3.5 py-2 text-[0.9rem] leading-relaxed",
                        message.mine
                          ? "bg-ink text-paper"
                          : "bg-surface text-ink",
                        groupEnd
                          ? message.mine
                            ? "rounded-2xl rounded-br-md"
                            : "rounded-2xl rounded-bl-md"
                          : "rounded-2xl",
                      )}
                    >
                      {message.media ? (
                        <div className="mb-2 aspect-[4/3] w-56 overflow-hidden rounded-xl">
                          <Image
                            src={message.media.url}
                            alt={message.media.alt}
                            width={448}
                            height={336}
                            sizes="224px"
                            className="size-full object-cover"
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
                                message.mine ? "bg-white/10" : "bg-card",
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
                    {groupEnd ? (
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
                    ) : null}
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
      </div>

      {showJump && messages.length > 0 ? (
        <div className="pointer-events-none relative">
          <button
            type="button"
            onClick={() => scrollToLatest("smooth")}
            className="pointer-events-auto absolute bottom-3 left-1/2 flex size-9 -translate-x-1/2 items-center justify-center rounded-full bg-card text-muted shadow-float transition-colors hover:text-ink"
            aria-label="Jump to latest messages"
          >
            <ArrowDown className="size-4" />
          </button>
        </div>
      ) : null}

      <Composer
        draft={draft}
        setDraft={setDraft}
        grow={grow}
        send={send}
        pending={pending}
        canReply={canReply}
        error={error}
        textareaRef={textareaRef}
        viewer={viewer}
        isGroup={isGroup}
      />
    </div>
  );
}

function DayDivider({ label }: { label: string }) {
  return (
    <div className="flex justify-center py-5">
      <span
        suppressHydrationWarning
        className="font-code text-[0.54rem] uppercase tracking-[0.1em] text-faint"
      >
        {label}
      </span>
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
  viewer,
  isGroup,
}: {
  draft: string;
  setDraft: (value: string) => void;
  grow: () => void;
  send: () => void;
  pending: boolean;
  canReply: boolean;
  error: string;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  viewer: UserView;
  isGroup: boolean;
}) {
  return (
    <div className="border-t border-line/60 px-3 pb-3 pt-2 sm:px-5">
      {error ? (
        <p className="mb-2 px-1 text-xs text-vermilion" role="alert">
          {error}
        </p>
      ) : null}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="flex items-end gap-1.5"
      >
        {!isGroup ? (
          <Avatar
            src={viewer.avatar}
            name={viewer.name}
            size={32}
            className="mb-1 hidden sm:inline-flex"
          />
        ) : null}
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
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              send();
            }
          }}
          rows={1}
          maxLength={2000}
          disabled={!canReply || pending}
          placeholder={
            canReply ? "Message…" : "Accept this request to reply"
          }
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-1.5 py-2 text-[0.92rem] leading-relaxed text-ink placeholder:text-faint focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!canReply || pending || !draft.trim()}
          aria-label="Send message"
          className="mb-0.5 shrink-0"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <SendHorizontal className="size-4" />
          )}
        </Button>
      </form>
      {draft.length > 1800 ? (
        <p className="mt-0.5 text-right font-code text-[0.5rem] text-faint">
          {draft.length}/2000
        </p>
      ) : null}
    </div>
  );
}
