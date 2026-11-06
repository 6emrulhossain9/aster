"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  ShieldCheck,
  Video,
  VideoOff,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/toast";
import { logCallAction } from "@/lib/actions/social";
import type { UserView } from "@/lib/types";
import { cn, formatDuration } from "@/lib/utils";

export function CallDialog({
  other,
  conversationId,
  trigger,
}: {
  other: UserView;
  conversationId: string;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "starting" | "live" | "error">(
    "idle",
  );
  const [error, setError] = React.useState("");
  const [seconds, setSeconds] = React.useState(0);
  const [muted, setMuted] = React.useState(false);
  const [cameraOn, setCameraOn] = React.useState(true);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const secondsRef = React.useRef(0);
  const { toast } = useToast();

  const stop = React.useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const openPreview = React.useCallback(() => {
    setStatus("starting");
    setError("");
    setSeconds(0);
    secondsRef.current = 0;
    setMuted(false);
    setCameraOn(true);
    setOpen(true);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;

    void navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setStatus("live");
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setStatus("error");
        setError(
          cause instanceof DOMException && cause.name === "NotAllowedError"
            ? "Camera and microphone access was blocked. Allow access in your browser to try a call preview."
            : "No camera or microphone was available for this call preview.",
        );
      });

    return () => {
      cancelled = true;
      stop();
    };
  }, [open, stop]);

  React.useEffect(() => {
    if (!open || status !== "live") return;
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        secondsRef.current = value + 1;
        return value + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, status]);

  const endCall = React.useCallback(
    (notify = true) => {
      const elapsed = secondsRef.current;
      stop();
      setOpen(false);
      setStatus("idle");
      if (notify && elapsed > 1) {
        void logCallAction(conversationId, elapsed).then((result) => {
          if (!result.ok) return;
          toast({ title: "Call preview ended", description: formatDuration(elapsed), tone: "info" });
        });
      }
    },
    [conversationId, stop, toast],
  );

  const toggleMute = () => {
    const next = !muted;
    streamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !next;
    });
    setMuted(next);
  };

  const toggleCamera = () => {
    const next = !cameraOn;
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = next;
    });
    setCameraOn(next);
  };

  return (
    <>
      <button
        type="button"
        onClick={openPreview}
        className="flex size-9 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-sage/40 hover:text-sage"
        aria-label={`Start a call with ${other.name}`}
        title={`Call ${other.name}`}
      >
        {trigger}
      </button>

      <DialogPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) endCall();
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[75] bg-[#100d0a]/80 backdrop-blur-sm" />
          <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-[76] flex max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-[#1b1611] text-[#f8f1e4] shadow-float focus:outline-none">
            <DialogPrimitive.Title className="sr-only">
              Call preview with {other.name}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              A local camera and microphone preview. Remote calling is not connected
              in this preview.
            </DialogPrimitive.Description>

            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-3">
                <Avatar src={other.avatar} name={other.name} size={38} />
                <div>
                  <p className="text-sm font-medium">{other.name}</p>
                  <p className="font-code text-[0.52rem] uppercase tracking-[0.1em] text-[#b8a992]">
                    {status === "live" ? formatDuration(seconds) : "Local call preview"}
                  </p>
                </div>
              </div>
              <DialogPrimitive.Close
                onClick={() => endCall()}
                className="flex size-8 items-center justify-center rounded-full text-[#b8a992] transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close call"
              >
                <X className="size-4" />
              </DialogPrimitive.Close>
            </div>

            <div className="relative flex min-h-[320px] flex-1 items-center justify-center bg-[#100d0a] p-4 sm:min-h-[390px]">
              <div className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#241e17]">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className={cn("size-full scale-x-[-1] object-cover", !cameraOn && "opacity-0")}
                />
                {status !== "live" || !cameraOn ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center">
                    {status === "starting" ? (
                      <>
                        <Loader2 className="size-6 animate-spin text-[#e6a184]" />
                        <p className="text-sm text-[#d7c9b6]">Opening your camera…</p>
                      </>
                    ) : status === "error" ? (
                      <>
                        <VideoOff className="size-7 text-[#c8856d]" />
                        <p className="max-w-xs text-sm leading-relaxed text-[#d7c9b6]">
                          {error}
                        </p>
                      </>
                    ) : (
                      <>
                        <Avatar src={other.avatar} name={other.name} size={72} />
                        <p className="text-sm text-[#d7c9b6]">
                          Camera off · microphone live
                        </p>
                      </>
                    )}
                  </div>
                ) : null}
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/40 px-2.5 py-1 font-code text-[0.5rem] uppercase tracking-[0.1em] text-white/70 backdrop-blur">
                  You · this device
                </span>
              </div>
            </div>

            <div className="border-t border-white/10 px-4 py-4 sm:px-5">
              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  disabled={status !== "live"}
                  aria-pressed={muted}
                  aria-label={muted ? "Unmute microphone" : "Mute microphone"}
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/15 disabled:opacity-40",
                    muted && "bg-vermilion text-white hover:bg-vermilion-deep",
                  )}
                >
                  {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
                </button>
                <button
                  type="button"
                  onClick={toggleCamera}
                  disabled={status !== "live"}
                  aria-pressed={!cameraOn}
                  aria-label={cameraOn ? "Turn camera off" : "Turn camera on"}
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/15 disabled:opacity-40",
                    !cameraOn && "bg-vermilion text-white hover:bg-vermilion-deep",
                  )}
                >
                  {cameraOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => endCall()}
                  className="ml-2 inline-flex h-11 items-center gap-2 rounded-full bg-vermilion px-5 text-sm font-medium text-white transition-colors hover:bg-vermilion-deep"
                >
                  <PhoneOff className="size-4" /> End
                </button>
              </div>
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#9db9a2]" />
                <p className="text-[0.68rem] leading-relaxed text-[#b8a992]">
                  Preview mode. Your camera and microphone stay on this device; no
                  remote audio or video is transmitted. Two-way calling connects after
                  Supabase WebRTC signaling is configured.
                </p>
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
