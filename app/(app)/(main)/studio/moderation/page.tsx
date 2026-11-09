import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Flag,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { TabLinks } from "@/components/ui/tab-links";
import { ModerationActions } from "@/components/studio/moderation-actions";
import { getReports } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import { formatRelativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Moderation" };

type Status = "open" | "resolved" | "dismissed" | "all";

export default async function ModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireOnboardedUser();
  if (user.role !== "admin" && user.role !== "moderator") notFound();

  const params = await searchParams;
  const status: Status =
    params.status === "resolved" ||
    params.status === "dismissed" ||
    params.status === "all"
      ? params.status
      : "open";

  const reports = await getReports(user.id);
  const open = reports.filter((report) => report.status === "open");
  const resolved = reports.filter((report) => report.status === "resolved");
  const dismissed = reports.filter((report) => report.status === "dismissed");
  const visible =
    status === "open"
      ? open
      : status === "resolved"
        ? resolved
        : status === "dismissed"
          ? dismissed
          : reports;

  const tab = (value: Status) =>
    value === "open"
      ? "/studio/moderation"
      : `/studio/moderation?status=${value}`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/studio"
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-code text-[0.58rem] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" /> Studio
        </Link>
        <Badge tone="cobalt">
          <ShieldCheck className="size-2.5" /> {user.role}
        </Badge>
      </div>

      <header>
        <p className="eyebrow">Care, not punishment</p>
        <h1 className="mt-1.5 font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
          Moderation
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          A human queue for the moments that need a human. Read carefully, act
          plainly, and write down what you decided.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Open",
            value: open.length,
            icon: <Clock className="size-4" />,
            tone: "text-vermilion bg-vermilion-soft",
          },
          {
            label: "Resolved",
            value: resolved.length,
            icon: <CheckCircle2 className="size-4" />,
            tone: "text-sage bg-sage-soft",
          },
          {
            label: "Dismissed",
            value: dismissed.length,
            icon: <XCircle className="size-4" />,
            tone: "text-muted bg-surface",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3 shadow-card"
          >
            <span className={`flex size-9 items-center justify-center rounded-full ${item.tone}`}>
              {item.icon}
            </span>
            <div>
              <p className="font-display text-2xl leading-none text-ink">{item.value}</p>
              <p className="font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
                {item.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-line bg-card shadow-card">
        <div className="border-b border-line px-3">
          <TabLinks
            items={[
              { label: "Open", href: tab("open"), count: open.length },
              { label: "Resolved", href: tab("resolved"), count: resolved.length },
              { label: "Dismissed", href: tab("dismissed"), count: dismissed.length },
              { label: "All", href: tab("all"), count: reports.length },
            ]}
            active={tab(status)}
            ariaLabel="Report status"
          />
        </div>

        {visible.length > 0 ? (
          <div className="divide-y divide-line">
            {visible.map((report) => (
              <article key={report.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral">{report.targetLabel}</Badge>
                  <Badge
                    tone={
                      report.status === "open"
                        ? "vermilion"
                        : report.status === "resolved"
                          ? "sage"
                          : "neutral"
                    }
                  >
                    {report.status}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ink">
                    <Flag className="size-3 text-vermilion" /> {report.reason}
                  </span>
                  <time
                    dateTime={report.createdAt}
                    className="ml-auto font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint"
                  >
                    {formatRelativeTime(report.createdAt)}
                  </time>
                </div>

                <div className="mt-3 rounded-2xl border border-line bg-surface/60 p-3.5">
                  <p className="text-sm leading-relaxed text-ink">
                    {report.targetExcerpt || "No text available."}
                  </p>
                  {report.targetHref ? (
                    <Link
                      href={report.targetHref}
                      className="mt-2 inline-flex items-center gap-1 font-code text-[0.54rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
                    >
                      View reported content <ArrowUpRight className="size-3" />
                    </Link>
                  ) : null}
                </div>

                {report.detail ? (
                  <div className="mt-3">
                    <p className="eyebrow">Reporter&apos;s context</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {report.detail}
                    </p>
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <div className="flex items-center gap-2">
                    {report.reporter ? (
                      <Link
                        href={`/u/${report.reporter.handle}`}
                        className="flex items-center gap-2 text-xs text-muted hover:text-ink"
                      >
                        <Avatar
                          src={report.reporter.avatar}
                          name={report.reporter.name}
                          size={22}
                        />
                        reported by @{report.reporter.handle}
                      </Link>
                    ) : (
                      <span className="text-xs text-muted">reporter unavailable</span>
                    )}
                    {report.resolvedAt ? (
                      <span className="font-code text-[0.5rem] uppercase tracking-[0.08em] text-faint">
                        · closed {formatRelativeTime(report.resolvedAt)}
                      </span>
                    ) : null}
                  </div>
                  {report.status === "open" ? (
                    <ModerationActions reportId={report.id} />
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-4">
            <EmptyState
              icon={<ShieldCheck className="size-5" />}
              title={
                status === "open"
                  ? "Nothing needs a decision"
                  : "Nothing in this view"
              }
              description={
                status === "open"
                  ? "The queue is clear. New reports will appear here for a human to read."
                  : "Try another status to review the history of decisions."
              }
            />
          </div>
        )}
      </div>

      <section className="rounded-3xl border border-line bg-surface/50 p-4 sm:p-5">
        <p className="eyebrow">How this queue works</p>
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted">
          <li>· Reports are reviewed by people, never auto-published.</li>
          <li>· Resolving or dismissing closes the report; it does not delete the content.</li>
          <li>· The reporter is never revealed to the person reported.</li>
          <li>· Decisions are recorded on the report. Appeals and blocking are not available yet.</li>
        </ul>
      </section>
    </div>
  );
}
