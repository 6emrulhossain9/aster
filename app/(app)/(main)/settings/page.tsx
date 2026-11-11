import type { Metadata } from "next";
import Link from "next/link";
import {
  Bell,
  LockKeyhole,
  LogOut,
  Mail,
  MessageCircle,
  Palette,
  UserCog,
  UserRound,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TabLinks } from "@/components/ui/tab-links";
import { ProfileSettingsForm } from "@/components/settings/profile-settings-form";
import { AppearanceSettings } from "@/components/settings/appearance-settings";
import { SettingsToggles } from "@/components/settings/settings-toggles";
import { signOutAction } from "@/lib/actions/auth";
import { requireOnboardedUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };

type Section =
  | "profile"
  | "appearance"
  | "notifications"
  | "privacy"
  | "messages"
  | "account";

const SECTIONS: { id: Section; label: string; icon: React.ReactNode }[] = [
  { id: "profile", label: "Profile", icon: <UserRound className="size-3.5" /> },
  { id: "appearance", label: "Appearance", icon: <Palette className="size-3.5" /> },
  {
    id: "notifications",
    label: "Notifications",
    icon: <Bell className="size-3.5" />,
  },
  {
    id: "privacy",
    label: "Privacy",
    icon: <LockKeyhole className="size-3.5" />,
  },
  {
    id: "messages",
    label: "Messages",
    icon: <MessageCircle className="size-3.5" />,
  },
  { id: "account", label: "Account", icon: <UserCog className="size-3.5" /> },
];

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const section: Section = SECTIONS.some((item) => item.id === params.section)
    ? (params.section as Section)
    : "profile";

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
          Settings
        </h1>
        <Button asChild variant="soft" size="sm">
          <Link href={`/u/${user.handle}`}>
            <UserRound className="size-3.5" /> View profile
          </Link>
        </Button>
      </header>

      <div className="sticky top-14 z-20 -mx-1 bg-paper/90 px-1 pt-1 backdrop-blur-md lg:top-0">
        <TabLinks
          items={SECTIONS.map((item) => ({
            label: item.label,
            href:
              item.id === "profile"
                ? "/settings"
                : `/settings?section=${item.id}`,
          }))}
          active={
            section === "profile" ? "/settings" : `/settings?section=${section}`
          }
          ariaLabel="Settings sections"
        />
      </div>

      {section === "profile" ? <ProfileSettingsForm user={user} /> : null}

      {section === "appearance" ? (
        <AppearanceSettings initialReduceMotion={user.settings.reduceMotion} />
      ) : null}

      {section === "notifications" ? (
        <div className="flex items-center gap-3 py-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
            <Bell className="size-4" />
          </span>
          <p className="text-sm text-muted">
            Replies, mentions, follows, and requests appear in your notifications.
          </p>
        </div>
      ) : null}

      {section === "privacy" ? (
        <SettingsToggles
          initial={user.settings}
          items={[
            {
              key: "privateProfile",
              label: "Keep my posts private",
              description:
                "Only people who follow you can see your posts, stories, and media.",
            },
          ]}
        />
      ) : null}

      {section === "messages" ? (
        <SettingsToggles
          initial={user.settings}
          items={[
            {
              key: "readReceipts",
              label: "Read receipts",
              description:
                "Show the other person when you've read their message. When off, receipts are hidden both ways.",
            },
            {
              key: "messageRequests",
              label: "Message requests",
              description:
                "People outside your circle can request a conversation instead of landing in your inbox.",
            },
          ]}
        />
      ) : null}

      {section === "account" ? (
        <div className="space-y-5">
          <section>
            <div className="flex items-start gap-3 py-2">
              <Avatar src={user.avatar} name={user.name} size={48} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl text-ink">{user.name}</h2>
                  <Badge tone={user.role === "member" ? "neutral" : "cobalt"}>
                    {user.role}
                  </Badge>
                </div>
                <p className="font-code text-[0.56rem] text-faint">
                  @{user.handle} · joined {formatDate(user.joinedAt)}
                </p>
              </div>
            </div>
            <dl className="mt-3 space-y-3 border-t border-line/60 pt-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Email</dt>
                <dd className="inline-flex items-center gap-1.5 text-ink">
                  <Mail className="size-3.5 text-faint" /> {user.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Account ID</dt>
                <dd className="font-code text-[0.6rem] text-faint">{user.id}</dd>
              </div>
            </dl>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-4">
            <h2 className="font-display text-xl text-ink">Session</h2>
            <form action={signOutAction}>
              <Button type="submit" variant="outline">
                <LogOut className="size-4" /> Sign out
              </Button>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}
