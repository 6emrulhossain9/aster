"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Send,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import {
  createStoryAction,
  reactStoryAction,
  viewStoryAction,
} from "@/lib/actions/social";
import { uploadFile } from "@/lib/upload-client";
import type { StoryGroup } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";

const REACTIONS = ["❤️", "🌿", "☕", "✨", "😂"];

export function StoryRail({
  groups,
  viewer,
}: {
  groups: StoryGroup[];
  viewer: { name: string; handle: string; avatar: string };
}) {
  const [activeGroup, setActiveGroup] = React.useState<number | null>(null);
  const ownGroup = groups.find((group) => group.author.handle === viewer.handle);

  return (
    <>
      <section aria-label="Stories" className="relative">
        <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none sm:gap-4">
          <StoryComposerButton viewer={viewer} hasStory={Boolean(ownGroup)} />
          {groups.map((group, index) => (
            <button
              key={group.author.id}
              type="button"
              onClick={() => setActiveGroup(index)}
              className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  "rounded-full p-[2.5px]",
                  group.hasUnseen
                    ? "bg-[conic-gradient(from_20deg,#c84527,#9a6a1e,#2347a8,#c84527)]"
                    : "bg-line",
                )}
              >
                <span className="block rounded-full border-[2.5px] border-paper">
                  <Avatar
                    src={group.author.avatar}
                    name={group.author.name}
                    size={52}
                    className="transition-transform group-hover:scale-[1.03]"
                  />
                </span>
              </span>
              <span
                className={cn(
                  "w-full truncate text-center text-[0.65rem] leading-tight text-muted",
                  group.hasUnseen && "font-medium text-ink",
                )}
              >
                {group.author.handle === viewer.handle ? "You" : group.author.name.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {activeGroup !== null ? (
        <StoryViewer
          groups={groups}
          initialGroup={activeGroup}
          viewer={viewer}
          onClose={() => setActiveGroup(null)}
        />
      ) : null}
    </>
  );
}

function StoryComposerButton({
  viewer,
  hasStory,
}: {
  viewer: { name: string; avatar: string };
  hasStory: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [file, setFile] = React.useState<{ url: string; name: string } | null>(null);
  const [caption, setCaption] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();
  const fileRef = React.useRef<HTMLInputElement>(null);

  const onFile = async (chosen: File | undefined) => {
    if (!chosen) return;
    if (!chosen.type.startsWith("image/")) {
      toast({ title: "Stories use images", description: "Choose a JPG, PNG, or WebP.", tone: "error" });
      return;
    }
    setUploading(true);
    const result = await uploadFile(chosen);
    setUploading(false);
    if (!result.ok) {
      toast({ title: "Upload failed", description: result.error, tone: "error" });
      return;
    }
    setFile({ url: result.url, name: chosen.name });
  };

  const publish = () => {
    if (!file) {
      fileRef.current?.click();
      return;
    }
    startTransition(async () => {
      const result = await createStoryAction({
        media: {
          id: crypto.randomUUID(),
          type: "image",
          url: file.url,
          alt: caption.trim() || `Story shared by ${viewer.name}`,
        },
        caption,
      });
      if (!result.ok) {
        toast({ title: "Story not published", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "Story published", description: "It will disappear in 24 hours.", tone: "success" });
      setOpen(false);
      setFile(null);
      setCaption("");
      router.refresh();
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5"
      >
        <span className="relative rounded-full border border-line p-[2.5px]">
          <Avatar src={viewer.avatar} name={viewer.name} size={52} />
          <span className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full border-2 border-paper bg-vermilion text-white">
            <Plus className="size-3" />
          </span>
        </span>
        <span className="w-full truncate text-center text-[0.65rem] leading-tight text-muted">
          {hasStory ? "Add story" : "Your story"}
        </span>
      </button>

      <Modal
        title="Add to your story"
        description="A moment for the next 24 hours. Images only in this preview."
        open={open}
        onOpenChange={setOpen}
      >
        <div className="space-y-4">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            onChange={(event) => void onFile(event.target.files?.[0])}
          />
          {file ? (
            <div className="relative aspect-[4/5] max-h-72 overflow-hidden rounded-2xl border border-line bg-surface">
              <Image src={file.url} alt="Story preview" fill sizes="400px" className="object-cover" />
              <button
                type="button"
                onClick={() => setFile(null)}
                className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur"
                aria-label="Remove story image"
              >
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line-strong bg-surface/60 text-muted transition-colors hover:border-vermilion hover:text-ink"
            >
              {uploading ? (
                <Loader2 className="size-6 animate-spin" />
              ) : (
                <Plus className="size-6" />
              )}
              <span className="text-sm">{uploading ? "Uploading…" : "Choose a photo"}</span>
              <span className="text-xs text-faint">JPG, PNG, WebP or AVIF · up to 8 MB</span>
            </button>
          )}
          <input
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={140}
            placeholder="Add a small caption (optional)"
            aria-label="Story caption"
            className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-ink placeholder:text-faint focus:border-vermilion focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={publish} disabled={pending || uploading}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              {file ? "Share story" : "Choose a photo"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

function StoryViewer({
  groups,
  initialGroup,
  viewer,
  onClose,
}: {
  groups: StoryGroup[];
  initialGroup: number;
  viewer: { name: string; handle: string; avatar: string };
  onClose: () => void;
}) {
  const [groupIndex, setGroupIndex] = React.useState(initialGroup);
  const [storyIndex, setStoryIndex] = React.useState(0);
  const [reacted, setReacted] = React.useState<string | null>(null);
  const { toast } = useToast();
  const group = groups[groupIndex];
  const story = group?.stories[storyIndex];

  const next = React.useCallback(() => {
    if (!group) {
      onClose();
      return;
    }
    if (storyIndex < group.stories.length - 1) {
      setStoryIndex((index) => index + 1);
      setReacted(null);
      return;
    }
    if (groupIndex < groups.length - 1) {
      setGroupIndex((index) => index + 1);
      setStoryIndex(0);
      setReacted(null);
      return;
    }
    onClose();
  }, [group, storyIndex, groupIndex, groups.length, onClose]);

  const previous = React.useCallback(() => {
    if (storyIndex > 0) {
      setStoryIndex((index) => index - 1);
      setReacted(null);
      return;
    }
    if (groupIndex > 0) {
      const previousGroup = groups[groupIndex - 1];
      setGroupIndex((index) => index - 1);
      setStoryIndex(Math.max(0, previousGroup.stories.length - 1));
      setReacted(null);
    }
  }, [storyIndex, groupIndex, groups]);

  React.useEffect(() => {
    if (!story) return;
    void viewStoryAction(story.id);
  }, [story]);

  React.useEffect(() => {
    const timer = window.setTimeout(next, 6500);
    return () => window.clearTimeout(timer);
  }, [next, groupIndex, storyIndex]);

  const react = (emoji: string) => {
    if (!story) return;
    setReacted(emoji);
    void reactStoryAction(story.id, emoji).then((result) => {
      if (!result.ok) {
        toast({ title: "Reaction not sent", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "Reaction sent", description: `${emoji} went to ${story.author.name}.`, tone: "success" });
    });
  };

  if (!group || !story) return null;

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm" />
        <DialogPrimitive.Content
          className="fixed inset-x-2 bottom-2 top-2 z-[71] mx-auto flex max-w-[430px] flex-col overflow-hidden rounded-[1.8rem] bg-[#17130f] text-[#f8f1e4] shadow-float focus:outline-none sm:inset-y-6"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") next();
            if (event.key === "ArrowLeft") previous();
          }}
        >
          <DialogPrimitive.Title className="sr-only">
            Story from {story.author.name}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            A photo story. Use arrow keys to move between stories, Escape to close.
          </DialogPrimitive.Description>
          <div className="absolute inset-0">
            <Image
              src={story.media.url}
              alt={story.media.alt}
              fill
              priority
              sizes="430px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/75" />
          </div>

          <div className="relative z-10 flex gap-1 px-3 pt-3">
            {group.stories.map((item, index) => (
              <span key={item.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
                {index < storyIndex ? (
                  <span className="block h-full w-full bg-white" />
                ) : index === storyIndex ? (
                  <span
                    key={story.id}
                    className="story-progress block h-full bg-white"
                  />
                ) : null}
              </span>
            ))}
          </div>

          <div className="relative z-10 flex items-start gap-2.5 px-4 pt-3">
            <Avatar src={story.author.avatar} name={story.author.name} size={34} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {story.author.name}
                {story.author.handle === viewer.handle ? " · you" : ""}
              </p>
              <p className="font-code text-[0.55rem] uppercase tracking-[0.08em] text-white/60">
                {formatRelativeTime(story.createdAt)} · {story.viewCount} views
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-full bg-black/30 text-white/80 backdrop-blur transition-colors hover:bg-black/50"
              aria-label="Close stories"
            >
              <X className="size-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={previous}
            className="absolute left-1 top-1/2 z-20 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white/80 backdrop-blur transition-colors hover:bg-black/50 sm:flex"
            aria-label="Previous story"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-1 top-1/2 z-20 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white/80 backdrop-blur transition-colors hover:bg-black/50 sm:flex"
            aria-label="Next story"
          >
            <ChevronRight className="size-4" />
          </button>

          <div className="relative z-10 mt-auto flex flex-col gap-3 p-4">
            {story.caption ? (
              <p className="w-fit max-w-[85%] rounded-2xl bg-black/35 px-3.5 py-2 font-display text-[1.25rem] leading-tight backdrop-blur">
                {story.caption}
              </p>
            ) : null}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => react(emoji)}
                    aria-label={`React with ${emoji}`}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full bg-black/30 text-base backdrop-blur transition-transform hover:scale-105 hover:bg-black/50",
                      reacted === emoji && "bg-vermilion",
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <span className="font-code text-[0.52rem] uppercase tracking-[0.1em] text-white/50">
                24h
              </span>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
