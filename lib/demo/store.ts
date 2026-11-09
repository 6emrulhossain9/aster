import "server-only";

import type { DemoData } from "@/lib/types";
import { adminRpc } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Production store.
 *
 * Data is split into per-entity tables so a single mutation touches only the
 * rows it changed. Each row carries a revision; `mutateData` retries on
 * revision conflicts instead of overwriting a concurrent edit. The browser
 * never talks to these tables directly (RLS + revoked grants), all access is
 * through server-only code.
 */

type CollectionName =
  | "users"
  | "follows"
  | "posts"
  | "comments"
  | "stories"
  | "reels"
  | "communities"
  | "threads"
  | "threadReplies"
  | "conversations"
  | "messages"
  | "notifications"
  | "collections"
  | "bookmarkEntries"
  | "trends"
  | "pollVotes"
  | "reports";

const COLLECTIONS: CollectionName[] = [
  "users",
  "follows",
  "posts",
  "comments",
  "stories",
  "reels",
  "communities",
  "threads",
  "threadReplies",
  "conversations",
  "messages",
  "notifications",
  "collections",
  "bookmarkEntries",
  "trends",
  "pollVotes",
  "reports",
];

const TABLE_NAMES: Record<CollectionName, string> = {
  users: "users",
  follows: "follows",
  posts: "posts",
  comments: "comments",
  stories: "stories",
  reels: "reels",
  communities: "communities",
  threads: "threads",
  threadReplies: "thread_replies",
  conversations: "conversations",
  messages: "messages",
  notifications: "notifications",
  collections: "collections",
  bookmarkEntries: "bookmark_entries",
  trends: "trends",
  pollVotes: "poll_votes",
  reports: "reports",
};

type Row = Record<string, unknown>;
type Revisions = Record<string, Record<string, number>>;

type StatePayload = {
  data: DemoData;
  revisions: Revisions;
};

type UpsertChange = {
  table: string;
  key: string;
  data: Row;
  expectedRevision: number;
};

type DeleteChange = {
  table: string;
  key: string;
  expectedRevision: number;
};

function itemKey(collection: CollectionName, item: Row): string {
  switch (collection) {
    case "follows":
      return `${String(item.followerId)}:${String(item.followingId)}`;
    case "bookmarkEntries":
      return `${String(item.userId)}:${String(item.postId)}`;
    case "pollVotes":
      return `${String(item.userId)}:${String(item.postId)}`;
    default:
      return String(item.id);
  }
}

function collectionItems(data: DemoData, collection: CollectionName): Row[] {
  return data[collection] as unknown as Row[];
}

async function loadState(): Promise<StatePayload> {
  const { data, error } = await adminRpc<StatePayload>("aster_state");
  if (error) {
    throw new Error(`Could not load Aster data: ${error.message}`);
  }
  const payload = data;
  if (!payload?.data || !Array.isArray(payload.data.users)) {
    throw new Error("The Aster database is empty. Seed it before starting the app.");
  }
  return payload;
}

export async function readData(): Promise<DemoData> {
  if (!isSupabaseConfigured()) {
    const { readLocalData } = await import("./local-store");
    return readLocalData();
  }
  const state = await loadState();
  return state.data;
}

function buildChanges(before: DemoData, after: DemoData, revisions: Revisions) {
  const upserts: UpsertChange[] = [];
  const deletes: DeleteChange[] = [];

  for (const collection of COLLECTIONS) {
    const table = TABLE_NAMES[collection];
    const previous = new Map<string, Row>();
    for (const item of collectionItems(before, collection)) {
      previous.set(itemKey(collection, item), item);
    }

    const next = new Map<string, Row>();
    for (const item of collectionItems(after, collection)) {
      const key = itemKey(collection, item);
      next.set(key, item);
      const old = previous.get(key);
      if (!old || JSON.stringify(old) !== JSON.stringify(item)) {
        upserts.push({
          table,
          key,
          data: item,
          expectedRevision: revisions[collection]?.[key] ?? 0,
        });
      }
    }

    for (const [key] of previous) {
      if (!next.has(key)) {
        deletes.push({
          table,
          key,
          expectedRevision: revisions[collection]?.[key] ?? 0,
        });
      }
    }
  }

  return { upserts, deletes };
}

function isConflict(error: { message?: string; details?: string } | null) {
  const text = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return text.includes("aster_conflict") || text.includes("duplicate key");
}

export async function mutateData<T>(
  mutator: (data: DemoData) => T | Promise<T>,
): Promise<T> {
  if (!isSupabaseConfigured()) {
    const { mutateLocalData } = await import("./local-store");
    return mutateLocalData(mutator);
  }

  let lastError: unknown;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { data, revisions } = await loadState();
    const before = structuredClone(data);
    const result = await mutator(data);
    const changes = buildChanges(before, data, revisions);

    if (changes.upserts.length === 0 && changes.deletes.length === 0) {
      return result;
    }

    const { error } = await adminRpc("aster_apply_changes", {
      p_changes: changes,
    });

    if (!error) return result;

    if (isConflict(error)) {
      lastError = error;
      continue;
    }

    throw new Error(`Could not save your changes: ${error.message}`);
  }

  throw new Error(
    lastError instanceof Error
      ? "Someone else changed this at the same moment. Please try again."
      : "That change could not be saved. Please try again.",
  );
}

export function isLocalMode() {
  return !isSupabaseConfigured();
}
