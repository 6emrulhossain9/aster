import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChipLinks } from "@/components/ui/tab-links";
import { EmptyState } from "@/components/ui/empty-state";
import { CommunityCard } from "@/components/communities/community-card";
import { StartCommunityDialog } from "@/components/communities/start-community-dialog";
import { getCommunities } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import { formatCount } from "@/lib/utils";

export const metadata: Metadata = { title: "Communities" };

export default async function CommunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const communities = await getCommunities(user.id);
  const categories = [...new Set(communities.map((community) => community.category))];
  const activeCategory = categories.includes(params.category ?? "")
    ? params.category
    : undefined;
  const visible = activeCategory
    ? communities.filter((community) => community.category === activeCategory)
    : communities;
  const joined = communities.filter((community) => community.joined);

  const chips = [
    { label: "All rooms", href: "/communities" },
    ...categories.map((category) => ({
      label: category,
      href: `/communities?category=${encodeURIComponent(category)}`,
    })),
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Gather around something</p>
          <h1 className="mt-1.5 font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
            Rooms
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
            Communities with the ease of a feed and the depth of a forum. Find a table,
            pull up a chair, stay for the conversation.
          </p>
        </div>
        <StartCommunityDialog
          trigger={
            <Button>
              <Plus className="size-4" /> Start a room
            </Button>
          }
        />
      </header>

      {joined.length > 0 ? (
        <section className="rounded-3xl border border-line bg-surface/55 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-vermilion" />
              <h2 className="font-display text-xl text-ink">Your rooms</h2>
            </div>
            <span className="font-code text-[0.56rem] uppercase tracking-[0.08em] text-faint">
              {joined.length} joined
            </span>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {joined.map((community) => (
              <Link
                key={community.id}
                href={`/communities/${community.slug}`}
                className="group flex min-w-[190px] items-center gap-2.5 rounded-2xl border border-line bg-card px-3 py-2.5 transition-colors hover:border-vermilion/40"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-ink font-display text-sm text-paper">
                  {community.icon}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium text-ink">
                    {community.name}
                  </span>
                  <span className="block font-code text-[0.52rem] uppercase tracking-[0.06em] text-faint">
                    {formatCount(community.memberCount)} members
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <ChipLinks items={chips} active={activeCategory ? chips.find((item) => item.label === activeCategory)?.href ?? "/communities" : "/communities"} />

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{activeCategory ?? "All corners"}</p>
            <h2 className="mt-1 font-display text-2xl text-ink">
              {activeCategory ?? "Every room, door open"}
            </h2>
          </div>
          <span className="font-code text-[0.56rem] uppercase tracking-[0.08em] text-faint">
            {visible.length} rooms
          </span>
        </div>
        {visible.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {visible.map((community) => (
              <CommunityCard key={community.id} community={community} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Users className="size-5" />}
            title="No rooms in this corner yet"
            description="Be the first to open one. A room can start with two people and a good question."
            action={
              <StartCommunityDialog
                trigger={
                  <Button>
                    <Plus className="size-4" /> Start a room
                  </Button>
                }
              />
            }
          />
        )}
      </section>

      <p className="rounded-2xl border border-line bg-card/60 px-4 py-3 text-center font-code text-[0.56rem] uppercase tracking-[0.1em] text-faint">
        Every room is shaped by its moderators and its rules. Read both before you pull up a chair.
      </p>
    </div>
  );
}
