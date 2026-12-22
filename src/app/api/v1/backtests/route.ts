import { z } from "zod";
import type { Json } from "@/database/database.types";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { readJson, route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const createSchema = z
  .object({
    strategyId: z.string().uuid(),
    pairId: z.string().uuid(),
    timeframe: z.enum(["1m", "5m", "15m", "30m", "1h", "4h", "1d", "1w"]),
    rangeStart: z.string().datetime({ offset: true }),
    rangeEnd: z.string().datetime({ offset: true }),
    config: z.record(z.string(), z.json()).default({}),
    costs: z.record(z.string(), z.json()).default({}),
  })
  .refine(
    (value) => new Date(value.rangeEnd) > new Date(value.rangeStart),
    "rangeEnd must follow rangeStart",
  )
  .refine(
    (value) =>
      new Date(value.rangeEnd).getTime() -
        new Date(value.rangeStart).getTime() <=
      730 * 86_400_000,
    "Backtest range cannot exceed two years",
  );

export const GET = route(async (request, id) => {
  const user = await requireUser();
  const limit = z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(50)
    .parse(new URL(request.url).searchParams.get("limit") ?? undefined);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("backtests")
    .select(
      "id,strategy_id,pair_id,timeframe,status,config,range_start,range_end,costs,metrics,error_code,created_at,updated_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  databaseResult(data, error, "Backtests are unavailable.");
  return success(data ?? [], id);
});

export const POST = route(async (request, id) => {
  const user = await requireUser();
  const input = await readJson(request, createSchema);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("backtests")
    .insert({
      user_id: user.id,
      strategy_id: input.strategyId,
      pair_id: input.pairId,
      timeframe: input.timeframe,
      status: "queued",
      config: input.config as Json,
      range_start: input.rangeStart,
      range_end: input.rangeEnd,
      costs: input.costs as Json,
    })
    .select(
      "id,strategy_id,pair_id,timeframe,status,range_start,range_end,created_at",
    )
    .single();
  databaseResult(data, error, "Backtest request could not be queued.");
  return success({ ...data, workerConfigured: false }, id, 202);
});
