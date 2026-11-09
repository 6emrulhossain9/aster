import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * Aster is fully dynamic and reads live data from Supabase on every request.
 * No ISR/ISR cache, R2 bucket, or Cloudflare Images entitlement is required,
 * so the default in-memory/dummy overrides are the right fit for the free plan.
 */
export default defineCloudflareConfig({});
