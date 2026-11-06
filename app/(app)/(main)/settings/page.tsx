import type { Metadata } from "next";
import Link from "next/link";
import {
  Bell,
  LockKeyhole,
  LogOut,
  Mail,
  MessageCircle,
  Palette,
  ShieldCheck,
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
import { getAllUsers } from "@/lib/demo/queries";
import { signOutAction, switchPersonaAction } from "@/lib/actions/auth";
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

  const people = section === "account" ? await getAllUsers(user.id) : [];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Make it feel like yours</p>
          <h1 className="mt-1.5 font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
            Settings
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Your profile, your quiet preferences, and the boundaries you set around
            being here.
          </p>
        </div>
        <Button asChild variant="soft" size="sm">
          <Link href={`/u/${user.handle}`}>
            <UserRound className="size-3.5" /> View profile
          </Link>
        </Button>
      </header>

      <div className="sticky top-0 z-20 -mx-1 bg-paper/90 px-1 pt-1 backdrop-blur-md">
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
        <div className="space-y-4">
          <SettingsToggles
            initial={user.settings}
            items={[
              {
                key: "emailNotifications",
                label: "Email notifications",
                description:
                  "A digest of replies, mentions, and people you follow. No noise for every like.",
              },
              {
                key: "pushNotifications",
                label: "Push notifications",
                description:
                  "Gentle alerts for messages, requests, and conversations that involve you.",
              },
            ]}
          />
          <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface/50 px-4 py-3">
            <Bell className="mt-0.5 size-3.5 shrink-0 text-muted" />
            <p className="text-xs leading-relaxed text-muted">
              Delivery is simulated in this local preview. Your choices are saved to
              the demo account and will map to real notification channels when email
              and push providers are connected.
            </p>
          </div>
        </div>
      ) : null}

      {section === "privacy" ? (
        <div className="space-y-4">
          <SettingsToggles
            initial={user.settings}
            items={[
              {
                key: "privateProfile",
                label: "Keep my posts private",
                description:
                  "People who don't follow you see only your bio, interests, and people. New follows still need your approval in production.",
              },
              {
                key: "onlineStatus",
                label: "Show when I'm online",
                description:
                  "A small presence dot on your profile and in messages. Turning this off hides it from everyone.",
              },
              {
                key: "showActivity",
                label: "Show my activity",
                description:
                  "Let people see the rooms you've joined and the conversations you've joined in.",
              },
            ]}
          />
          <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <h2 className="font-display text-xl text-ink">Safety belongs here</h2>
                <p className="mt-1 max-w-lg text-xs leading-relaxed text-muted">
                  Reports go to a human moderation queue. Blocking, muting, and
                  report history will live in this section once the production
                  moderation service is connected.
                </p>
                <p className="mt-2 font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
                  Current preview · reporting is live · blocking is not yet
                </p>
              </div>
            </div>
          </section>
        </div>
      ) : null}

      {section === "messages" ? (
        <div className="space-y-4">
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
                  "People outside your circle can request a conversation instead of landing directly in your inbox.",
              },
            ]}
          />
          <div className="rounded-2xl border border-line bg-surface/50 px-4 py-3">
            <p className="text-xs leading-relaxed text-muted">
              Messages are encrypted in transit and at rest in production. Two-way
              end-to-end encryption is not yet enabled; do not use this preview for
              sensitive information.
            </p>
          </div>
        </div>
      ) : null}

      {section === "account" ? (
        <div className="space-y-4">
          <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
            <div className="flex items-start gap-3">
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
            <dl className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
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
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Age gate</dt>
                <dd className="text-ink">16+ launch default</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
            <p className="eyebrow">Preview controls</p>
            <h2 className="mt-1 font-display text-2xl text-ink">Step into another life</h2>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-muted">
              This is a local demo with simulated sign-in. Switch personas to see how
              the same product feels from someone else&apos;s feed, inbox, and orbit.
            </p>
            <form action={switchPersonaAction} className="mt-4 flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1 space-y-1.5">
                <span className="block text-[0.8rem] font-medium text-ink">
                  Preview as
                </span>
                <select
                  name="userId"
                  defaultValue={people[0]?.id}
                  className="h-11 w-full rounded-xl border border-line bg-surface/60 px-3 text-sm text-ink focus:border-vermilion focus:outline-none"
                >
                  {people.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.name} · @{person.handle}
                    </option>
                  ))}
                </select>
              </label>
              <Button type="submit" variant="soft" className="h-11">
                Switch persona
              </Button>
            </form>
          </section>

          <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-ink">Session</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Sign out on this device. Your demo data stays in the local store.
                </p>
              </div>
              <form action={signOutAction}>
                <Button type="submit" variant="outline">
                  <LogOut className="size-4" /> Sign out
                </Button>
              </form>
            </div>
          </section>

          <p className="px-1 text-center font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
            Aster local preview · simulated auth · no real credentials stored
          </p>
        </div>
      ) : null}
    </div>
  );
}
