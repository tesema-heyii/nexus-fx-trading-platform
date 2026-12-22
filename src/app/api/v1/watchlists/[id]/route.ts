import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const idSchema = z.string().uuid();
const updateSchema = z.object({ name: z.string().trim().min(1).max(80) });

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return route(async (req, requestId) => {
    const user = await requireUser();
    const { id } = await context.params;
    if (!idSchema.safeParse(id).success)
      throw new AppError("NOT_FOUND", "Watchlist was not found.", 404);
    const input = await readJson(req, updateSchema);
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("watchlists")
      .update({ name: input.name })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id,name,updated_at")
      .maybeSingle();
    databaseResult(data, error, "Watchlist could not be updated.");
    if (!data) throw new AppError("NOT_FOUND", "Watchlist was not found.", 404);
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
    if (!idSchema.safeParse(id).success)
      throw new AppError("NOT_FOUND", "Watchlist was not found.", 404);
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("watchlists")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    databaseResult(data, error, "Watchlist could not be deleted.");
    if (!data) throw new AppError("NOT_FOUND", "Watchlist was not found.", 404);
    return success({ deleted: true }, requestId);
  })(request);
}
