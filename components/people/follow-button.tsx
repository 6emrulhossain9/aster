"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Orbit, UserCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  followAction,
  setOrbitAction,
  unfollowAction,
} from "@/lib/actions/social";
import { cn } from "@/lib/utils";

export function FollowButton({
  userId,
  initialFollowing,
  initialOrbit = false,
  size = "sm",
  variant = "primary",
  allowOrbit = false,
  className,
}: {
  userId: string;
  initialFollowing: boolean;
  initialOrbit?: boolean;
  size?: "sm" | "md";
  variant?: "primary" | "outline" | "soft";
  allowOrbit?: boolean;
  className?: string;
}) {
  const [following, setFollowing] = React.useState(initialFollowing);
  const [orbit, setOrbit] = React.useState(initialOrbit);
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const toggleFollow = () => {
    startTransition(async () => {
      const result = following
        ? await unfollowAction(userId)
        : await followAction(userId);
      if (!result.ok) {
        toast({ title: "Could not update follow", description: result.error, tone: "error" });
        return;
      }
      setFollowing(result.following);
      if (!result.following) setOrbit(false);
      router.refresh();
    });
  };

  const toggleOrbit = () => {
    startTransition(async () => {
      const result = await setOrbitAction(userId, !orbit);
      if (!result.ok) {
        toast({ title: "Could not update orbit", description: result.error, tone: "error" });
        return;
      }
      setOrbit(result.orbit);
      toast({
        title: result.orbit ? "Added to your orbit" : "Removed from your orbit",
        description: result.orbit
          ? "Their close-friends posts will appear in your following feed."
          : "You'll still follow them as usual.",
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
        variant={following ? "outline" : variant}
        onClick={toggleFollow}
        disabled={pending}
        className="min-w-[5.4rem]"
      >
        {following ? (
          <UserCheck className="size-3.5" />
        ) : (
          <UserPlus className="size-3.5" />
        )}
        {following ? "Following" : "Follow"}
      </Button>
      {allowOrbit && following ? (
        <Button
          type="button"
          size="iconSm"
          variant="ghost"
          onClick={toggleOrbit}
          disabled={pending}
          aria-pressed={orbit}
          title={orbit ? "Remove from orbit" : "Add to orbit"}
          className={cn(
            "border border-line",
            orbit && "border-vermilion/30 bg-vermilion-soft text-vermilion",
          )}
        >
          <Orbit className="size-3.5" />
          <span className="sr-only">
            {orbit ? "Remove from orbit" : "Add to orbit"}
          </span>
        </Button>
      ) : null}
    </div>
  );
}
