import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const GET = route(async (request, id) => {
  await requireUser();
  const parsed = z
    .object({
      pairId: z.string().uuid().optional(),
      status: z
        .enum(["active", "expired", "invalidated", "superseded"])
        .optional(),
      limit: z.coerce.number().int().min(1).max(100).default(50),
    })
    .parse(Object.fromEntries(new URL(request.url).searchParams));
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("signals")
    .select(
      "id,strategy_id,pair_id,timeframe,direction,status,confidence,confidence_method,entry_low,entry_high,stop_loss,take_profit,rationale,invalidation,data_time,created_at,expires_at",
    )
    .order("created_at", { ascending: false })
    .limit(parsed.limit);
  if (parsed.pairId) query = query.eq("pair_id", parsed.pairId);
  if (parsed.status) query = query.eq("status", parsed.status);
  const { data, error } = await query;
  databaseResult(data, error, "Signal feed is unavailable.");
  return success(data ?? [], id);
});
