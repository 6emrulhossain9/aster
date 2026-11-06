"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Film, Loader2, Upload, X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { createReelAction } from "@/lib/actions/social";
import { uploadFile } from "@/lib/upload-client";

async function capturePoster(file: File): Promise<string | null> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.src = objectUrl;
    video.muted = true;
    video.playsInline = true;
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => {
        video.currentTime = Math.min(0.15, (video.duration || 1) / 4);
      };
      video.onseeked = () => resolve();
      video.onerror = () => reject(new Error("Could not read that video."));
    });
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 1280;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82),
    );
    if (!blob) return null;
    const frame = new File([blob], "reel-cover.jpg", { type: "image/jpeg" });
    const uploaded = await uploadFile(frame);
    return uploaded.ok ? uploaded.url : null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function ReelComposer({ viewerName }: { viewerName: string }) {
  const [open, setOpen] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [caption, setCaption] = React.useState("");
  const [audioLabel, setAudioLabel] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const fileRef = React.useRef<HTMLInputElement>(null);
  const previewRef = React.useRef<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  React.useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const chooseFile = (chosen: File | null) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = chosen ? URL.createObjectURL(chosen) : null;
    setPreview(previewRef.current);
    setFile(chosen);
  };

  const close = () => {
    if (pending || uploading) return;
    setOpen(false);
    chooseFile(null);
    setCaption("");
    setAudioLabel("");
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) {
      fileRef.current?.click();
      return;
    }
    if (!file.type.startsWith("video/")) {
      toast({ title: "Choose a video file", description: "MP4, WebM, or MOV.", tone: "error" });
      return;
    }
    startTransition(async () => {
      setUploading(true);
      const uploaded = await uploadFile(file);
      if (!uploaded.ok) {
        setUploading(false);
        toast({ title: "Upload failed", description: uploaded.error, tone: "error" });
        return;
      }
      const poster = (await capturePoster(file)) ?? "/demo/reels/r1.jpg";
      const result = await createReelAction({
        videoUrl: uploaded.url,
        poster,
        caption,
        audioLabel: audioLabel || `Original audio · ${viewerName}`,
      });
      setUploading(false);
      if (!result.ok) {
        toast({ title: "Reel not published", description: result.error, tone: "error" });
        return;
      }
      toast({ title: "Reel published", description: "It is now in the reels shelf.", tone: "success" });
      setOpen(false);
      chooseFile(null);
      setCaption("");
      setAudioLabel("");
      router.refresh();
    });
  };

  return (
    <>
      <Button type="button" size="sm" onClick={() => setOpen(true)}>
        <Film className="size-3.5" /> New reel
      </Button>

      <Modal
        title="Share a reel"
        description="A short vertical video. Keep it under 50 MB. All processing stays on this machine in the local preview."
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
      >
        <form onSubmit={submit} className="space-y-4">
          <input
            ref={fileRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="sr-only"
            onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
          />
          {preview ? (
            <div className="relative mx-auto aspect-[9/16] max-h-[46vh] w-fit overflow-hidden rounded-2xl border border-line bg-ink">
              <video src={preview} muted playsInline controls className="h-full w-auto" />
              <button
                type="button"
                onClick={() => chooseFile(null)}
                className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-ink/75 text-white backdrop-blur hover:bg-vermilion"
                aria-label="Remove video"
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
              <Upload className="size-6" />
              <span className="text-sm">Choose a vertical video</span>
              <span className="text-xs text-faint">MP4, WebM, or MOV · up to 50 MB</span>
            </button>
          )}

          <Field label="Caption" htmlFor="reel-caption" hint={`${caption.length}/300`}>
            <Textarea
              id="reel-caption"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={300}
              rows={3}
              placeholder="What are we watching?"
            />
          </Field>
          <Field label="Audio credit" htmlFor="reel-audio" hint="Optional">
            <Input
              id="reel-audio"
              value={audioLabel}
              onChange={(event) => setAudioLabel(event.target.value)}
              maxLength={80}
              placeholder="Original audio, or the track and artist"
            />
          </Field>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button type="button" variant="ghost" onClick={close} disabled={uploading || pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={uploading || pending}>
              {uploading || pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Film className="size-4" />
              )}
              {uploading ? "Uploading…" : pending ? "Publishing…" : file ? "Publish reel" : "Choose a video"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
