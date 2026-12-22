import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return route(async (_request, id) => {
    const user = await requireUser();
    const { id: backtestId } = await context.params;
    if (!z.string().uuid().safeParse(backtestId).success)
      throw new AppError("NOT_FOUND", "Backtest was not found.", 404);
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("backtests")
      .select(
        "id,strategy_id,pair_id,timeframe,status,config,range_start,range_end,costs,metrics,error_code,created_at,updated_at",
      )
      .eq("id", backtestId)
      .eq("user_id", user.id)
      .maybeSingle();
    databaseResult(data, error, "Backtest is unavailable.");
    if (!data) throw new AppError("NOT_FOUND", "Backtest was not found.", 404);
    const { data: trades, error: tradeError } = await supabase
      .from("backtest_trades")
      .select(
        "direction,entry_time,exit_time,entry_price,exit_price,quantity,costs,pnl",
      )
      .eq("backtest_id", backtestId)
      .order("entry_time")
      .limit(5000);
    databaseResult(trades, tradeError, "Backtest trades are unavailable.");
    return success({ ...data, trades: trades ?? [] }, id);
  })(request);
}
