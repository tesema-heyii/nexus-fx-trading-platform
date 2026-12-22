import { z } from "zod";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({ password: z.string().min(10).max(128) });

export const POST = route(async (request, id) => {
  await requireUser();
  const { password } = await readJson(request, schema);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error)
    throw new AppError(
      "VALIDATION_ERROR",
      "Password update could not be completed.",
      400,
    );
  return success({ updated: true }, id);
});
