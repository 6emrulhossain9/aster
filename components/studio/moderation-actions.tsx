"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { resolveReportAction } from "@/lib/actions/social";

export function ModerationActions({ reportId }: { reportId: string }) {
  const [pending, startTransition] = React.useTransition();
  const [handled, setHandled] = React.useState<"resolved" | "dismissed" | null>(
    null,
  );
  const { toast } = useToast();
  const router = useRouter();

  if (handled) {
    return (
      <p className="font-code text-[0.54rem] uppercase tracking-[0.08em] text-sage">
        {handled === "resolved" ? "resolved" : "dismissed"}
      </p>
    );
  }

  const act = (status: "resolved" | "dismissed") => {
    startTransition(async () => {
      const result = await resolveReportAction(reportId, status);
      if (!result.ok) {
        toast({
          title: "Could not update the report",
          description: result.error,
          tone: "error",
        });
        return;
      }
      setHandled(status);
      toast({
        title: status === "resolved" ? "Report resolved" : "Report dismissed",
        description:
          status === "resolved"
            ? "The report is closed. No automatic content action was taken."
            : "The report is closed without action.",
        tone: "success",
      });
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="soft"
        onClick={() => act("dismissed")}
        disabled={pending}
      >
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <X className="size-3.5" />}
        Dismiss
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={() => act("resolved")}
        disabled={pending}
      >
        <Check className="size-3.5" /> Resolve
      </Button>
    </div>
  );
}
