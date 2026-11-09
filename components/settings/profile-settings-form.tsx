"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Check, ImagePlus, Loader2, Save } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import {
  updateProfileAction,
  updateProfileImagesAction,
} from "@/lib/actions/social";
import { INTEREST_OPTIONS } from "@/lib/brand";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";
import { uploadFile } from "@/lib/upload-client";

export function ProfileSettingsForm({ user }: { user: User }) {
  const [name, setName] = React.useState(user.name);
  const [handle, setHandle] = React.useState(user.handle);
  const [pronouns, setPronouns] = React.useState(user.pronouns ?? "");
  const [bio, setBio] = React.useState(user.bio);
  const [location, setLocation] = React.useState(user.location);
  const [website, setWebsite] = React.useState(user.website ?? "");
  const [interests, setInterests] = React.useState<string[]>(user.interests);
  const [avatar, setAvatar] = React.useState(user.avatar);
  const [cover, setCover] = React.useState(user.cover);
  const [uploading, setUploading] = React.useState<"avatar" | "cover" | null>(null);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const options = [...new Set([...INTEREST_OPTIONS, ...user.interests])];

  const toggleInterest = (interest: string) => {
    setInterests((current) => {
      if (current.includes(interest)) {
        return current.filter((item) => item !== interest);
      }
      if (current.length >= 10) {
        toast({ title: "Ten interests is plenty", tone: "info" });
        return current;
      }
      return [...current, interest];
    });
  };

  const uploadImage = async (
    event: React.ChangeEvent<HTMLInputElement>,
    kind: "avatar" | "cover",
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Choose an image file", tone: "error" });
      return;
    }
    setUploading(kind);
    const uploaded = await uploadFile(file);
    if (!uploaded.ok) {
      setUploading(null);
      toast({
        title: "Image not uploaded",
        description: uploaded.error,
        tone: "error",
      });
      return;
    }
    const result = await updateProfileImagesAction(
      kind === "avatar" ? { avatar: uploaded.url } : { cover: uploaded.url },
    );
    setUploading(null);
    if (!result.ok) {
      toast({
        title: "Could not save the image",
        description: result.error,
        tone: "error",
      });
      return;
    }
    if (kind === "avatar") setAvatar(uploaded.url);
    else setCover(uploaded.url);
    toast({
      title: kind === "avatar" ? "Portrait updated" : "Cover updated",
      tone: "success",
    });
    router.refresh();
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateProfileAction({
        name,
        handle,
        bio,
        location,
        website,
        pronouns,
        interests,
      });
      if (!result.ok) {
        toast({
          title: "Profile not saved",
          description: result.error,
          tone: "error",
        });
        return;
      }
      setHandle(result.handle);
      toast({
        title: "Profile saved",
        description: "Your changes are live on your profile.",
        tone: "success",
      });
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <section className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
        <div className="relative h-36 bg-surface">
          <Image
            src={cover}
            alt=""
            fill
            sizes="720px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/60 to-transparent" />
          <label className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card/90 px-3 py-1.5 text-xs font-medium text-ink shadow-sm backdrop-blur transition-colors hover:border-ink/20">
            {uploading === "cover" ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <ImagePlus className="size-3.5" />
            )}
            Change cover
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={(event) => void uploadImage(event, "cover")}
              disabled={uploading !== null}
            />
          </label>
        </div>
        <div className="px-4 pb-5 sm:px-5">
          <div className="-mt-9 flex items-end justify-between gap-3">
            <Avatar
              src={avatar}
              name={name}
              size={78}
              ring
              className="shadow-card"
            />
            <label className="mb-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink/20">
              {uploading === "avatar" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Camera className="size-3.5" />
              )}
              Change portrait
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                onChange={(event) => void uploadImage(event, "avatar")}
                disabled={uploading !== null}
              />
            </label>
          </div>
          <p className="mt-3 font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
            JPG, PNG, WebP, or AVIF · up to 8 MB. Stored securely in your media library.
          </p>
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
        <div>
          <p className="eyebrow">Public details</p>
          <h2 className="mt-1 font-display text-2xl text-ink">How people find you</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="settings-name" hint={`${name.length}/60`}>
            <Input
              id="settings-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              required
            />
          </Field>
          <Field
            label="Handle"
            htmlFor="settings-handle"
            hint="letters, numbers, dots, underscores"
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-faint">
                @
              </span>
              <Input
                id="settings-handle"
                value={handle}
                onChange={(event) => setHandle(event.target.value)}
                maxLength={24}
                pattern="[a-zA-Z0-9_.]+"
                className="pl-8"
                required
              />
            </div>
          </Field>
        </div>

        <Field label="Pronouns" htmlFor="settings-pronouns" hint="optional">
          <Input
            id="settings-pronouns"
            value={pronouns}
            onChange={(event) => setPronouns(event.target.value)}
            maxLength={24}
            placeholder="she/her, they/them, he/him…"
          />
        </Field>

        <Field label="Bio" htmlFor="settings-bio" hint={`${bio.length}/240`}>
          <Textarea
            id="settings-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            rows={4}
            maxLength={240}
            placeholder="A sentence or two about the things you return to."
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Location" htmlFor="settings-location" hint="optional">
            <Input
              id="settings-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              maxLength={80}
              placeholder="City, country"
            />
          </Field>
          <Field label="Website" htmlFor="settings-website" hint="https://…">
            <Input
              id="settings-website"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              maxLength={120}
              placeholder="https://your-work.example"
              inputMode="url"
            />
          </Field>
        </div>
      </section>

      <section className="space-y-3 rounded-3xl border border-line bg-card p-4 shadow-card sm:p-5">
        <div>
          <p className="eyebrow">Interests</p>
          <h2 className="mt-1 font-display text-2xl text-ink">What you return to</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Up to ten. These help Aster suggest people, rooms, and posts with shared
            ground.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {options.map((interest) => {
            const active = interests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                onClick={() => toggleInterest(interest)}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                  active
                    ? "border-vermilion/30 bg-vermilion-soft text-vermilion-deep"
                    : "border-line bg-surface/60 text-muted hover:border-line-strong hover:text-ink",
                )}
              >
                {active ? <Check className="size-3" /> : null}
                {interest}
              </button>
            );
          })}
        </div>
        <p className="font-code text-[0.52rem] uppercase tracking-[0.08em] text-faint">
          {interests.length}/10 chosen
        </p>
      </section>

      <div className="sticky bottom-20 z-10 flex justify-end lg:bottom-4">
        <Button type="submit" disabled={pending} size="md" className="shadow-float">
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          Save profile
        </Button>
      </div>
    </form>
  );
}
