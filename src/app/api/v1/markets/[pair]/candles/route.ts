import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const querySchema = z
  .object({
    timeframe: z
      .enum(["1m", "5m", "15m", "30m", "1h", "4h", "1d", "1w"])
      .default("1h"),
    from: z.string().datetime({ offset: true }).optional(),
    to: z.string().datetime({ offset: true }).optional(),
    limit: z.coerce.number().int().min(1).max(500).default(300),
  })
  .refine(
    (value) =>
      !value.from || !value.to || new Date(value.to) > new Date(value.from),
    "to must follow from",
  );

export async function GET(
  request: Request,
  context: { params: Promise<{ pair: string }> },
) {
  return route(async (req, id) => {
    await requireUser();
    const { pair: rawPair } = await context.params;
    const pair = rawPair.replace("-", "/").toUpperCase();
    if (!/^[A-Z]{3}\/[A-Z]{3}$/.test(pair))
      throw new AppError("VALIDATION_ERROR", "Currency pair is invalid.", 400);
    const url = new URL(req.url);
    const query = querySchema.parse(Object.fromEntries(url.searchParams));
    if (
      query.from &&
      query.to &&
      new Date(query.to).getTime() - new Date(query.from).getTime() >
        90 * 86_400_000
    ) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Candle range cannot exceed 90 days.",
        400,
      );
    }
    const supabase = await createSupabaseServerClient();
    const { data: pairRow, error: pairError } = await supabase
      .from("currency_pairs")
      .select("id")
      .eq("symbol", pair)
      .maybeSingle();
    databaseResult(pairRow, pairError);
    if (!pairRow)
      throw new AppError("NOT_FOUND", "Currency pair was not found.", 404);
    let q = supabase
      .from("market_candles")
      .select(
        "pair_id,timeframe,open_time,close_time,open,high,low,close,volume,provider,received_at",
      )
      .eq("pair_id", pairRow.id)
      .eq("timeframe", query.timeframe)
      .order("open_time", { ascending: false })
      .limit(query.limit);
    if (query.from) q = q.gte("open_time", query.from);
    if (query.to) q = q.lte("open_time", query.to);
    const { data, error } = await q;
    databaseResult(data, error, "Candle data is unavailable.");
    return success((data ?? []).reverse(), id);
  })(request);
}
