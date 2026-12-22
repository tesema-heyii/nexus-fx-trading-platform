import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/database/database.types";
import { getSupabaseAdminEnv } from "@/lib/env";

/** Use only for audited, server-authorized operations that cannot use the user session. */
export function createSupabaseAdminClient() {
  const { url, serviceRoleKey } = getSupabaseAdminEnv();
  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
