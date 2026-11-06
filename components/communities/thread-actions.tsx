"use client";

import * as React from "react";
import { Flag, Link2, MoreHorizontal } from "lucide-react";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { ReportDialog } from "@/components/feed/report-dialog";
import { useToast } from "@/components/ui/toast";

export function ThreadActions({ threadId }: { threadId: string }) {
  const [reportOpen, setReportOpen] = React.useState(false);
  const { toast } = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Thread link copied", tone: "success" });
    } catch {
      toast({ title: "Could not copy the link", tone: "error" });
    }
  };

  return (
    <>
      <Dropdown>
        <DropdownTrigger asChild>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface hover:text-ink"
            aria-label="Thread options"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownTrigger>
        <DropdownContent>
          <DropdownItem onSelect={copy}>
            <Link2 className="size-3.5" /> Copy link
          </DropdownItem>
          <DropdownItem onSelect={() => setReportOpen(true)}>
            <Flag className="size-3.5" /> Report thread
          </DropdownItem>
        </DropdownContent>
      </Dropdown>
      <ReportDialog
        targetType="thread"
        targetId={threadId}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </>
  );
}
