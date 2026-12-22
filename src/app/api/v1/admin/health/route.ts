import { requireAdmin } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const GET = route(async (_request, id) => {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { count, error } = await supabase
    .from("currency_pairs")
    .select("id", { count: "exact", head: true })
    .eq("enabled", true);
  databaseResult(count, error, "Database health is unavailable.");
  return success(
    {
      database: "connected",
      enabledPairCount: count ?? 0,
      marketProviderConfigured: Boolean(process.env.MARKET_DATA_PROVIDER),
      observedAt: new Date().toISOString(),
    },
    id,
  );
});
