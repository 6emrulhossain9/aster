"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AtSign,
  Bell,
  Heart,
  Loader2,
  Mail,
  MessageCircle,
  Sparkles,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/toast";
import {
  markNotificationReadAction,
} from "@/lib/actions/social";
import type { NotificationType, NotificationView } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";

const icons: Record<NotificationType, LucideIcon> = {
  like: Heart,
  comment: MessageCircle,
  follow: UserPlus,
  mention: AtSign,
  message: Mail,
  community: Users,
  system: Sparkles,
  request: Mail,
};

const tones: Record<NotificationType, string> = {
  like: "bg-vermilion-soft text-vermilion",
  comment: "bg-cobalt-soft text-cobalt",
  follow: "bg-sage-soft text-sage",
  mention: "bg-cobalt-soft text-cobalt",
  message: "bg-gold-soft text-gold",
  community: "bg-sage-soft text-sage",
  system: "bg-surface text-muted",
  request: "bg-gold-soft text-gold",
};

export function MarkAllReadButton({ unread }: { unread: number }) {
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  if (unread === 0) return null;

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await markNotificationReadAction();
          if (!result.ok) {
            toast({
              title: "Could not mark everything read",
              description: result.error,
              tone: "error",
            });
            return;
          }
          toast({ title: "All caught up", tone: "success" });
          router.refresh();
        });
      }}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-xs font-medium text-muted transition-colors hover:border-ink/20 hover:text-ink disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Bell className="size-3.5" />
      )}
      Mark all read
    </button>
  );
}

export function NotificationList({
  notifications,
}: {
  notifications: NotificationView[];
}) {
  const router = useRouter();

  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card shadow-card">
      {notifications.map((notification) => {
        const Icon = icons[notification.type];
        return (
          <Link
            key={notification.id}
            href={notification.href}
            onClick={() => {
              if (!notification.read) {
                void markNotificationReadAction(notification.id).then(() =>
                  router.refresh(),
                );
              }
            }}
            className={cn(
              "group flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-surface/70",
              !notification.read && "bg-vermilion-soft/10",
            )}
          >
            <span className="relative mt-0.5 shrink-0">
              {notification.actor ? (
                <Avatar
                  src={notification.actor.avatar}
                  name={notification.actor.name}
                  size={40}
                />
              ) : (
                <span className="flex size-10 items-center justify-center rounded-full border border-line bg-surface">
                  <Sparkles className="size-4 text-gold" />
                </span>
              )}
              <span
                className={cn(
                  "absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full ring-2 ring-card",
                  tones[notification.type],
                )}
              >
                <Icon className="size-2.5" />
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "text-sm leading-relaxed text-muted",
                  !notification.read && "text-ink",
                )}
              >
                {notification.actor ? (
                  <span className="font-medium text-ink">
                    {notification.actor.name}
                  </span>
                ) : (
                  <span className="font-medium text-ink">Aster</span>
                )}{" "}
                {notification.text}
              </p>
              <p className="mt-1 font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
                {formatRelativeTime(notification.createdAt)}
                {!notification.read ? (
                  <span className="ml-2 inline-flex items-center gap-1 text-vermilion">
                    <span className="size-1 rounded-full bg-vermilion" /> new
                  </span>
                ) : null}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
