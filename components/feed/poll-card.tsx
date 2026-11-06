"use client";

import { useTransition, useState } from "react";
import { Check } from "lucide-react";
import { votePollAction } from "@/lib/actions/social";
import { useToast } from "@/components/ui/toast";
import { cn, formatCount } from "@/lib/utils";
import type { Poll } from "@/lib/types";

export function PollCard({
  postId,
  poll,
  initialVote,
}: {
  postId: string;
  poll: Poll;
  initialVote?: string;
}) {
  const [options, setOptions] = useState(poll.options);
  const [voted, setVoted] = useState<string | undefined>(initialVote);
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();
  const total = options.reduce((sum, option) => sum + option.votes, 0);

  const vote = (optionId: string) => {
    if (voted || pending) return;
    setVoted(optionId);
    setOptions((current) =>
      current.map((option) =>
        option.id === optionId ? { ...option, votes: option.votes + 1 } : option,
      ),
    );
    startTransition(async () => {
      const result = await votePollAction(postId, optionId);
      if (!result.ok) {
        setVoted(undefined);
        setOptions((current) =>
          current.map((option) =>
            option.id === optionId
              ? { ...option, votes: Math.max(0, option.votes - 1) }
              : option,
          ),
        );
        toast({ title: "Could not record your vote", description: result.error, tone: "error" });
      }
    });
  };

  return (
    <div className="rounded-2xl border border-line bg-surface/60 p-4">
      <p className="text-[0.82rem] font-medium text-ink">{poll.question}</p>
      <div className="mt-3 space-y-2">
        {options.map((option) => {
          const percent = total === 0 ? 0 : Math.round((option.votes / total) * 100);
          const selected = voted === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => vote(option.id)}
              disabled={Boolean(voted) || pending}
              aria-pressed={selected}
              className={cn(
                "relative block w-full overflow-hidden rounded-xl border border-line bg-card px-3.5 py-2.5 text-left text-[0.82rem] transition-colors",
                !voted && "hover:border-vermilion/50",
                selected && "border-vermilion/50",
              )}
            >
              {voted ? (
                <span
                  className={cn(
                    "absolute inset-y-0 left-0 bg-vermilion/10 transition-[width] duration-500",
                    selected && "bg-vermilion/18",
                  )}
                  style={{ width: `${percent}%` }}
                  aria-hidden
                />
              ) : null}
              <span className="relative flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-ink">
                  {option.label}
                  {selected ? <Check className="size-3.5 text-vermilion" /> : null}
                </span>
                {voted ? (
                  <span className="font-code text-[0.62rem] text-muted">{percent}%</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2.5 font-code text-[0.58rem] uppercase tracking-[0.1em] text-faint">
        {formatCount(total)} votes · {voted ? "you voted" : "choose one"}
      </p>
    </div>
  );
}
