import type { Metadata } from "next";
import { Film, Sparkles } from "lucide-react";
import { ReelComposer } from "@/components/reels/reel-composer";
import { ReelExperience } from "@/components/reels/reel-experience";
import { getReelComments, getReels, getViewer } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";

export const metadata: Metadata = { title: "Reels" };

export default async function ReelsPage() {
  const user = await requireOnboardedUser();
  const [reels, viewer] = await Promise.all([getReels(user.id), getViewer(user.id)]);
  if (!viewer) return null;

  const commentLists = await Promise.all(
    reels.map((reel) => getReelComments(user.id, reel.id)),
  );
  const comments = Object.fromEntries(
    reels.map((reel, index) => [reel.id, commentLists[index]]),
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Moving pictures</p>
          <h1 className="mt-1.5 flex items-center gap-2 font-display text-[2.5rem] leading-none text-ink">
            Reels <Film className="size-6 text-vermilion" strokeWidth={1.6} />
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
            Short films, process notes, and the corners of a day worth keeping. Sound
            off by default. Your attention stays yours.
          </p>
        </div>
        <ReelComposer viewerName={user.name} />
      </header>

      <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface/50 px-4 py-3">
        <Sparkles className="size-3.5 shrink-0 text-gold" />
        <p className="text-xs leading-relaxed text-muted">
          Use the arrows or your keyboard to move between reels. Playback is muted
          until you turn on sound.
        </p>
      </div>

      {reels.length > 0 ? (
        <ReelExperience reels={reels} comments={comments} viewer={viewer} />
      ) : (
        <div className="rounded-3xl border border-dashed border-line-strong bg-surface/50 px-6 py-16 text-center">
          <Film className="mx-auto size-6 text-faint" />
          <h2 className="mt-4 font-display text-3xl text-ink">No reels yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            The shelf is waiting for its first short film. A few honest seconds is
            enough.
          </p>
        </div>
      )}
    </div>
  );
}
