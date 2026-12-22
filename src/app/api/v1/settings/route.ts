import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const GET = route(async (_request, id) => {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id,display_name,timezone,created_at,updated_at")
    .eq("id", user.id)
    .maybeSingle();
  databaseResult(data, error, "Profile settings are unavailable.");
  if (!data) throw new AppError("NOT_FOUND", "Profile was not found.", 404);
  return success(data, id);
});

export const PATCH = route(async (request, id) => {
  const user = await requireUser();
  const input = await readJson(
    request,
    z
      .object({
        displayName: z.string().trim().min(1).max(80).optional(),
        timezone: z.string().trim().min(1).max(64).optional(),
      })
      .refine(
        (value) => Object.keys(value).length > 0,
        "At least one field is required",
      ),
  );
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...(input.displayName !== undefined
        ? { display_name: input.displayName }
        : {}),
      ...(input.timezone !== undefined ? { timezone: input.timezone } : {}),
    })
    .eq("id", user.id)
    .select("id,display_name,timezone,updated_at")
    .maybeSingle();
  databaseResult(data, error, "Profile settings could not be saved.");
  if (!data) throw new AppError("NOT_FOUND", "Profile was not found.", 404);
  return success(data, id);
});
