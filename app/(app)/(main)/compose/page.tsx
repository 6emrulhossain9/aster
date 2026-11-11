import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
      </div>

      <header>
        <p className="eyebrow">New post</p>
        <h1 className="mt-1.5 font-display text-[2.5rem] leading-none text-ink">
          Put something good into the world.
        </h1>
      </header>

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
