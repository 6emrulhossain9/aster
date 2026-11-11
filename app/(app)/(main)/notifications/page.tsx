import type { Metadata } from "next";
import Link from "next/link";
import { Inbox } from "lucide-react";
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
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h1 className="font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
            Notifications
          </h1>
          {unread.length > 0 ? (
            <span className="font-code text-[0.56rem] uppercase tracking-[0.08em] text-vermilion">
              {unread.length} new
            </span>
          ) : null}
        </div>
        <MarkAllReadButton unread={unread.length} />
      </header>

      <div>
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

        {visible.length > 0 ? (
          <NotificationList notifications={visible} />
        ) : (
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
                ? "Likes, replies, follows, and invitations will collect here."
                : undefined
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
        )}
      </div>
    </div>
  );
}
