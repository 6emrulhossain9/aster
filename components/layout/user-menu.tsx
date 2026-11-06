"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { useTheme } from "@/components/theme/theme-provider";
import { ThemeToggle } from "@/components/theme/theme-provider";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { Avatar } from "@/components/ui/avatar";
import { signOutAction } from "@/lib/actions/auth";
import { useToast } from "@/components/ui/toast";

export function UserMenu({
  user,
}: {
  user: { id: string; name: string; handle: string; avatar: string; role: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { theme } = useTheme();
  const [signingOut, startTransition] = React.useTransition();

  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-2xl border border-transparent p-2 text-left transition-colors hover:border-line hover:bg-surface"
          aria-label="Account menu"
        >
          <Avatar src={user.avatar} name={user.name} size={36} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
            <span className="block truncate font-code text-[0.62rem] text-faint">@{user.handle}</span>
          </span>
          <span className="text-faint">···</span>
        </button>
      </DropdownTrigger>
      <DropdownContent className="w-64">
        <DropdownLabel>Signed in as @{user.handle}</DropdownLabel>
        <DropdownItem onSelect={() => router.push(`/u/${user.handle}`)}>
          View profile
        </DropdownItem>
        <DropdownItem onSelect={() => router.push("/settings")}>Settings & privacy</DropdownItem>
        <DropdownItem onSelect={() => router.push("/studio")}>Creator studio</DropdownItem>
        {user.role === "admin" || user.role === "moderator" ? (
          <DropdownItem onSelect={() => router.push("/studio/moderation")}>
            Moderation queue
          </DropdownItem>
        ) : null}
        <DropdownSeparator />
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-xs text-muted">Appearance</span>
          <ThemeToggle />
        </div>
        <DropdownSeparator />
        <DropdownItem
          onSelect={() => {
            startTransition(async () => {
              try {
                await signOutAction();
              } catch (error) {
                toast({
                  title: "Could not sign out",
                  description: error instanceof Error ? error.message : "Try again.",
                  tone: "error",
                });
              }
            });
          }}
          disabled={signingOut}
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </DropdownItem>
        <div className="mt-1 rounded-xl bg-surface px-3 py-2">
          <p className="font-code text-[0.55rem] uppercase tracking-[0.12em] text-faint">
            Local preview · theme {theme}
          </p>
        </div>
      </DropdownContent>
    </Dropdown>
  );
}
