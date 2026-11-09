import "server-only";

import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./config";

let client: ReturnType<typeof createClient> | null = null;

/**
 * Service-role client. Only import this from server-only modules.
 * `persistSession` is disabled because this client is stateless.
 */
export function createAdminSupabase() {
  if (client) return client;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set.");
  client = createClient(supabaseUrl(), key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        "X-Client-Info": "aster-server/1.0",
      },
    },
  });
  return client;
}

type RpcError = { message: string; details?: string; code?: string } | null;

/**
 * Untyped RPC helper. The project's database types are generated separately;
 * the server's trusted boundary only needs a narrow result shape here.
 */
export async function adminRpc<T>(
  name: string,
  args?: Record<string, unknown>,
): Promise<{ data: T | null; error: RpcError }> {
  const supabase = createAdminSupabase();
  const call = supabase.rpc as unknown as (
    fn: string,
    params?: Record<string, unknown>,
  ) => Promise<{ data: T | null; error: RpcError }>;
  return call.call(supabase, name, args);
}
