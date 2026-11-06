"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Radio } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { setNowStatusAction } from "@/lib/actions/social";
import type { NowStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const EMOJIS = ["☕", "🌿", "💻", "🚶", "🎧", "🍞", "📚", "🌙"];

export function NowDialog({
  now,
  trigger,
}: {
  now?: NowStatus;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState(now?.text ?? "");
  const [emoji, setEmoji] = React.useState(now?.emoji ?? "☕");
  const [hours, setHours] = React.useState(4);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      toast({ title: "Add a few words", description: "Tell people what you're up to.", tone: "error" });
      return;
    }
    startTransition(async () => {
      const result = await setNowStatusAction({ text, emoji, hours });
      if (!result.ok) {
        toast({ title: "Could not update your Now", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "You're now on Aster", description: `This will fade in ${hours} hours.`, tone: "success" });
      setOpen(false);
      router.refresh();
    });
  };

  const clear = () => {
    startTransition(async () => {
      const result = await setNowStatusAction(null);
      if (!result.ok) {
        toast({ title: "Could not clear your Now", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "Your Now has faded", tone: "success" });
      setText("");
      setOpen(false);
      router.refresh();
    });
  };

  return (
    <Modal
      title="Set a Now"
      description="A small signal of what you're doing right now. It fades automatically, so it never becomes a performance."
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
    >
      <form onSubmit={save} className="space-y-4">
        <div>
          <p className="mb-2 text-[0.8rem] font-medium text-ink">How does it feel?</p>
          <div className="flex flex-wrap gap-1.5">
            {EMOJIS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setEmoji(item)}
                aria-pressed={emoji === item}
                className={cn(
                  "flex size-9 items-center justify-center rounded-xl border border-line bg-card text-base transition-colors hover:border-vermilion/40",
                  emoji === item && "border-vermilion bg-vermilion-soft",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="now-text" className="mb-2 block text-[0.8rem] font-medium text-ink">
            What are you up to?
          </label>
          <input
            id="now-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={80}
            placeholder="free for a coffee walk"
            className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-ink placeholder:text-faint focus:border-vermilion focus:outline-none"
          />
          <p className="mt-1 text-right font-code text-[0.55rem] text-faint">{text.length}/80</p>
        </div>
        <div>
          <label htmlFor="now-hours" className="mb-2 block text-[0.8rem] font-medium text-ink">
            Fades after
          </label>
          <select
            id="now-hours"
            value={hours}
            onChange={(event) => setHours(Number(event.target.value))}
            className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:border-vermilion focus:outline-none"
          >
            <option value={1}>1 hour</option>
            <option value={2}>2 hours</option>
            <option value={4}>4 hours</option>
            <option value={8}>8 hours</option>
          </select>
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
          {now ? (
            <Button type="button" variant="ghost" onClick={clear} disabled={pending}>
              Clear my Now
            </Button>
          ) : null}
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Radio className="size-4" />}
            Set Now
          </Button>
        </div>
      </form>
    </Modal>
  );
}
