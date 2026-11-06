import type { Metadata } from "next";
import Link from "next/link";
import {
  Compass,
  ImagePlus,
  Plus,
  Radio,
  Sparkles,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { TabLinks } from "@/components/ui/tab-links";
import { StoryRail } from "@/components/feed/story-rail";
import { PostCard } from "@/components/feed/post-card";
import { NowDialog } from "@/components/feed/now-dialog";
import { getFeed, getStoryGroups } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import { formatRelativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Home" };

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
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
            now={user.now}
            trigger={
              <button
                type="button"
                className="group mt-1 flex max-w-[190px] items-center gap-2 rounded-2xl border border-line bg-card px-3 py-2 text-left transition-colors hover:border-vermilion/40 sm:max-w-xs"
              >
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-vermilion opacity-50" />
                  <span className="relative inline-flex size-2 rounded-full bg-vermilion" />
                </span>
                <span className="min-w-0">
                  <span className="block font-code text-[0.53rem] uppercase tracking-[0.1em] text-faint">
                    Your Now
                  </span>
                  <span className="block truncate text-xs text-ink">
                    {user.now
                      ? `${user.now.emoji} ${user.now.text}`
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

      <section className="rounded-3xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-center gap-3">
          <Avatar src={user.avatar} name={user.name} size={38} />
          <Link
            href="/compose"
            className="flex h-10 flex-1 items-center rounded-full border border-line bg-surface/60 px-4 text-sm text-faint transition-colors hover:border-vermilion/40 hover:text-muted"
          >
            Share something worth keeping…
          </Link>
        </div>
        <div className="mt-3 flex items-center gap-1 border-t border-line/70 pt-2.5">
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

      <div className="sticky top-0 z-20 -mx-1 bg-paper/90 px-1 pt-1 backdrop-blur-md lg:top-0">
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
        <div className="space-y-4 sm:space-y-5">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} viewerId={user.id} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-line-strong bg-surface/50 px-6 py-14 text-center">
          <Radio className="mx-auto size-6 text-faint" />
          <h2 className="mt-4 font-display text-2xl text-ink">Quiet in here, for now</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            Follow a few more people or start a conversation of your own. Aster is
            better when it begins with someone.
          </p>
          <Button asChild className="mt-5">
            <Link href="/explore">
              <Compass className="size-4" /> Find people
            </Link>
          </Button>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 border-t border-line py-10 text-center">
        <span className="font-display text-3xl text-faint">✳</span>
        <p className="font-display text-2xl text-ink">You&apos;re all caught up.</p>
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          There is a whole life outside this feed. We&apos;ll be here when you come back.
        </p>
        <div className="mt-1 flex items-center gap-4">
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
        {user.now ? (
          <p className="mt-3 font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">
            Your Now · {user.now.emoji} {user.now.text} ·{" "}
            {formatRelativeTime(user.now.expiresAt) === "just now"
              ? "fading"
              : "active"}
          </p>
        ) : null}
      </div>
    </div>
  );
}
