import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const createSchema = z.object({
  name: z.string().trim().min(1).max(80),
  symbols: z
    .array(z.string().regex(/^[A-Z]{3}\/[A-Z]{3}$/))
    .max(20)
    .default([]),
});

export const GET = route(async (_request, id) => {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("watchlists")
    .select("id,name,created_at,updated_at")
    .eq("user_id", user.id)
    .order("created_at");
  databaseResult(data, error, "Watchlists are unavailable.");
  const result = [];
  for (const list of data ?? []) {
    const { data: items, error: itemError } = await supabase
      .from("watchlist_items")
      .select("pair_id,position,created_at")
      .eq("watchlist_id", list.id)
      .order("position");
    databaseResult(items, itemError, "Watchlist items are unavailable.");
    result.push({ ...list, items: items ?? [] });
  }
  return success(result, id);
});

export const POST = route(async (request, id) => {
  const user = await requireUser();
  const input = await readJson(request, createSchema);
  const supabase = await createSupabaseServerClient();
  const { data: list, error } = await supabase
    .from("watchlists")
    .insert({ user_id: user.id, name: input.name })
    .select("id,name,created_at")
    .single();
  databaseResult(list, error, "Watchlist could not be created.");
  if (!list)
    throw new AppError(
      "INTERNAL_ERROR",
      "Watchlist could not be created.",
      500,
    );
  if (input.symbols.length) {
    const { data: pairs, error: pairError } = await supabase
      .from("currency_pairs")
      .select("id,symbol")
      .in("symbol", [...new Set(input.symbols)]);
    databaseResult(pairs, pairError, "Currency pairs are unavailable.");
    if ((pairs?.length ?? 0) !== new Set(input.symbols).size) {
      await supabase.from("watchlists").delete().eq("id", list.id);
      throw new AppError(
        "VALIDATION_ERROR",
        "One or more currency pairs are unsupported.",
        400,
      );
    }
    const { error: itemError } = await supabase.from("watchlist_items").insert(
      (pairs ?? []).map((pair, position) => ({
        watchlist_id: list.id,
        pair_id: pair.id,
        position,
      })),
    );
    if (itemError) {
      await supabase.from("watchlists").delete().eq("id", list.id);
      databaseResult(null, itemError, "Watchlist items could not be created.");
    }
  }
  return success(list, id, 201);
});
