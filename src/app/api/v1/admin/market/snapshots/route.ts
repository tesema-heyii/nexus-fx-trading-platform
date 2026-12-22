import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";

const snapshotSchema = z
  .object({
    symbol: z.string().regex(/^[A-Z]{3}\/[A-Z]{3}$/),
    bid: z.number().positive().finite().nullable().optional(),
    ask: z.number().positive().finite().nullable().optional(),
    mid: z.number().positive().finite(),
    sourceTime: z.string().datetime({ offset: true }),
  })
  .refine(
    (value) => value.bid == null || value.ask == null || value.ask >= value.bid,
    "ask must not be below bid",
  );
const schema = z.object({
  provider: z.string().trim().min(1).max(80),
  snapshots: z.array(snapshotSchema).min(1).max(500),
});

export const POST = route(async (request, requestId) => {
  const actor = await requireAdmin();
  const input = await readJson(request, schema);
  const symbols = [...new Set(input.snapshots.map((item) => item.symbol))];
  const reader = await createSupabaseServerClient();
  const { data: pairs, error: pairError } = await reader
    .from("currency_pairs")
    .select("id,symbol")
    .in("symbol", symbols);
  databaseResult(pairs, pairError, "Currency pair lookup failed.");
  const pairIds = new Map((pairs ?? []).map((pair) => [pair.symbol, pair.id]));
  if (symbols.some((symbol) => !pairIds.has(symbol)))
    throw new AppError(
      "VALIDATION_ERROR",
      "One or more currency pairs are unsupported.",
      400,
    );
  const admin = createSupabaseAdminClient();
  const rows = input.snapshots.map((item) => ({
    pair_id: pairIds.get(item.symbol)!,
    bid: item.bid ?? null,
    ask: item.ask ?? null,
    mid: item.mid,
    provider: input.provider,
    source_time: item.sourceTime,
  }));
  const { error } = await admin
    .from("market_snapshots")
    .upsert(rows, { onConflict: "pair_id,provider,source_time" });
  databaseResult(null, error, "Market snapshots could not be persisted.");
  await writeAuditLog({
    actorId: actor.id,
    action: "market_snapshots.insert",
    objectType: "market_snapshot_batch",
    requestId,
    metadata: { count: rows.length, provider: input.provider },
  });
  return success({ accepted: rows.length }, requestId, 202);
});
