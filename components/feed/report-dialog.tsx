"use client";

import * as React from "react";
import { Flag, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { reportContentAction } from "@/lib/actions/social";

const REASONS = [
  "Harassment or bullying",
  "Hate speech",
  "Spam or misleading",
  "Sensitive or graphic content",
  "Impersonation",
  "Something else",
];

export function ReportDialog({
  targetType,
  targetId,
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  targetType: "post" | "comment" | "reel" | "thread" | "user";
  targetId: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;
  const [reason, setReason] = React.useState(REASONS[0]);
  const [detail, setDetail] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await reportContentAction({
        targetType,
        targetId,
        reason,
        detail,
      });
      if (!result.ok) {
        toast({ title: "Report not sent", description: result.error, tone: "error" });
        return;
      }
      setOpen(false);
      setDetail("");
      toast({
        title: result.alreadyOpen ? "You already flagged this" : "Thank you for flagging this",
        description: "A human moderator will review it. We won't reveal who reported it.",
        tone: "success",
      });
    });
  };

  return (
    <Modal
      title="Report something"
      description="Reports go to moderation. The person you report is not told who flagged them."
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="What is wrong?" htmlFor="report-reason">
          <select
            id="report-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="h-11 w-full rounded-xl bg-surface px-3 text-sm text-ink focus:bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion/20"
          >
            {REASONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Anything else we should know?"
          htmlFor="report-detail"
          hint={`${detail.length}/500`}
        >
          <Textarea
            id="report-detail"
            value={detail}
            onChange={(event) => setDetail(event.target.value)}
            rows={4}
            maxLength={500}
            placeholder="Context helps moderators make the right call. Do not share private information."
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Flag className="size-4" />}
            Send report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
