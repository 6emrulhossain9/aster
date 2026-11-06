"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { startConversationAction } from "@/lib/actions/social";

export function MessageButton({
  userId,
  size = "sm",
}: {
  userId: string;
  size?: "sm" | "md";
}) {
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  return (
    <Button
      type="button"
      size={size}
      variant="soft"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await startConversationAction(userId);
          if (!result.ok) {
            toast({
              title: "Could not open a conversation",
              description: result.error,
              tone: "error",
            });
            return;
          }
          router.push(`/messages/${result.conversationId}`);
        });
      }}
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <MessageCircle className="size-3.5" />
      )}
      Message
    </Button>
  );
}
