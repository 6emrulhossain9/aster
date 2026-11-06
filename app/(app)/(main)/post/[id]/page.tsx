import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PostCard } from "@/components/feed/post-card";
import { CommentThread } from "@/components/feed/comment-thread";
import { getPost } from "@/lib/demo/queries";
import { requireOnboardedUser } from "@/lib/session";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const user = await requireOnboardedUser();
  const post = await getPost(user.id, id);
  if (!post) return { title: "Post not found" };
  return {
    title: `${post.author.name}'s post`,
    description: post.body.slice(0, 160) || "A post on Aster.",
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireOnboardedUser();
  const { id } = await params;
  const post = await getPost(user.id, id);
  if (!post) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/home"
          className="inline-flex items-center gap-2 font-code text-[0.6rem] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" /> Back
        </Link>
        <p className="font-code text-[0.58rem] uppercase tracking-[0.1em] text-faint">
          Post · @{post.author.handle}
        </p>
      </div>

      <PostCard post={post} viewerId={user.id} detail />

      <CommentThread
        comments={post.comments}
        totalCount={post.commentCount}
        targetType="post"
        targetId={post.id}
        viewer={{ name: user.name, avatar: user.avatar }}
      />

      <div className="flex items-center justify-between rounded-2xl border border-line bg-surface/50 px-4 py-3">
        <p className="text-xs text-muted">
          Posted by{" "}
          <Link href={`/u/${post.author.handle}`} className="font-medium text-ink hover:text-vermilion">
            {post.author.name}
          </Link>
          . Be thoughtful; it&apos;s a person on the other side.
        </p>
        <Link
          href={`/u/${post.author.handle}`}
          className="shrink-0 font-code text-[0.58rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
        >
          Visit profile
        </Link>
      </div>
    </div>
  );
}
