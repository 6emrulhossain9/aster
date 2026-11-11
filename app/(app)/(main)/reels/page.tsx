import type { Metadata } from "next";
import { Film } from "lucide-react";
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
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-2 font-display text-[2.5rem] leading-none text-ink">
          Reels <Film className="size-6 text-vermilion" strokeWidth={1.6} />
        </h1>
        <ReelComposer viewerName={user.name} />
      </header>

      {reels.length > 0 ? (
        <ReelExperience reels={reels} comments={comments} viewer={viewer} />
      ) : (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <Film className="size-6 text-faint" />
          <h2 className="mt-4 font-display text-3xl text-ink">No reels yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            A few honest seconds is enough.
          </p>
        </div>
      )}
    </div>
  );
}
