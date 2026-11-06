"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { joinCommunityAction, leaveCommunityAction } from "@/lib/actions/social";
import { cn, formatCount } from "@/lib/utils";

export function JoinButton({
  communityId,
  initialJoined,
  initialCount,
  size = "sm",
  showCount = false,
  className,
}: {
  communityId: string;
  initialJoined: boolean;
  initialCount: number;
  size?: "sm" | "md";
  showCount?: boolean;
  className?: string;
}) {
  const [joined, setJoined] = React.useState(initialJoined);
  const [count, setCount] = React.useState(initialCount);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const toggle = () => {
    startTransition(async () => {
      const result = joined
        ? await leaveCommunityAction(communityId)
        : await joinCommunityAction(communityId);
      if (!result.ok) {
        toast({ title: "Could not update membership", description: result.error, tone: "error" });
        return;
      }
      setJoined(result.joined);
      setCount(result.memberCount);
      toast({
        title: result.joined ? "You joined the room" : "You left the room",
        description: result.joined
          ? "Say hello in a thread when you're ready."
          : "You can come back any time.",
        tone: "success",
      });
      router.refresh();
    });
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        type="button"
        size={size}
        variant={joined ? "outline" : "primary"}
        onClick={toggle}
        disabled={pending}
        className="min-w-[5.2rem]"
      >
        {joined ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
        {joined ? "Joined" : "Join"}
      </Button>
      {showCount ? (
        <span className="font-code text-[0.58rem] uppercase tracking-[0.08em] text-faint">
          {formatCount(count)} members
        </span>
      ) : null}
    </div>
  );
}
