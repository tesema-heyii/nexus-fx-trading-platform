import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const patchSchema = z
  .object({
    notes: z.string().trim().max(12_000).optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
    exitTime: z.string().datetime({ offset: true }).nullable().optional(),
    exitPrice: z.number().positive().finite().nullable().optional(),
    pnl: z.number().finite().nullable().optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required",
  );

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return route(async (req, requestId) => {
    const user = await requireUser();
    const { id } = await context.params;
    if (!z.string().uuid().safeParse(id).success)
      throw new AppError("NOT_FOUND", "Journal entry was not found.", 404);
    const input = await readJson(req, patchSchema);
    const update = {
      ...("notes" in input ? { notes: input.notes } : {}),
      ...("tags" in input ? { tags: input.tags } : {}),
      ...("exitTime" in input ? { exit_time: input.exitTime } : {}),
      ...("exitPrice" in input ? { exit_price: input.exitPrice } : {}),
      ...("pnl" in input ? { pnl: input.pnl } : {}),
    };
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("trading_journal")
      .update(update)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id,notes,tags,exit_time,exit_price,pnl,updated_at")
      .maybeSingle();
    databaseResult(data, error, "Journal entry could not be updated.");
    if (!data)
      throw new AppError("NOT_FOUND", "Journal entry was not found.", 404);
    return success(data, requestId);
  })(request);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return route(async (_req, requestId) => {
    const user = await requireUser();
    const { id } = await context.params;
    if (!z.string().uuid().safeParse(id).success)
      throw new AppError("NOT_FOUND", "Journal entry was not found.", 404);
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("trading_journal")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    databaseResult(data, error, "Journal entry could not be deleted.");
    if (!data)
      throw new AppError("NOT_FOUND", "Journal entry was not found.", 404);
    return success({ deleted: true }, requestId);
  })(request);
}
