import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";

const candle = z
  .object({
    openTime: z.string().datetime({ offset: true }),
    closeTime: z.string().datetime({ offset: true }),
    open: z.number().positive().finite(),
    high: z.number().positive().finite(),
    low: z.number().positive().finite(),
    close: z.number().positive().finite(),
    volume: z.number().nonnegative().finite().nullable().optional(),
  })
  .refine(
    (value) => new Date(value.closeTime) > new Date(value.openTime),
    "closeTime must follow openTime",
  )
  .refine(
    (value) =>
      value.high >= Math.max(value.open, value.close, value.low) &&
      value.low <= Math.min(value.open, value.close, value.high),
    "OHLC values are inconsistent",
  );

const schema = z
  .object({
    symbol: z.string().regex(/^[A-Z]{3}\/[A-Z]{3}$/),
    timeframe: z.enum(["1m", "5m", "15m", "30m", "1h", "4h", "1d", "1w"]),
    provider: z.string().trim().min(1).max(80),
    candles: z.array(candle).min(1).max(500),
  })
  .refine(
    (value) =>
      new Set(value.candles.map((item) => item.openTime)).size ===
      value.candles.length,
    "Candle open times must be unique in each request",
  );

export const POST = route(async (request, requestId) => {
  const actor = await requireAdmin();
  const input = await readJson(request, schema);
  const userClient = await createSupabaseServerClient();
  const { data: pair, error: pairError } = await userClient
    .from("currency_pairs")
    .select("id")
    .eq("symbol", input.symbol)
    .maybeSingle();
  databaseResult(pair, pairError, "Currency pair lookup failed.");
  if (!pair)
    throw new AppError("NOT_FOUND", "Currency pair was not found.", 404);
  const admin = createSupabaseAdminClient();
  const rows = input.candles.map((item) => ({
    pair_id: pair.id,
    timeframe: input.timeframe,
    open_time: item.openTime,
    close_time: item.closeTime,
    open: item.open,
    high: item.high,
    low: item.low,
    close: item.close,
    volume: item.volume ?? null,
    provider: input.provider,
  }));
  const { error } = await admin.from("market_candles").upsert(rows, {
    onConflict: "pair_id,timeframe,open_time,provider",
    ignoreDuplicates: false,
  });
  databaseResult(null, error, "Market candles could not be persisted.");
  await writeAuditLog({
    actorId: actor.id,
    action: "market_candles.upsert",
    objectType: "currency_pair",
    objectId: pair.id,
    requestId,
    metadata: {
      count: rows.length,
      provider: input.provider,
      timeframe: input.timeframe,
    },
  });
  return success({ accepted: rows.length }, requestId, 202);
});
