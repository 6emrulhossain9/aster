"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  BookmarkMinus,
  Check,
  FolderInput,
  FolderOpen,
  Loader2,
  MoreHorizontal,
} from "lucide-react";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { useToast } from "@/components/ui/toast";
import {
  moveBookmarkAction,
  toggleBookmarkAction,
} from "@/lib/actions/social";

export function BookmarkCardMenu({
  postId,
  currentCollectionId,
  collections,
}: {
  postId: string;
  currentCollectionId?: string;
  collections: { id: string; name: string }[];
}) {
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const move = (collectionId?: string, name?: string) => {
    startTransition(async () => {
      const result = await moveBookmarkAction(postId, collectionId);
      if (!result.ok) {
        toast({
          title: "Could not move the post",
          description: result.error,
          tone: "error",
        });
        return;
      }
      toast({
        title: name ? `Moved to ${name}` : "Moved to unsorted",
        tone: "success",
      });
      router.refresh();
    });
  };

  const remove = () => {
    startTransition(async () => {
      const result = await toggleBookmarkAction(postId);
      if (!result.ok) {
        toast({
          title: "Could not remove the bookmark",
          description: result.error,
          tone: "error",
        });
        return;
      }
      toast({ title: "Removed from saved posts", tone: "info" });
      router.refresh();
    });
  };

  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button
          type="button"
          disabled={pending}
          className="flex size-8 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface hover:text-ink disabled:opacity-50"
          aria-label="Bookmark options"
        >
          {pending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <MoreHorizontal className="size-4" />
          )}
        </button>
      </DropdownTrigger>
      <DropdownContent>
        <DropdownLabel>File this post</DropdownLabel>
        <DropdownItem onSelect={() => move(undefined, undefined)}>
          <FolderOpen className="size-3.5" />
          Unsorted
          {!currentCollectionId ? (
            <Check className="ml-auto size-3.5 text-vermilion" />
          ) : null}
        </DropdownItem>
        {collections.map((collection) => (
          <DropdownItem
            key={collection.id}
            onSelect={() => move(collection.id, collection.name)}
          >
            <FolderInput className="size-3.5" />
            <span className="truncate">{collection.name}</span>
            {currentCollectionId === collection.id ? (
              <Check className="ml-auto size-3.5 text-vermilion" />
            ) : null}
          </DropdownItem>
        ))}
        <DropdownSeparator />
        <DropdownItem destructive onSelect={remove}>
          <BookmarkMinus className="size-3.5" /> Remove from saved
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
