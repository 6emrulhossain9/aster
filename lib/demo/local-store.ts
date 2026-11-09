import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { createSeed } from "./seed";
import type { DemoData } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "aster-demo.json");
const CURRENT_VERSION = 2;

type StoreGlobal = {
  data: DemoData | null;
  loading: Promise<DemoData> | null;
  queue: Promise<void>;
};

const globalStore = globalThis as typeof globalThis & {
  __asterStore?: StoreGlobal;
};

const store: StoreGlobal =
  globalStore.__asterStore ??
  (globalStore.__asterStore = {
    data: null,
    loading: null,
    queue: Promise.resolve(),
  });

function isDemoData(value: unknown): value is DemoData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<DemoData>;
  return (
    candidate.version === CURRENT_VERSION &&
    typeof candidate.defaultUserId === "string" &&
    Array.isArray(candidate.users) &&
    Array.isArray(candidate.posts) &&
    Array.isArray(candidate.reports)
  );
}

async function persist(data: DemoData) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tempFile, DATA_FILE);
}

async function load(): Promise<DemoData> {
  if (store.data) return store.data;
  if (store.loading) return store.loading;

  store.loading = (async () => {
    try {
      const raw = await fs.readFile(DATA_FILE, "utf8");
      const parsed: unknown = JSON.parse(raw);
      if (isDemoData(parsed)) {
        store.data = parsed;
        return parsed;
      }
    } catch {
      // A missing or stale file is replaced with a fresh, known-good seed.
    }

    const seeded = createSeed();
    await persist(seeded);
    store.data = seeded;
    return seeded;
  })();

  try {
    return await store.loading;
  } finally {
    store.loading = null;
  }
}

/** Read-only snapshot. Callers cannot accidentally mutate the live store. */
export async function readLocalData(): Promise<DemoData> {
  return structuredClone(await load());
}

/**
 * Serialise every mutation, then write the whole document atomically.
 * The local preview is intentionally a single-writer JSON store; production
 * data access is replaced by Supabase (see docs/Architecture.md).
 */
export async function mutateLocalData<T>(
  mutator: (data: DemoData) => T | Promise<T>,
): Promise<T> {
  let result: T | undefined;
  let failure: unknown;

  const run = store.queue.then(async () => {
    try {
      const data = await load();
      result = await mutator(data);
      await persist(data);
    } catch (error) {
      failure = error;
    }
  });

  store.queue = run;
  await run;

  if (failure) throw failure;
  return result as T;
}

export async function resetLocalData(): Promise<DemoData> {
  return mutateLocalData((data) => {
    const seeded = createSeed();
    Object.assign(data, seeded);
    return structuredClone(data);
  });
}

export { DATA_FILE as LOCAL_DATA_FILE };
