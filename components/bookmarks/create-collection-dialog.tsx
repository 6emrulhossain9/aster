"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FolderPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { createCollectionAction } from "@/lib/actions/social";

export function CreateCollectionDialog({
  trigger,
}: {
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await createCollectionAction({ name, description });
      if (!result.ok) {
        toast({
          title: "Could not create the collection",
          description: result.error,
          tone: "error",
        });
        return;
      }
      toast({
        title: "Collection created",
        description: "File saved posts into it whenever you're ready.",
        tone: "success",
      });
      setName("");
      setDescription("");
      setOpen(false);
      router.refresh();
    });
  };

  return (
    <Modal
      title="A new collection"
      description="Collections are little shelves for the things you want to find again."
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name" htmlFor="collection-name" hint={`${name.length}/40`}>
          <Input
            id="collection-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={40}
            placeholder="Winter reads, studio corners, places to walk…"
            required
          />
        </Field>
        <Field
          label="A short description"
          htmlFor="collection-description"
          hint={`${description.length}/120`}
        >
          <Textarea
            id="collection-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            maxLength={120}
            placeholder="What belongs on this shelf?"
          />
        </Field>
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending || name.trim().length < 2}>
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FolderPlus className="size-4" />
            )}
            Create collection
          </Button>
        </div>
      </form>
    </Modal>
  );
}
