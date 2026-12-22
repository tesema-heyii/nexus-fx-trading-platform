import { enforceRateLimit, requestAddress } from "@/lib/rate-limit";
import { databaseResult } from "@/lib/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { route, success } from "@/lib/http";

export const GET = route(async (request, id) => {
  enforceRateLimit(`markets:${requestAddress(request)}`, 90, 60_000);
  const supabase = await createSupabaseServerClient();
  const { data: pairs, error: pairsError } = await supabase
    .from("currency_pairs")
    .select(
      "id,symbol,base_currency,quote_currency,price_precision,pip_precision,enabled",
    )
    .eq("enabled", true)
    .order("symbol");
  databaseResult(pairs, pairsError, "Market reference data is unavailable.");
  const { data: snapshots, error: snapshotsError } = await supabase
    .from("market_snapshots")
    .select("pair_id,bid,ask,mid,provider,source_time,received_at")
    .order("source_time", { ascending: false })
    .limit(500);
  databaseResult(
    snapshots,
    snapshotsError,
    "Market snapshots are unavailable.",
  );
  type Snapshot = NonNullable<typeof snapshots>[number];
  const latest = new Map<string, Snapshot>();
  for (const snapshot of snapshots ?? [])
    if (!latest.has(snapshot.pair_id)) latest.set(snapshot.pair_id, snapshot);
  const now = Date.now();
  return success(
    (pairs ?? []).map((pair) => {
      const snapshot = latest.get(pair.id) ?? null;
      const ageSeconds = snapshot
        ? Math.floor((now - new Date(snapshot.source_time).getTime()) / 1000)
        : null;
      return {
        ...pair,
        snapshot,
        freshness:
          ageSeconds === null
            ? "unavailable"
            : ageSeconds >= 0 && ageSeconds <= 120
              ? "fresh"
              : "stale",
        ageSeconds,
      };
    }),
    id,
  );
});
