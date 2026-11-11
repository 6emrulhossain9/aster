import type { Metadata } from "next";
import Link from "next/link";
import { Compass, ImagePlus, Plus, Radio, Sparkles, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { TabLinks } from "@/components/ui/tab-links";
import { StoryRail } from "@/components/feed/story-rail";
import { PostCard } from "@/components/feed/post-card";
import { NowDialog } from "@/components/feed/now-dialog";
import { getFeed, getStoryGroups } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";

export const metadata: Metadata = { title: "Home" };

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function isActive(expiresAt: string) {
  return new Date(expiresAt).getTime() > Date.now();
}

function timeLeft(expiresAt: string) {
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return null;
  const hours = Math.floor(ms / 3_600_000);
  if (hours >= 1) return `${hours}h left`;
  return `${Math.max(1, Math.floor(ms / 60_000))}m left`;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const tab = params.tab === "following" ? "following" : "for-you";
  const [posts, storyGroups] = await Promise.all([
    getFeed(user.id, { tab, includeComments: true, limit: 18 }),
    getStoryGroups(user.id),
  ]);

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  const activeNow =
    user.now && isActive(user.now.expiresAt) ? user.now : undefined;
  const remaining = activeNow ? timeLeft(activeNow.expiresAt) : null;

  return (
    <div className="space-y-5">
      <header className="animate-fade-up">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{today}</p>
            <h1 className="mt-1.5 font-display text-[2.4rem] leading-none text-ink sm:text-[2.8rem]">
              {greeting()}, {user.name.split(" ")[0]}.
            </h1>
          </div>
          <NowDialog
            now={activeNow}
            trigger={
              <button
                type="button"
                className="group mt-1 flex max-w-[190px] items-center gap-2 rounded-2xl bg-surface/70 px-3 py-2 text-left transition-colors hover:bg-surface sm:max-w-xs"
              >
                <span className="relative flex size-2 shrink-0">
                  {activeNow ? (
                    <>
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-vermilion opacity-50" />
                      <span className="relative inline-flex size-2 rounded-full bg-vermilion" />
                    </>
                  ) : (
                    <span className="relative inline-flex size-2 rounded-full bg-line-strong" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block font-code text-[0.53rem] uppercase tracking-[0.1em] text-faint">
                    Your Now
                  </span>
                  <span className="block truncate text-xs text-ink">
                    {activeNow
                      ? `${activeNow.emoji} ${activeNow.text}`
                      : "What are you up to?"}
                  </span>
                </span>
              </button>
            }
          />
        </div>
      </header>

      <StoryRail
        groups={storyGroups}
        viewer={{ name: user.name, handle: user.handle, avatar: user.avatar }}
      />

      <section className="rounded-2xl bg-surface/50 p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <Avatar src={user.avatar} name={user.name} size={38} />
          <Link
            href="/compose"
            className="flex h-10 flex-1 items-center rounded-full bg-card px-4 text-sm text-faint transition-colors hover:text-muted"
          >
            Share something worth keeping…
          </Link>
        </div>
        <div className="mt-2.5 flex items-center gap-1">
          <Link
            href="/compose?mode=photo"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <ImagePlus className="size-4 text-sage" /> Photo
          </Link>
          <Link
            href="/compose?mode=poll"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <Plus className="size-4 text-gold" /> Poll
          </Link>
          <Link
            href="/communities"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <Users className="size-4 text-cobalt" /> A room
          </Link>
          <Link
            href="/compose"
            className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-paper transition-opacity hover:opacity-90"
          >
            <Sparkles className="size-3.5" /> Write
          </Link>
        </div>
      </section>

      <div className="sticky top-14 z-20 -mx-1 bg-paper/90 px-1 pt-1 backdrop-blur-md lg:top-0">
        <TabLinks
          items={[
            { label: "For you", href: "/home" },
            { label: "Following", href: "/home?tab=following" },
          ]}
          active={tab === "following" ? "/home?tab=following" : "/home"}
          ariaLabel="Feed filters"
        />
      </div>

      {posts.length > 0 ? (
        <div className="divide-y divide-line/60">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} viewerId={user.id} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <Radio className="size-6 text-faint" />
          <h2 className="mt-4 font-display text-2xl text-ink">Quiet in here, for now</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            Follow a few more people, or start something of your own.
          </p>
          <Button asChild className="mt-5">
            <Link href="/explore">
              <Compass className="size-4" /> Find people
            </Link>
          </Button>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 border-t border-line/60 py-9 text-center">
        <span className="font-display text-3xl text-faint">✳</span>
        <p className="font-display text-2xl text-ink">You&apos;re all caught up.</p>
        <div className="flex items-center gap-4">
          <Link
            href="/explore"
            className="font-code text-[0.58rem] uppercase tracking-[0.1em] text-cobalt hover:underline"
          >
            Explore something new
          </Link>
          <span className="size-1 rounded-full bg-line-strong" />
          <Link
            href="/messages"
            className="font-code text-[0.58rem] uppercase tracking-[0.1em] text-cobalt hover:underline"
          >
            Say hello to someone
          </Link>
        </div>
        {activeNow && remaining ? (
          <p className="mt-2 font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">
            Your Now · {activeNow.emoji} {activeNow.text} · {remaining}
          </p>
        ) : null}
      </div>
    </div>
  );
}
