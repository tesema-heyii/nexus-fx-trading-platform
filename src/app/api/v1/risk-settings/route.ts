import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z
  .object({
    accountCurrency: z.string().regex(/^[A-Z]{3}$/),
    riskPerTrade: z.number().positive().max(0.05),
    maxOpenRisk: z.number().positive().max(0.2),
  })
  .refine(
    (value) => value.riskPerTrade <= value.maxOpenRisk,
    "riskPerTrade cannot exceed maxOpenRisk",
  );

export const GET = route(async (_request, id) => {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("risk_settings")
    .select("account_currency,risk_per_trade,max_open_risk,updated_at")
    .eq("user_id", user.id)
    .maybeSingle();
  databaseResult(data, error, "Risk settings are unavailable.");
  if (!data)
    throw new AppError("NOT_FOUND", "Risk settings were not found.", 404);
  return success(data, id);
});

export const PUT = route(async (request, id) => {
  const user = await requireUser();
  const input = await readJson(request, schema);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("risk_settings")
    .upsert({
      user_id: user.id,
      account_currency: input.accountCurrency,
      risk_per_trade: input.riskPerTrade,
      max_open_risk: input.maxOpenRisk,
    })
    .select("account_currency,risk_per_trade,max_open_risk,updated_at")
    .single();
  databaseResult(data, error, "Risk settings could not be saved.");
  return success(data, id);
});
