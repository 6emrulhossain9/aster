import Link from "next/link";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import Image from "next/image";
import { Avatar } from "@/components/ui/avatar";
import { BookmarkCardMenu } from "@/components/bookmarks/bookmark-card-menu";
import type { PostView } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

export function BookmarkCard({
  post,
  savedAt,
  collectionId,
  collectionName,
  collections,
}: {
  post: PostView;
  savedAt?: string;
  collectionId?: string;
  collectionName?: string;
  collections: { id: string; name: string }[];
}) {
  const image =
    post.media.find((media) => media.type === "image") ??
    post.media.find((media) => media.type === "video");

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
      <div className="flex gap-3 p-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <Avatar src={post.author.avatar} name={post.author.name} size={32} />
            <div className="min-w-0">
              <Link
                href={`/u/${post.author.handle}`}
                className="block truncate text-sm font-medium text-ink hover:text-vermilion"
              >
                {post.author.name}
              </Link>
              <p className="font-code text-[0.54rem] uppercase tracking-[0.06em] text-faint">
                @{post.author.handle} · {formatRelativeTime(post.createdAt)}
              </p>
            </div>
          </div>

          <Link
            href={`/post/${post.id}`}
            className="mt-3 block whitespace-pre-line text-pretty text-[0.92rem] leading-relaxed text-ink transition-colors hover:text-vermilion"
          >
            <span className="line-clamp-4">
              {post.body || (post.poll ? post.poll.question : "View this post")}
            </span>
          </Link>

          {post.community ? (
            <Link
              href={`/communities/${post.community.slug}`}
              className="mt-2 inline-flex items-center gap-1 font-code text-[0.54rem] uppercase tracking-[0.08em] text-muted hover:text-vermilion"
            >
              {post.community.name}
            </Link>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line/70 pt-2.5">
            {collectionName ? (
              <span className="inline-flex items-center gap-1 font-code text-[0.53rem] uppercase tracking-[0.08em] text-sage">
                <FolderOpen className="size-3" /> {collectionName}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-code text-[0.53rem] uppercase tracking-[0.08em] text-faint">
                <FolderOpen className="size-3" /> unsorted
              </span>
            )}
            {savedAt ? (
              <span className="font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
                saved {formatRelativeTime(savedAt)}
              </span>
            ) : null}
            <div className="ml-auto flex items-center gap-1">
              <Link
                href={`/post/${post.id}`}
                className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[0.68rem] font-medium text-cobalt transition-colors hover:bg-cobalt-soft/50"
              >
                Open <ArrowUpRight className="size-3" />
              </Link>
              <BookmarkCardMenu
                postId={post.id}
                currentCollectionId={collectionId}
                collections={collections}
              />
            </div>
          </div>
        </div>

        {image ? (
          <Link
            href={`/post/${post.id}`}
            className="relative hidden h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-surface sm:block"
          >
            <Image
              src={image.type === "video" ? (image.poster ?? image.url) : image.url}
              alt={image.alt}
              fill
              sizes="112px"
              className="object-cover transition-transform duration-300 hover:scale-[1.03]"
            />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
