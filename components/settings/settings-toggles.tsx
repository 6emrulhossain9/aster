"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { updateSettingsAction } from "@/lib/actions/social";
import type { UserSettings } from "@/lib/types";

export type BooleanSettingKey =
  | "emailNotifications"
  | "pushNotifications"
  | "readReceipts"
  | "onlineStatus"
  | "privateProfile"
  | "messageRequests"
  | "showActivity";

export function SettingsToggles({
  initial,
  items,
}: {
  initial: UserSettings;
  items: { key: BooleanSettingKey; label: string; description: string }[];
}) {
  const [values, setValues] = React.useState<Record<BooleanSettingKey, boolean>>(
    () => ({
      emailNotifications: initial.emailNotifications,
      pushNotifications: initial.pushNotifications,
      readReceipts: initial.readReceipts,
      onlineStatus: initial.onlineStatus,
      privateProfile: initial.privateProfile,
      messageRequests: initial.messageRequests,
      showActivity: initial.showActivity,
    }),
  );
  const [pending, startTransition] = React.useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const setValue = (key: BooleanSettingKey, next: boolean) => {
    setValues((current) => ({ ...current, [key]: next }));
    startTransition(async () => {
      const result = await updateSettingsAction({ [key]: next });
      if (!result.ok) {
        setValues((current) => ({ ...current, [key]: !next }));
        toast({
          title: "Setting not saved",
          description: result.error,
          tone: "error",
        });
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card shadow-card">
      {items.map((item) => (
        <div
          key={item.key}
          className="flex items-start justify-between gap-4 px-4 py-4 sm:px-5"
        >
          <div>
            <p className="text-sm font-medium text-ink">{item.label}</p>
            <p className="mt-0.5 max-w-md text-xs leading-relaxed text-muted">
              {item.description}
            </p>
          </div>
          <Switch
            id={`setting-${item.key}`}
            checked={values[item.key]}
            onCheckedChange={(next) => setValue(item.key, next)}
            disabled={pending}
            label={item.label}
          />
        </div>
      ))}
    </div>
  );
}
