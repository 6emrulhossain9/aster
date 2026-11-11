import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  Globe2,
  Lock,
  MapPin,
  Orbit,
  Play,
  Sparkles,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TabLinks } from "@/components/ui/tab-links";
import { FollowButton } from "@/components/people/follow-button";
import { MessageButton } from "@/components/people/message-button";
import { ProfileMenu } from "@/components/people/profile-menu";
import { PostCard } from "@/components/feed/post-card";
import {
  getFeed,
  getFollowers,
  getFollowing,
  getUserByHandle,
  getUserViewByHandle,
} from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import {
  formatCount,
  formatDate,
  pluralize,
  safeExternalUrl,
} from "@/lib/utils";

type ProfileTab = "posts" | "media" | "about" | "followers" | "following";
const TABS: ProfileTab[] = ["posts", "media", "about", "followers", "following"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const user = await getUserByHandle(handle);
  return {
    title: user ? `${user.name} (@${user.handle})` : "Profile",
    description: user?.bio || undefined,
  };
}

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const viewer = await requireOnboardedUser();
  const { handle } = await params;
  const query = await searchParams;
  const profile = await getUserViewByHandle(handle, viewer.id);
  if (!profile) notFound();

  const tab: ProfileTab = TABS.includes(query.tab as ProfileTab)
    ? (query.tab as ProfileTab)
    : "posts";
  const isOwn = profile.id === viewer.id;
  const canViewContent =
    isOwn || !profile.settings.privateProfile || profile.isFollowing;

  const [posts, followers, following] = await Promise.all([
    getFeed(viewer.id, { authorId: profile.id, includeComments: true }),
    getFollowers(viewer.id, profile.id),
    getFollowing(viewer.id, profile.id),
  ]);

  const website = safeExternalUrl(profile.website);
  const media = posts.flatMap((post) =>
    post.media.map((item) => ({ post, media: item })),
  );
  const nowActive = profile.nowActive;

  const tabHref = (value: ProfileTab) =>
    value === "posts"
      ? `/u/${profile.handle}`
      : `/u/${profile.handle}?tab=${value}`;

  return (
    <div className="space-y-5">
      <section>
        <div className="relative h-36 overflow-hidden rounded-2xl bg-surface sm:h-48">
          <Image
            src={profile.cover}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 720px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-paper/80 via-paper/10 to-transparent" />
        </div>

        <div className="pb-5">
          <div className="-mt-10 flex items-end justify-between gap-3">
            <Avatar
              src={profile.avatar}
              name={profile.name}
              size={86}
              ring
              orbit={profile.isOrbit}
            />
            <div className="mb-1 flex flex-wrap items-center justify-end gap-2">
              {isOwn ? (
                <Button asChild variant="soft" size="sm">
                  <Link href="/settings">Edit profile</Link>
                </Button>
              ) : (
                <>
                  <FollowButton
                    userId={profile.id}
                    initialFollowing={profile.isFollowing}
                    initialOrbit={profile.isOrbit}
                    allowOrbit
                  />
                  <MessageButton userId={profile.id} />
                </>
              )}
              <ProfileMenu
                handle={profile.handle}
                userId={profile.id}
                isOwn={isOwn}
              />
            </div>
          </div>

          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[2.1rem] leading-none text-ink">
                {profile.name}
              </h1>
              {profile.verified ? (
                <BadgeCheck
                  className="size-5 text-cobalt"
                  strokeWidth={2.3}
                  aria-label="Verified"
                />
              ) : null}
              {profile.role !== "member" ? (
                <Badge tone="cobalt">{profile.role}</Badge>
              ) : null}
              {profile.isFollowedBy && !isOwn ? (
                <Badge tone="sage">follows you</Badge>
              ) : null}
              {profile.isOrbit && !isOwn ? (
                <Badge tone="vermilion">
                  <Orbit className="size-2.5" /> orbit
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 font-code text-[0.6rem] uppercase tracking-[0.08em] text-faint">
              @{profile.handle}
              {profile.pronouns ? (
                <>
                  <span className="mx-1.5" aria-hidden>
                    ·
                  </span>
                  {profile.pronouns}
                </>
              ) : null}
            </p>
          </div>

          {profile.bio ? (
            <p className="mt-3 max-w-xl whitespace-pre-line text-pretty text-[0.93rem] leading-relaxed text-ink">
              {profile.bio}
            </p>
          ) : null}

          {nowActive && profile.now ? (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-vermilion/20 bg-vermilion-soft/40 px-3 py-1.5">
              <span className="size-1.5 rounded-full bg-vermilion" />
              <span className="text-xs text-ink">
                {profile.now.emoji} {profile.now.text}
              </span>
              <span className="font-code text-[0.5rem] uppercase tracking-[0.08em] text-faint">
                now
              </span>
            </div>
          ) : null}

          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            {profile.location ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-faint" /> {profile.location}
              </span>
            ) : null}
            {website ? (
              <a
                href={website}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 text-cobalt hover:underline"
              >
                <Globe2 className="size-3.5" />
                {new URL(website).hostname.replace(/^www\./, "")}
              </a>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5 text-faint" /> Joined{" "}
              {formatDate(profile.joinedAt)}
            </span>
            {profile.mutualFollowers > 0 && !isOwn ? (
              <span className="inline-flex items-center gap-1.5 text-sage">
                <Users className="size-3.5" />
                {pluralize(profile.mutualFollowers, "mutual follower")}
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-line pt-3.5">
            <Link
              href={tabHref("posts")}
              className="group inline-flex items-baseline gap-1.5"
            >
              <span className="font-display text-xl leading-none text-ink">
                {posts.length}
              </span>
              <span className="text-xs text-muted group-hover:text-ink">posts</span>
            </Link>
            <Link
              href={tabHref("followers")}
              className="group inline-flex items-baseline gap-1.5"
            >
              <span className="font-display text-xl leading-none text-ink">
                {formatCount(profile.followerCount)}
              </span>
              <span className="text-xs text-muted group-hover:text-ink">followers</span>
            </Link>
            <Link
              href={tabHref("following")}
              className="group inline-flex items-baseline gap-1.5"
            >
              <span className="font-display text-xl leading-none text-ink">
                {formatCount(profile.followingCount)}
              </span>
              <span className="text-xs text-muted group-hover:text-ink">following</span>
            </Link>
            {profile.interests.length > 0 ? (
              <div className="ml-auto hidden flex-wrap items-center gap-1.5 sm:flex">
                {profile.interests.slice(0, 3).map((interest) => (
                  <Link
                    key={interest}
                    href={`/explore?q=${encodeURIComponent(interest)}`}
                    className="rounded-full bg-surface px-2.5 py-1 font-code text-[0.52rem] uppercase tracking-[0.06em] text-muted transition-colors hover:text-vermilion"
                  >
                    {interest}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="sticky top-14 z-20 -mx-1 bg-paper/90 px-1 pt-1 backdrop-blur-md lg:top-0">
        <TabLinks
          items={[
            { label: "Posts", href: tabHref("posts"), count: posts.length },
            { label: "Media", href: tabHref("media"), count: media.length },
            { label: "About", href: tabHref("about") },
            {
              label: "Followers",
              href: tabHref("followers"),
              count: followers.length,
            },
            {
              label: "Following",
              href: tabHref("following"),
              count: following.length,
            },
          ]}
          active={tabHref(tab)}
          ariaLabel={`${profile.name}'s profile sections`}
        />
      </div>

      {!canViewContent && tab !== "about" && tab !== "followers" && tab !== "following" ? (
        <EmptyState
          icon={<Lock className="size-5" />}
          title="This profile keeps its posts close"
          description={`Follow @${profile.handle} to see what they share.`}
        />
      ) : null}

      {canViewContent && tab === "posts" ? (
        posts.length > 0 ? (
          <div className="divide-y divide-line/60">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} viewerId={viewer.id} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Sparkles className="size-5" />}
            title={isOwn ? "Your first post is waiting" : "No posts yet"}
            description={
              isOwn
                ? "Share a thought, a photograph, or a question."
                : `${profile.name.split(" ")[0]} hasn't shared anything public yet.`
            }
            action={
              isOwn ? (
                <Button asChild>
                  <Link href="/compose">Write something</Link>
                </Button>
              ) : (
                <MessageButton userId={profile.id} size="md" />
              )
            }
          />
        )
      ) : null}

      {canViewContent && tab === "media" ? (
        media.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {media.map(({ post, media: item }) => (
              <Link
                key={item.id}
                href={`/post/${post.id}`}
                className="group relative aspect-square overflow-hidden rounded-xl bg-surface"
              >
                <Image
                  src={item.type === "video" ? (item.poster ?? item.url) : item.url}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 240px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {item.type === "video" ? (
                  <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-ink/70 text-paper">
                    <Play className="size-3 fill-current" />
                  </span>
                ) : null}
                <span className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Play className="size-5" />}
            title="No media to show"
            description={
              isOwn
                ? "Photographs, films, and little moving things will collect here."
                : "Images and films will appear on this shelf."
            }
          />
        )
      ) : null}

      {tab === "about" ? (
        <div className="grid gap-6 sm:grid-cols-2">
          <section className="border-t border-line/60 pt-5 sm:col-span-2">
            <p className="max-w-2xl whitespace-pre-line text-pretty text-[1.02rem] leading-relaxed text-ink">
              {profile.bio ||
                `${profile.name} hasn't written a bio yet.`}
            </p>
            {isOwn ? (
              <Button asChild variant="soft" size="sm" className="mt-4">
                <Link href="/settings">Update your bio</Link>
              </Button>
            ) : null}
          </section>

          <section className="border-t border-line/60 pt-5">
            <h2 className="font-display text-xl text-ink">Details</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-faint">Location</dt>
                <dd className="text-right text-ink">{profile.location || "Not shared"}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-faint">Pronouns</dt>
                <dd className="text-right text-ink">{profile.pronouns || "Not shared"}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-faint">Website</dt>
                <dd className="max-w-[60%] truncate text-right text-ink">
                  {website ? (
                    <a
                      href={website}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-cobalt hover:underline"
                    >
                      {new URL(website).hostname.replace(/^www\./, "")}
                    </a>
                  ) : (
                    "Not shared"
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-faint">Joined</dt>
                <dd className="text-right text-ink">{formatDate(profile.joinedAt)}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-faint">On Aster</dt>
                <dd className="text-right">
                  <Badge tone={profile.role === "member" ? "neutral" : "cobalt"}>
                    {profile.role === "admin" ? "steward" : profile.role}
                  </Badge>
                </dd>
              </div>
            </dl>
          </section>

          <section className="border-t border-line/60 pt-5">
            <h2 className="font-display text-xl text-ink">Interests</h2>
            {profile.interests.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.interests.map((interest) => (
                  <Link
                    key={interest}
                    href={`/explore?q=${encodeURIComponent(interest)}`}
                    className="rounded-full bg-surface px-3 py-1.5 text-xs text-muted transition-colors hover:text-vermilion"
                  >
                    {interest}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted">
                No interests shared yet.
              </p>
            )}

            {profile.mutualInterests.length > 0 && !isOwn ? (
              <div className="mt-4 rounded-xl bg-sage-soft/40 px-3 py-2.5">
                <p className="font-code text-[0.52rem] uppercase tracking-[0.08em] text-sage">
                  Shared ground
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink">
                  You both care about {profile.mutualInterests.join(", ")}.
                </p>
              </div>
            ) : null}

            {profile.isOrbit && !isOwn ? (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                <Orbit className="size-3.5 text-vermilion" />
                In your orbit — close-friends posts can reach you.
              </p>
            ) : null}
          </section>
        </div>
      ) : null}

      {tab === "followers" || tab === "following" ? (
        <PeopleList
          title={tab === "followers" ? "Followers" : "Following"}
          people={tab === "followers" ? followers : following}
          viewerId={viewer.id}
          emptyTitle={
            tab === "followers" ? "No followers yet" : "Not following anyone yet"
          }
          emptyDescription={
            tab === "followers"
              ? "Follows arrive slowly."
              : `${profile.name.split(" ")[0]} hasn't followed anyone yet.`
          }
        />
      ) : null}
    </div>
  );
}

function PeopleList({
  title,
  people,
  viewerId,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  people: Awaited<ReturnType<typeof getFollowers>>;
  viewerId: string;
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <section>
      <div className="mb-2.5 flex items-end justify-between gap-3">
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        <span className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-faint">
          {people.length} shown
        </span>
      </div>
      {people.length > 0 ? (
        <div className="divide-y divide-line/60">
          {people.map((person) => (
            <div key={person.id} className="flex items-start gap-3 py-4">
              <Link href={`/u/${person.handle}`} className="shrink-0">
                <Avatar
                  src={person.avatar}
                  name={person.name}
                  size={44}
                  orbit={person.isOrbit}
                />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/u/${person.handle}`}
                    className="text-sm font-medium text-ink hover:text-vermilion"
                  >
                    {person.name}
                  </Link>
                  {person.verified ? (
                    <BadgeCheck className="size-3.5 text-cobalt" aria-label="Verified" />
                  ) : null}
                  {person.isFollowedBy ? (
                    <span className="font-code text-[0.5rem] uppercase tracking-[0.08em] text-sage">
                      follows you
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 font-code text-[0.55rem] text-faint">
                  @{person.handle}
                </p>
                {person.bio ? (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    {person.bio}
                  </p>
                ) : null}
              </div>
              {person.id !== viewerId ? (
                <FollowButton
                  userId={person.id}
                  initialFollowing={person.isFollowing}
                  initialOrbit={person.isOrbit}
                  size="sm"
                  variant="soft"
                />
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Users className="size-5" />}
          title={emptyTitle}
          description={emptyDescription}
        />
      )}
    </section>
  );
}
