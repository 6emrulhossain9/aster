"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { createCommunityAction } from "@/lib/actions/social";

const CATEGORIES = [
  "Design & technology",
  "Photography",
  "Food & hosting",
  "Travel & outdoors",
  "Music",
  "Community & civic life",
  "Craft",
  "Books & writing",
  "Film & television",
  "Health & movement",
];

export function StartCommunityDialog({ trigger }: { trigger: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [tagline, setTagline] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState(CATEGORIES[0]);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await createCommunityAction({ name, tagline, description, category });
      if (!result.ok) {
        toast({ title: "Room not created", description: result.error, tone: "error" });
        return;
      }
      toast({
        title: "Your room is open",
        description: "You are its first moderator. Invite someone in.",
        tone: "success",
      });
      setOpen(false);
      router.push(`/communities/${result.slug}`);
      router.refresh();
    });
  };

  return (
    <Modal
      title="Start a room"
      description="A room is a community with a feed and a forum. Start small; the best ones usually do."
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Room name" htmlFor="community-name">
          <Input
            id="community-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="The Sunday Table"
            required
            minLength={3}
            maxLength={48}
          />
        </Field>
        <Field label="Tagline" htmlFor="community-tagline" hint={`${tagline.length}/80`}>
          <Input
            id="community-tagline"
            value={tagline}
            onChange={(event) => setTagline(event.target.value)}
            placeholder="Cook something. Invite someone."
            required
            minLength={6}
            maxLength={80}
          />
        </Field>
        <Field label="Category" htmlFor="community-category">
          <select
            id="community-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink focus:border-vermilion focus:outline-none"
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Who is this room for?"
          htmlFor="community-description"
          hint={`${description.length}/600`}
        >
          <Textarea
            id="community-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={5}
            placeholder="Describe the people, the conversation, and what belongs here."
            required
            minLength={20}
            maxLength={600}
          />
        </Field>
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            {pending ? "Opening the door…" : "Open the room"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
