import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { ComposerForm } from "@/components/compose/composer-form";
import { getJoinedCommunities } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create a post" };

export default async function ComposePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; community?: string }>;
}) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const communities = await getJoinedCommunities(user.id);
  const initialCommunity = params.community
    ? communities.find((community) => community.slug === params.community)
    : undefined;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/home"
          className="inline-flex items-center gap-2 font-code text-[0.6rem] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" /> Back to feed
        </Link>
        <p className="font-code text-[0.58rem] uppercase tracking-[0.1em] text-faint">
          Drafts stay on this device
        </p>
      </div>

      <header>
        <p className="eyebrow">New post</p>
        <h1 className="mt-1.5 font-display text-[2.5rem] leading-none text-ink">
          Put something good into the world.
        </h1>
      </header>

      <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface/60 px-4 py-3">
        <Info className="mt-0.5 size-3.5 shrink-0 text-cobalt" />
        <p className="text-xs leading-relaxed text-muted">
          Posts are visible to the audience you choose. You can delete your own posts
          at any time. In this local preview, uploaded images are stored under
          <span className="font-code text-[0.62rem] text-ink"> public/uploads</span>.
        </p>
      </div>

      <ComposerForm
        viewer={{ name: user.name, avatar: user.avatar }}
        communities={communities.map((community) => ({
          id: community.id,
          name: community.name,
          slug: community.slug,
        }))}
        initialCommunityId={initialCommunity?.id}
        initialVisibility={initialCommunity ? "community" : "public"}
        initialPoll={params.mode === "poll"}
      />
    </div>
  );
}
