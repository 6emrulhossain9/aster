import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bookmark,
  FolderOpen,
  FolderPlus,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BookmarkCard } from "@/components/bookmarks/bookmark-card";
import { CreateCollectionDialog } from "@/components/bookmarks/create-collection-dialog";
import { getBookmarkData } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";
import { cn, formatRelativeTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Bookmarks" };

export default async function BookmarksPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const data = await getBookmarkData(user.id);
  const selected =
    data.collections.find((collection) => collection.id === params.collection) ??
    null;

  const entryMap = new Map(
    data.bookmarkEntries.map((entry) => [entry.postId, entry]),
  );
  const collectionName = new Map(
    data.collections.map((collection) => [collection.id, collection.name]),
  );

  const allSaved = [...data.allSavedPosts].sort((a, b) => {
    const aDate = entryMap.get(a.id)?.createdAt ?? "";
    const bDate = entryMap.get(b.id)?.createdAt ?? "";
    return bDate.localeCompare(aDate);
  });

  const unsorted = data.bookmarkEntries.filter((entry) => !entry.collectionId);
  const posts = selected
    ? [...selected.posts].sort((a, b) => {
        const aDate = entryMap.get(a.id)?.createdAt ?? "";
        const bDate = entryMap.get(b.id)?.createdAt ?? "";
        return bDate.localeCompare(aDate);
      })
    : allSaved;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Things worth keeping</p>
          <h1 className="mt-1.5 font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
            Bookmarks
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            A shelf for the posts you want to return to. Sort them into collections
            or leave them loose.
          </p>
        </div>
        <CreateCollectionDialog
          trigger={
            <Button>
              <FolderPlus className="size-4" /> New collection
            </Button>
          }
        />
      </header>

      {data.collections.length > 0 ? (
        <section>
          <div className="mb-2.5 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Shelves</p>
              <h2 className="mt-1 font-display text-2xl text-ink">Your collections</h2>
            </div>
            <span className="font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint">
              {data.collections.length} shelves
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.collections.map((collection) => {
              const active = selected?.id === collection.id;
              return (
                <Link
                  key={collection.id}
                  href={`/bookmarks?collection=${collection.id}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex min-h-28 overflow-hidden rounded-2xl border border-line bg-card transition-all hover:-translate-y-0.5 hover:shadow-card",
                    active && "border-vermilion/50 ring-2 ring-vermilion/15",
                  )}
                >
                  <Image
                    src={collection.cover}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 360px"
                    className="object-cover opacity-25 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-card/30" />
                  <span className="relative flex w-full flex-col justify-between p-3.5">
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-display text-xl leading-tight text-ink">
                        {collection.name}
                      </span>
                      <FolderOpen
                        className={cn(
                          "size-4 shrink-0 text-faint transition-colors group-hover:text-vermilion",
                          active && "text-vermilion",
                        )}
                      />
                    </span>
                    <span>
                      <span className="line-clamp-1 block text-[0.72rem] leading-relaxed text-muted">
                        {collection.description || "A quiet shelf of saved posts."}
                      </span>
                      <span className="mt-1.5 flex items-center gap-2 font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
                        {collection.count} {collection.count === 1 ? "post" : "posts"}
                        {active ? (
                          <span className="inline-flex items-center gap-1 text-vermilion">
                            <span className="size-1 rounded-full bg-vermilion" /> viewing
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">
              {selected ? "Selected shelf" : "Everything you kept"}
            </p>
            <h2 className="mt-1 font-display text-2xl text-ink">
              {selected ? selected.name : "All saved"}
            </h2>
            {selected?.description ? (
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
                {selected.description}
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-code text-[0.55rem] uppercase tracking-[0.08em] text-faint">
              {posts.length} {posts.length === 1 ? "post" : "posts"}
            </span>
            {selected ? (
              <Link
                href="/bookmarks"
                className="font-code text-[0.55rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
              >
                All saved
              </Link>
            ) : null}
          </div>
        </div>

        {posts.length > 0 ? (
          <div className="space-y-3.5">
            {posts.map((post) => {
              const entry = entryMap.get(post.id);
              return (
                <BookmarkCard
                  key={post.id}
                  post={post}
                  savedAt={entry?.createdAt}
                  collectionId={entry?.collectionId}
                  collectionName={
                    entry?.collectionId
                      ? collectionName.get(entry.collectionId)
                      : undefined
                  }
                  collections={data.collectionsForPicker}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Bookmark className="size-5" />}
            title={
              selected
                ? "This shelf is empty"
                : data.allSavedPosts.length === 0
                  ? "Nothing saved yet"
                  : "Nothing in this view"
            }
            description={
              selected
                ? "Move a saved post here from any bookmark's menu, or keep browsing."
                : "Tap the bookmark on any post to keep it. Collections can wait until you have something worth sorting."
            }
            action={
              <Button asChild variant="soft">
                <Link href="/explore">
                  <Sparkles className="size-4" /> Find something to keep
                </Link>
              </Button>
            }
          />
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3.5">
        <p className="text-xs leading-relaxed text-muted">
          Saved posts are private to you. Removing a post from a collection keeps it
          in your saved posts.
        </p>
        {unsorted.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
            {unsorted.length} unsorted <ArrowRight className="size-3" />
          </span>
        ) : null}
      </div>

      <p className="px-1 text-center font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
        Last saved {allSaved[0] ? formatRelativeTime(entryMap.get(allSaved[0].id)?.createdAt ?? allSaved[0].createdAt) : "never"}
      </p>
    </div>
  );
}
