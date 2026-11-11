import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  Heart,
  MessageCircle,
  PenLine,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getReports, getStudio } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import { cn, formatRelativeTime, truncate } from "@/lib/utils";

export const metadata: Metadata = { title: "Studio" };

const STAT_ICONS = [
  <Eye key="eye" className="size-4" />,
  <UserRound key="user" className="size-4" />,
  <Heart key="heart" className="size-4" />,
  <MessageCircle key="message" className="size-4" />,
];

export default async function StudioPage() {
  const user = await requireOnboardedUser();
  const studio = await getStudio(user.id);
  const isModerator = user.role === "admin" || user.role === "moderator";
  const openReports = isModerator
    ? (await getReports(user.id)).filter((report) => report.status === "open").length
    : 0;

  const maxPoint = Math.max(1, ...studio.chart.map((point) => point.value));
  const hasChart = studio.chart.some((point) => point.value > 0);

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
          Studio
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          {isModerator ? (
            <Button asChild variant="soft" size="sm">
              <Link href="/studio/moderation">
                <ShieldCheck className="size-3.5" /> Moderation
                {openReports > 0 ? (
                  <span className="ml-1 flex min-w-4 items-center justify-center rounded-full bg-vermilion px-1.5 py-0.5 font-code text-[0.52rem] text-white">
                    {openReports}
                  </span>
                ) : null}
              </Link>
            </Button>
          ) : null}
          <Button asChild size="sm">
            <Link href="/compose">
              <PenLine className="size-3.5" /> New post
            </Link>
          </Button>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {studio.stats.map((stat, index) => (
          <article key={stat.label} className="border-t border-line/60 pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">
                {STAT_ICONS[index] ?? STAT_ICONS[0]}
              </span>
              {stat.change !== null ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 font-code text-[0.52rem] uppercase tracking-[0.06em]",
                    stat.change >= 0 ? "text-sage" : "text-vermilion",
                  )}
                >
                  <TrendingUp
                    className={cn("size-2.5", stat.change < 0 && "rotate-180")}
                  />
                  {stat.change >= 0 ? "+" : ""}
                  {stat.change}%
                </span>
              ) : null}
            </div>
            <p className="mt-2 font-display text-[2rem] leading-none text-ink">
              {stat.value}
            </p>
            <p className="mt-1.5 text-xs font-medium text-ink">{stat.label}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 border-t border-line/60 pt-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl text-ink">Replies this week</h2>
            <span className="font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
              replies / day
            </span>
          </div>
          {hasChart ? (
            <div className="mt-6 flex h-36 items-end gap-2 sm:gap-3">
              {studio.chart.map((point) => (
                <div
                  key={point.label}
                  className="group flex h-full flex-1 flex-col justify-end gap-2"
                >
                  <div
                    className="relative w-full rounded-t-md bg-gradient-to-t from-vermilion/70 to-vermilion/20 transition-colors group-hover:from-vermilion group-hover:to-vermilion/35"
                    style={{ height: `${Math.max(10, (point.value / maxPoint) * 100)}%` }}
                    title={`${point.label}: ${point.value.toLocaleString("en-US")}`}
                  />
                  <span className="text-center font-code text-[0.5rem] uppercase tracking-[0.06em] text-faint">
                    {point.label}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 py-10 text-center text-xs leading-relaxed text-muted">
              No replies yet.
            </p>
          )}
        </section>

        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl text-ink">Audience</h2>
            <Users className="size-4 text-faint" />
          </div>
          <div className="mt-5 space-y-3">
            {studio.audience.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink">{item.label}</span>
                  <span className="font-code text-[0.55rem] text-faint">
                    {item.value}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-cobalt/70"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
            {studio.audience.length === 0 ? (
              <p className="text-sm text-muted">No audience signals yet.</p>
            ) : null}
          </div>
        </section>
      </div>

      <section className="border-t border-line/60 pt-5">
        <div className="mb-1 flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl text-ink">Top posts</h2>
          <Link
            href={`/u/${user.handle}`}
            className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
          >
            See profile
          </Link>
        </div>
        {studio.topPosts.length > 0 ? (
          <div className="divide-y divide-line/60">
            {studio.topPosts.map((post, index) => (
              <Link
                key={post.id}
                href={`/post/${post.id}`}
                className="group flex items-start gap-3 py-3.5"
              >
                <span className="mt-0.5 font-display text-2xl leading-none text-faint">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-relaxed text-ink group-hover:text-vermilion">
                    {truncate(post.body, 220) || "A post without words"}
                  </p>
                  <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-code text-[0.54rem] uppercase tracking-[0.06em] text-faint">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="size-2.5" /> {post.likeCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="size-2.5" /> {post.commentCount}
                    </span>
                    <span>{formatRelativeTime(post.createdAt)}</span>
                  </p>
                </div>
                <ArrowUpRight className="mt-1 size-4 shrink-0 text-faint transition-colors group-hover:text-vermilion" />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Sparkles className="size-5" />}
            title="Nothing published yet"
            description="Your first post will show up here."
            action={
              <Button asChild>
                <Link href="/compose">
                  <PenLine className="size-4" /> Write a post
                </Link>
              </Button>
            }
          />
        )}
      </section>

      <section className="border-t border-line/60 pt-5">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl text-ink">Recent posts</h2>
          <Link
            href="/compose"
            className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
          >
            Write something new
          </Link>
        </div>
        {studio.recentPosts.length > 0 ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {studio.recentPosts.map((post) => (
              <Link
                key={post.id}
                href={`/post/${post.id}`}
                className="group rounded-xl bg-surface/50 p-3.5 transition-colors hover:bg-surface"
              >
                <p className="line-clamp-3 text-sm leading-relaxed text-ink">
                  {post.body || "A post without words"}
                </p>
                <div className="mt-2 flex items-center justify-between font-code text-[0.52rem] uppercase tracking-[0.06em] text-faint">
                  <span>{formatRelativeTime(post.createdAt)}</span>
                  <span className="inline-flex items-center gap-2">
                    <Heart className="size-2.5" /> {post.likeCount}
                    <MessageCircle className="size-2.5" /> {post.commentCount}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-xs text-muted">
            Nothing published yet.
          </p>
        )}
      </section>
    </div>
  );
}
