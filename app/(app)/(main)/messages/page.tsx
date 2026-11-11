import type { Metadata } from "next";
import Link from "next/link";
import {
  BellOff,
  Inbox,
  Mail,
  MessageSquarePlus,
  Search,
  Users,
} from "lucide-react";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TabLinks } from "@/components/ui/tab-links";
import { NewMessageDialog } from "@/components/messages/new-message-dialog";
import { RequestActions } from "@/components/messages/request-actions";
import { getAllUsers, getConversations } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import { cn, formatRelativeTime, truncate } from "@/lib/utils";

export const metadata: Metadata = { title: "Messages" };

type Tab = "all" | "unread" | "requests";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string }>;
}) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const tab: Tab =
    params.tab === "unread" || params.tab === "requests" ? params.tab : "all";
  const query = (params.q ?? "").trim();
  const needle = query.toLowerCase();

  const [conversations, people] = await Promise.all([
    getConversations(user.id),
    getAllUsers(user.id),
  ]);

  const requests = conversations.filter((conversation) => conversation.isRequest);
  const direct = conversations.filter((conversation) => !conversation.isRequest);
  const unread = direct.filter((conversation) => conversation.unread > 0);

  const matches = (conversation: (typeof conversations)[number]) => {
    if (!needle) return true;
    const title =
      conversation.title ??
      conversation.other?.name ??
      conversation.members.map((member) => member.name).join(" ");
    const handle = conversation.other?.handle ?? "";
    return (
      title.toLowerCase().includes(needle) ||
      handle.toLowerCase().includes(needle) ||
      conversation.lastMessagePreview.toLowerCase().includes(needle)
    );
  };

  const visibleRequests = requests.filter(matches);
  const visible = (tab === "unread" ? unread : direct).filter(matches);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
          Messages
        </h1>
        <NewMessageDialog
          people={people}
          trigger={
            <Button>
              <MessageSquarePlus className="size-4" /> New message
            </Button>
          }
        />
      </header>

      <div>
        <TabLinks
          items={[
            { label: "All", href: "/messages", count: direct.length },
            {
              label: "Unread",
              href: "/messages?tab=unread",
              count: unread.length,
            },
            {
              label: "Requests",
              href: "/messages?tab=requests",
              count: requests.length,
            },
          ]}
          active={
            tab === "requests"
              ? "/messages?tab=requests"
              : tab === "unread"
                ? "/messages?tab=unread"
                : "/messages"
          }
          ariaLabel="Message filters"
        />

        <form action="/messages" role="search" className="py-3">
          {tab !== "all" ? <input type="hidden" name="tab" value={tab} /> : null}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search conversations"
              aria-label="Search conversations"
              className="h-10 w-full rounded-full bg-surface pl-10 pr-20 text-sm text-ink placeholder:text-faint transition-[background-color,box-shadow] focus:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 h-7 -translate-y-1/2 rounded-full px-3 text-[0.68rem] font-medium text-muted transition-colors hover:bg-card hover:text-ink"
            >
              Search
            </button>
          </div>
        </form>

        {tab === "requests" ? (
          visibleRequests.length > 0 ? (
            <div className="divide-y divide-line/60">
              {visibleRequests.map((conversation) => (
                <article key={conversation.id} className="py-4">
                  <div className="flex items-start gap-3">
                    <Avatar
                      src={conversation.other?.avatar}
                      name={conversation.other?.name ?? "Someone"}
                      size={44}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/messages/${conversation.id}`}
                          className="text-sm font-medium text-ink hover:text-vermilion"
                        >
                          {conversation.other?.name ?? "Someone new"}
                        </Link>
                        <Badge tone="gold">request</Badge>
                        {conversation.other ? (
                          <span className="font-code text-[0.55rem] text-faint">
                            @{conversation.other.handle}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                        {truncate(conversation.lastMessagePreview, 220)}
                      </p>
                      <div className="mt-3">
                        <RequestActions
                          conversationId={conversation.id}
                          compact
                        />
                      </div>
                    </div>
                    <time
                      dateTime={conversation.lastMessageAt}
                      className="shrink-0 font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint"
                    >
                      {formatRelativeTime(conversation.lastMessageAt)}
                    </time>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Mail className="size-5" />}
              title={query ? "No requests match" : "No requests waiting"}
              description={
                query
                  ? "Try another name or phrase."
                  : "Notes from people outside your circle wait here."
              }
            />
          )
        ) : visible.length > 0 ? (
          <div className="divide-y divide-line/60">
            {visible.map((conversation) => (
              <Link
                key={conversation.id}
                href={`/messages/${conversation.id}`}
                className="group flex items-start gap-3 py-3.5 transition-colors hover:bg-surface/30"
              >
                {conversation.kind === "group" ? (
                  <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-surface">
                    <Users className="size-4 text-muted" />
                  </span>
                ) : (
                  <Avatar
                    src={conversation.other?.avatar}
                    name={conversation.other?.name ?? "Someone"}
                    size={44}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={cn(
                        "truncate text-sm text-ink",
                        conversation.unread > 0 ? "font-semibold" : "font-medium",
                      )}
                    >
                      {conversation.title ??
                        conversation.other?.name ??
                        "Conversation"}
                    </p>
                    {conversation.kind === "group" ? (
                      <span className="font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
                        {conversation.members.length} people
                      </span>
                    ) : null}
                    {conversation.muted ? (
                      <BellOff
                        className="size-3 shrink-0 text-faint"
                        aria-label="Muted"
                      />
                    ) : null}
                    <time
                      dateTime={conversation.lastMessageAt}
                      className="ml-auto shrink-0 font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint"
                    >
                      {formatRelativeTime(conversation.lastMessageAt)}
                    </time>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <p
                      className={cn(
                        "min-w-0 flex-1 truncate text-xs leading-relaxed",
                        conversation.unread > 0 ? "text-muted" : "text-faint",
                      )}
                    >
                      {conversation.lastMessage?.mine ? "You: " : ""}
                      {conversation.lastMessagePreview}
                    </p>
                    {conversation.unread > 0 ? (
                      <span className="flex min-w-5 shrink-0 items-center justify-center rounded-full bg-vermilion px-1.5 py-0.5 font-code text-[0.56rem] font-medium text-white">
                        {conversation.unread > 9 ? "9+" : conversation.unread}
                      </span>
                    ) : null}
                  </div>
                  {conversation.kind === "group" ? (
                    <AvatarStack
                      users={conversation.members.filter(
                        (member) => member.id !== user.id,
                      )}
                      size={18}
                      max={4}
                      className="mt-2"
                    />
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={
              tab === "unread" ? (
                <Inbox className="size-5" />
              ) : (
                <MessageSquarePlus className="size-5" />
              )
            }
            title={
              query
                ? "No conversations match"
                : tab === "unread"
                  ? "Nothing unread"
                  : "No messages yet"
            }
            description={
              query
                ? "Try another name or phrase."
                : tab === "unread"
                  ? "You're caught up."
                  : "Start with one person and a simple hello."
            }
            action={
              <NewMessageDialog
                people={people}
                trigger={
                  <Button>
                    <MessageSquarePlus className="size-4" /> Start a conversation
                  </Button>
                }
              />
            }
          />
        )}
      </div>
    </div>
  );
}
