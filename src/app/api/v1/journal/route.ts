import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { readJson, route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const journalSchema = z
  .object({
    pairId: z.string().uuid().nullable().optional(),
    direction: z.enum(["BUY", "SELL"]).nullable().optional(),
    entryTime: z.string().datetime({ offset: true }).nullable().optional(),
    exitTime: z.string().datetime({ offset: true }).nullable().optional(),
    entryPrice: z.number().positive().finite().nullable().optional(),
    exitPrice: z.number().positive().finite().nullable().optional(),
    quantity: z.number().positive().finite().nullable().optional(),
    pnl: z.number().finite().nullable().optional(),
    notes: z.string().trim().max(12_000).default(""),
    tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  })
  .refine(
    (value) =>
      !value.entryTime ||
      !value.exitTime ||
      new Date(value.exitTime) >= new Date(value.entryTime),
    "exitTime must follow entryTime",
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
    .from("trading_journal")
    .select(
      "id,pair_id,direction,entry_time,exit_time,entry_price,exit_price,quantity,pnl,notes,tags,created_at,updated_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  databaseResult(data, error, "Journal entries are unavailable.");
  return success(data ?? [], id);
});

export const POST = route(async (request, id) => {
  const user = await requireUser();
  const input = await readJson(request, journalSchema);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("trading_journal")
    .insert({
      user_id: user.id,
      pair_id: input.pairId ?? null,
      direction: input.direction ?? null,
      entry_time: input.entryTime ?? null,
      exit_time: input.exitTime ?? null,
      entry_price: input.entryPrice ?? null,
      exit_price: input.exitPrice ?? null,
      quantity: input.quantity ?? null,
      pnl: input.pnl ?? null,
      notes: input.notes,
      tags: input.tags,
    })
    .select(
      "id,pair_id,direction,entry_time,exit_time,entry_price,exit_price,quantity,pnl,notes,tags,created_at",
    )
    .single();
  databaseResult(data, error, "Journal entry could not be created.");
  return success(data, id, 201);
});
