"use client";

import * as React from "react";
import { Flag, Link2, MoreHorizontal, Share2 } from "lucide-react";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { ReportDialog } from "@/components/feed/report-dialog";
import { useToast } from "@/components/ui/toast";

export function ProfileMenu({
  handle,
  userId,
  isOwn,
}: {
  handle: string;
  userId: string;
  isOwn: boolean;
}) {
  const [reportOpen, setReportOpen] = React.useState(false);
  const { toast } = useToast();

  const profileUrl = () =>
    `${window.location.origin}/u/${handle}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl());
      toast({ title: "Profile link copied", tone: "success" });
    } catch {
      toast({ title: "Could not copy the link", tone: "error" });
    }
  };

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `@${handle} on Aster`, url: profileUrl() });
        return;
      }
      await copy();
    } catch {
      // A dismissed share sheet is not an error worth reporting.
    }
  };

  return (
    <>
      <Dropdown>
        <DropdownTrigger asChild>
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-ink/20 hover:text-ink"
            aria-label="Profile options"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownTrigger>
        <DropdownContent>
          <DropdownItem onSelect={share}>
            <Share2 className="size-3.5" /> Share profile
          </DropdownItem>
          <DropdownItem onSelect={copy}>
            <Link2 className="size-3.5" /> Copy profile link
          </DropdownItem>
          {!isOwn ? (
            <>
              <DropdownSeparator />
              <DropdownItem destructive onSelect={() => setReportOpen(true)}>
                <Flag className="size-3.5" /> Report profile
              </DropdownItem>
            </>
          ) : null}
        </DropdownContent>
      </Dropdown>
      <ReportDialog
        targetType="user"
        targetId={userId}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </>
  );
}
