import type { Metadata } from "next";
import Link from "next/link";
import { Bell, Inbox, Settings2 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { TabLinks } from "@/components/ui/tab-links";
import {
  MarkAllReadButton,
  NotificationList,
} from "@/components/notifications/notification-list";
import { getNotifications } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";

export const metadata: Metadata = { title: "Notifications" };

type Filter = "all" | "mentions" | "messages" | "system";

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const filter: Filter =
    params.filter === "mentions" ||
    params.filter === "messages" ||
    params.filter === "system"
      ? params.filter
      : "all";

  const notifications = await getNotifications(user.id);
  const unread = notifications.filter((notification) => !notification.read);
  const mentions = notifications.filter(
    (notification) =>
      notification.type === "mention" || notification.type === "comment",
  );
  const messages = notifications.filter(
    (notification) =>
      notification.type === "message" || notification.type === "request",
  );
  const system = notifications.filter(
    (notification) =>
      notification.type === "system" || notification.type === "community",
  );

  const visible =
    filter === "mentions"
      ? mentions
      : filter === "messages"
        ? messages
        : filter === "system"
          ? system
          : notifications;

  const tab = (value: Filter) =>
    value === "all" ? "/notifications" : `/notifications?filter=${value}`;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Signals from your people</p>
          <h1 className="mt-1.5 font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
            Notifications
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            {unread.length > 0
              ? `${unread.length} ${unread.length === 1 ? "thing" : "things"} happened while you were away.`
              : "Nothing is waiting. You're all caught up."}
          </p>
        </div>
        <MarkAllReadButton unread={unread.length} />
      </header>

      <div className="rounded-3xl border border-line bg-card shadow-card">
        <div className="border-b border-line px-3">
          <TabLinks
            items={[
              { label: "All", href: tab("all"), count: notifications.length },
              { label: "Mentions", href: tab("mentions"), count: mentions.length },
              { label: "Messages", href: tab("messages"), count: messages.length },
              { label: "Aster", href: tab("system"), count: system.length },
            ]}
            active={tab(filter)}
            ariaLabel="Notification filters"
          />
        </div>

        {visible.length > 0 ? (
          <NotificationList notifications={visible} />
        ) : (
          <div className="p-4">
            <EmptyState
              icon={<Inbox className="size-5" />}
              title={
                filter === "all"
                  ? "Quiet for now"
                  : filter === "mentions"
                    ? "No mentions yet"
                    : filter === "messages"
                      ? "No message notifications"
                      : "No Aster updates"
              }
              description={
                filter === "all"
                  ? "Likes, replies, follows, and invitations will collect here. Go make something worth noticing."
                  : "When something new arrives in this corner, it will show up here."
              }
              action={
                filter === "all" ? (
                  <Link
                    href="/home"
                    className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
                  >
                    Back to the feed
                  </Link>
                ) : undefined
              }
            />
          </div>
        )}
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Bell className="mt-0.5 size-4 shrink-0 text-muted" />
          <p className="text-xs leading-relaxed text-muted">
            You choose what reaches you. Email, push, and in-app noise can be tuned
            without leaving the room.
          </p>
        </div>
        <Link
          href="/settings?section=notifications"
          className="inline-flex shrink-0 items-center gap-1.5 font-code text-[0.56rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
        >
          <Settings2 className="size-3" /> Notification settings
        </Link>
      </section>
    </div>
  );
}
