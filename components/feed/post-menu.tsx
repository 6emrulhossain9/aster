"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Flag, Link2, MoreHorizontal, Trash2 } from "lucide-react";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { ReportDialog } from "@/components/feed/report-dialog";
import { useToast } from "@/components/ui/toast";
import { deletePostAction } from "@/lib/actions/social";

export function PostMenu({
  postId,
  authorHandle,
  isOwn,
  redirectAfterDelete = false,
}: {
  postId: string;
  authorHandle: string;
  isOwn: boolean;
  redirectAfterDelete?: boolean;
}) {
  const [reportOpen, setReportOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
      toast({ title: "Link copied", tone: "success" });
    } catch {
      toast({ title: "Could not copy the link", tone: "error" });
    }
  };

  const remove = () => {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    startTransition(async () => {
      const result = await deletePostAction(postId);
      if (!result.ok) {
        toast({ title: "Could not delete post", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "Post deleted", tone: "success" });
      if (redirectAfterDelete) {
        router.push(`/u/${authorHandle}`);
      } else {
        router.refresh();
      }
    });
  };

  return (
    <>
      <Dropdown>
        <DropdownTrigger asChild>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface hover:text-ink"
            aria-label="Post options"
            disabled={pending}
          >
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownTrigger>
        <DropdownContent>
          <DropdownItem onSelect={copy}>
            <Link2 className="size-3.5" /> Copy link
          </DropdownItem>
          <DropdownItem onSelect={() => setReportOpen(true)}>
            <Flag className="size-3.5" /> Report post
          </DropdownItem>
          {isOwn ? (
            <>
              <DropdownSeparator />
              <DropdownItem destructive onSelect={remove}>
                <Trash2 className="size-3.5" />
                {pending ? "Deleting…" : "Delete post"}
              </DropdownItem>
            </>
          ) : null}
        </DropdownContent>
      </Dropdown>
      <ReportDialog
        targetType="post"
        targetId={postId}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </>
  );
}
