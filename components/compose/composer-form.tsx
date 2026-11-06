"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Loader2,
  Lock,
  Plus,
  Send,
  Trash2,
  Users,
  Globe2,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { createPostAction } from "@/lib/actions/social";
import { uploadFile } from "@/lib/upload-client";
import { cn, formatCount } from "@/lib/utils";
import { tagsFromInput } from "@/lib/validate";
import type { Media } from "@/lib/types";

type CommunityOption = { id: string; name: string; slug: string };

export function ComposerForm({
  viewer,
  communities,
  initialCommunityId,
  initialVisibility = "public",
  initialPoll = false,
}: {
  viewer: { name: string; avatar: string };
  communities: CommunityOption[];
  initialCommunityId?: string;
  initialVisibility?: "public" | "followers" | "close" | "community";
  initialPoll?: boolean;
}) {
  const [body, setBody] = React.useState("");
  const [visibility, setVisibility] = React.useState(initialVisibility);
  const [communityId, setCommunityId] = React.useState(initialCommunityId ?? "");
  const [tags, setTags] = React.useState("");
  const [media, setMedia] = React.useState<Media[]>([]);
  const [poll, setPoll] = React.useState(initialPoll);
  const [pollQuestion, setPollQuestion] = React.useState("");
  const [pollOptions, setPollOptions] = React.useState(["", ""]);
  const [uploading, setUploading] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();
  const fileRef = React.useRef<HTMLInputElement>(null);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    if (media.length + files.length > 4) {
      toast({ title: "Four images per post", description: "Remove one before adding more.", tone: "error" });
      return;
    }
    setUploading(true);
    for (const file of Array.from(files).slice(0, 4 - media.length)) {
      if (!file.type.startsWith("image/")) {
        toast({ title: "That file is not an image", description: file.name, tone: "error" });
        continue;
      }
      const result = await uploadFile(file);
      if (!result.ok) {
        toast({ title: "Upload failed", description: result.error, tone: "error" });
        continue;
      }
      setMedia((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          type: "image",
          url: result.url,
          alt: `Image shared by ${viewer.name}`,
        },
      ]);
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const addOption = () => {
    if (pollOptions.length >= 4) return;
    setPollOptions((current) => [...current, ""]);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (pending || uploading) return;
    const cleanOptions = pollOptions.map((option) => option.trim()).filter(Boolean);
    if (!body.trim() && media.length === 0 && !poll) {
      toast({ title: "Nothing to publish yet", description: "Add a thought, a photo, or a poll.", tone: "error" });
      return;
    }
    if (poll && (!pollQuestion.trim() || cleanOptions.length < 2)) {
      toast({ title: "Finish the poll", description: "Add a question and at least two options.", tone: "error" });
      return;
    }
    if (visibility === "community" && !communityId) {
      toast({ title: "Choose a room", description: "Community posts need a community.", tone: "error" });
      return;
    }

    startTransition(async () => {
      const result = await createPostAction({
        body,
        media,
        visibility,
        communityId: visibility === "community" ? communityId : undefined,
        tags: tagsFromInput(tags),
        pollQuestion: poll ? pollQuestion : undefined,
        pollOptions: poll ? cleanOptions : undefined,
      });
      if (!result.ok) {
        toast({ title: "Post not published", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "Published", description: "Your corner of Aster just got a little fuller.", tone: "success" });
      router.push(`/post/${result.postId}`);
      router.refresh();
    });
  };

  const audience = [
    { value: "public" as const, label: "Everyone", icon: Globe2, hint: "Anyone on Aster" },
    { value: "followers" as const, label: "Followers", icon: Users, hint: "People who follow you" },
    { value: "close" as const, label: "Orbit", icon: Lock, hint: "Your close circle only" },
    ...(communities.length > 0
      ? [{ value: "community" as const, label: "A room", icon: Users, hint: "Members of one community" }]
      : []),
  ];

  return (
    <form onSubmit={submit} className="rounded-3xl border border-line bg-card p-4 shadow-card sm:p-6">
      <div className="flex items-center gap-3">
        <Avatar src={viewer.avatar} name={viewer.name} size={42} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink">{viewer.name}</p>
          <p className="font-code text-[0.58rem] uppercase tracking-[0.08em] text-faint">
            New post · {visibility === "close" ? "orbit only" : visibility === "community" ? "room post" : visibility}
          </p>
        </div>
        <span
          className={cn(
            "font-code text-[0.6rem] tabular-nums",
            body.length > 1900 ? "text-vermilion" : "text-faint",
          )}
        >
          {formatCount(body.length)}/2000
        </span>
      </div>

      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={7}
        maxLength={2000}
        autoFocus
        placeholder="What is worth sharing today?"
        aria-label="Post text"
        className="mt-5 w-full resize-none bg-transparent font-display text-[1.65rem] leading-[1.32] text-ink placeholder:text-faint/70 focus:outline-none"
      />

      {media.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {media.map((item) => (
            <div key={item.id} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-surface">
              <Image src={item.url} alt={item.alt} fill sizes="160px" className="object-cover" />
              <button
                type="button"
                onClick={() => setMedia((current) => current.filter((candidate) => candidate.id !== item.id))}
                className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-ink/75 text-white backdrop-blur transition-colors hover:bg-vermilion"
                aria-label="Remove image"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {poll ? (
        <div className="mt-4 rounded-2xl border border-line bg-surface/60 p-4">
          <div className="flex items-center justify-between">
            <p className="font-code text-[0.6rem] uppercase tracking-[0.1em] text-faint">Poll</p>
            <button
              type="button"
              onClick={() => setPoll(false)}
              className="font-code text-[0.58rem] uppercase tracking-[0.08em] text-vermilion hover:underline"
            >
              Remove
            </button>
          </div>
          <input
            value={pollQuestion}
            onChange={(event) => setPollQuestion(event.target.value)}
            maxLength={140}
            placeholder="Ask a question"
            aria-label="Poll question"
            className="mt-3 w-full border-b border-line bg-transparent py-2 text-sm text-ink placeholder:text-faint focus:border-vermilion focus:outline-none"
          />
          <div className="mt-2 space-y-1.5">
            {pollOptions.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  value={option}
                  onChange={(event) =>
                    setPollOptions((current) =>
                      current.map((value, i) => (i === index ? event.target.value : value)),
                    )
                  }
                  maxLength={80}
                  placeholder={`Option ${index + 1}`}
                  aria-label={`Poll option ${index + 1}`}
                  className="h-9 flex-1 rounded-lg border border-line bg-card px-3 text-sm text-ink placeholder:text-faint focus:border-vermilion focus:outline-none"
                />
                {pollOptions.length > 2 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPollOptions((current) => current.filter((_, i) => i !== index))
                    }
                    className="flex size-8 items-center justify-center rounded-full text-faint hover:bg-surface hover:text-vermilion"
                    aria-label={`Remove option ${index + 1}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
          {pollOptions.length < 4 ? (
            <button
              type="button"
              onClick={addOption}
              className="mt-2.5 inline-flex items-center gap-1 font-code text-[0.58rem] uppercase tracking-[0.08em] text-cobalt hover:underline"
            >
              <Plus className="size-3" /> Add option
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4">
        <label htmlFor="post-tags" className="font-code text-[0.58rem] uppercase tracking-[0.1em] text-faint">
          Topics
        </label>
        <input
          id="post-tags"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="design, slowweb, ceramics — up to five"
          className="mt-1.5 h-9 w-full rounded-lg border border-line bg-surface/60 px-3 font-code text-[0.72rem] text-ink placeholder:text-faint focus:border-vermilion focus:outline-none"
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            multiple
            className="sr-only"
            id="composer-images"
            onChange={(event) => void onFiles(event.target.files)}
          />
          <label
            htmlFor="composer-images"
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink",
              (media.length >= 4 || uploading) && "pointer-events-none opacity-50",
            )}
          >
            {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}
            Photo
          </label>
          <button
            type="button"
            onClick={() => setPoll((value) => !value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink",
              poll && "border-vermilion/40 bg-vermilion-soft text-vermilion-deep",
            )}
          >
            <Plus className="size-3.5" /> Poll
          </button>
          <select
            value={visibility}
            onChange={(event) => {
              const next = event.target.value as typeof visibility;
              setVisibility(next);
              if (next !== "community") setCommunityId("");
            }}
            aria-label="Who can see this post"
            className="h-8 rounded-full border border-line bg-transparent px-2 text-xs text-muted focus:border-vermilion focus:outline-none"
          >
            {audience.map((item) => (
              <option key={item.value} value={item.value}>
                {item.hint}
              </option>
            ))}
          </select>
          {visibility === "community" ? (
            <select
              value={communityId}
              onChange={(event) => setCommunityId(event.target.value)}
              aria-label="Choose a community"
              className="h-8 max-w-40 rounded-full border border-line bg-transparent px-2 text-xs text-muted focus:border-vermilion focus:outline-none"
            >
              <option value="">Choose a room</option>
              {communities.map((community) => (
                <option key={community.id} value={community.id}>
                  {community.name}
                </option>
              ))}
            </select>
          ) : null}
        </div>
        <Button type="submit" disabled={pending || uploading} className="min-w-32">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {pending ? "Publishing…" : "Publish"}
        </Button>
      </div>
      {visibility === "close" ? (
        <p className="mt-3 flex items-center gap-1.5 text-[0.7rem] text-muted">
          <Lock className="size-3 text-vermilion" />
          Only people in your Orbit will see this post.
        </p>
      ) : null}
    </form>
  );
}
