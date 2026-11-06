"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  acceptMessageRequestAction,
  declineMessageRequestAction,
} from "@/lib/actions/social";

export function RequestActions({
  conversationId,
  compact = false,
}: {
  conversationId: string;
  compact?: boolean;
}) {
  const [pending, startTransition] = React.useTransition();
  const [declined, setDeclined] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();

  if (declined) return null;

  const accept = () => {
    startTransition(async () => {
      const result = await acceptMessageRequestAction(conversationId);
      if (!result.ok) {
        toast({
          title: "Could not accept the request",
          description: result.error,
          tone: "error",
        });
        return;
      }
      toast({
        title: "Request accepted",
        description: "You can reply now. They'll see your messages as usual.",
        tone: "success",
      });
      router.refresh();
    });
  };

  const decline = () => {
    startTransition(async () => {
      const result = await declineMessageRequestAction(conversationId);
      if (!result.ok) {
        toast({
          title: "Could not decline the request",
          description: result.error,
          tone: "error",
        });
        return;
      }
      setDeclined(true);
      toast({ title: "Request declined", tone: "info" });
      router.refresh();
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        onClick={accept}
        disabled={pending}
        className={compact ? "h-8 px-3" : undefined}
      >
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
        Accept
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={decline}
        disabled={pending}
        className={compact ? "h-8 px-3" : undefined}
      >
        <X className="size-3.5" /> Decline
      </Button>
    </div>
  );
}
