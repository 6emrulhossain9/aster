import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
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
import { Badge } from "@/components/ui/badge";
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
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">A quiet look at the work</p>
          <h1 className="mt-1.5 font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
            Studio
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
            What&apos;s finding people, what&apos;s starting conversations, and who
            keeps coming back. No vanity metrics, just useful signals.
          </p>
        </div>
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

      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="sage">
          <CalendarDays className="size-2.5" /> last 7 days
        </Badge>
        <span className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">
          calculated from live activity
        </span>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {studio.stats.map((stat, index) => (
          <article
            key={stat.label}
            className="rounded-3xl border border-line bg-card p-4 shadow-card"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-surface text-muted">
                {STAT_ICONS[index] ?? STAT_ICONS[0]}
              </span>
              {stat.change !== null ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-code text-[0.52rem] uppercase tracking-[0.06em]",
                    stat.change >= 0
                      ? "bg-sage-soft text-sage"
                      : "bg-vermilion-soft text-vermilion",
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
            <p className="mt-4 font-display text-[2rem] leading-none text-ink">
              {stat.value}
            </p>
            <p className="mt-1.5 text-xs font-medium text-ink">{stat.label}</p>
            <p className="mt-0.5 text-[0.65rem] leading-relaxed text-faint">
              {stat.hint}
            </p>
          </article>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Reach</p>
              <h2 className="mt-1 font-display text-2xl text-ink">A week of replies</h2>
            </div>
            <span className="font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
              replies / day
            </span>
          </div>
          {hasChart ? (
            <div className="mt-7 flex h-40 items-end gap-2 sm:gap-3">
              {studio.chart.map((point) => (
                <div key={point.label} className="group flex h-full flex-1 flex-col justify-end gap-2">
                  <div
                    className="relative w-full rounded-t-lg bg-gradient-to-t from-vermilion/70 to-vermilion/25 transition-colors group-hover:from-vermilion group-hover:to-vermilion/40"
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
            <p className="mt-7 rounded-2xl border border-dashed border-line px-4 py-10 text-center text-xs leading-relaxed text-muted">
              No replies yet. When someone joins the conversation under your posts,
              the week will fill in here.
            </p>
          )}
          <p className="mt-3 border-t border-line pt-2.5 text-[0.68rem] leading-relaxed text-muted">
            Replies on your posts, counted by day. No estimated or simulated numbers.
          </p>
        </section>

        <section className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Who&apos;s listening</p>
              <h2 className="mt-1 font-display text-2xl text-ink">Audience interests</h2>
            </div>
            <Users className="size-4 text-faint" />
          </div>
          <div className="mt-4 space-y-3">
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

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Your strongest work</p>
            <h2 className="mt-1 font-display text-2xl text-ink">Top posts</h2>
          </div>
          <Link
            href={`/u/${user.handle}`}
            className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
          >
            See profile
          </Link>
        </div>
        {studio.topPosts.length > 0 ? (
          <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card shadow-card">
            {studio.topPosts.map((post, index) => (
              <Link
                key={post.id}
                href={`/post/${post.id}`}
                className="group flex items-start gap-3 p-4 transition-colors hover:bg-surface/70"
              >
                <span className="mt-0.5 font-display text-2xl leading-none text-faint">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-relaxed text-ink">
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
            title="Your first signal is waiting"
            description="Publish a post, then return here. Studio will show what reached people and what started a conversation."
            action={
              <Button asChild>
                <Link href="/compose">
                  <PenLine className="size-4" /> Write your first post
                </Link>
              </Button>
            }
          />
        )}
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Fresh from you</p>
            <h2 className="mt-1 font-display text-2xl text-ink">Recent posts</h2>
          </div>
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
                className="group rounded-2xl border border-line bg-card p-3.5 transition-colors hover:border-vermilion/30"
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
          <p className="rounded-2xl border border-line bg-card/60 px-4 py-3 text-center text-xs text-muted">
            Nothing published yet. The studio is quiet until you make something.
          </p>
        )}
      </section>

      <p className="rounded-2xl border border-line bg-surface/50 px-4 py-3 text-center font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
        Studio counts are calculated directly from activity in Aster · impression
        tracking is not enabled yet
      </p>
    </div>
  );
}
