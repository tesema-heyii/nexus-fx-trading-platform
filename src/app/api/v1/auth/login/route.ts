import { z } from "zod";
import { AppError } from "@/lib/errors";
import { readJson, route, success } from "@/lib/http";
import { enforceRateLimit, requestAddress } from "@/lib/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const POST = route(async (request, id) => {
  enforceRateLimit(`login:${requestAddress(request)}`, 8, 60_000);
  const input = await readJson(request, schema);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(input);
  if (error || !data.user)
    throw new AppError(
      "UNAUTHENTICATED",
      "Email or password is incorrect.",
      401,
    );
  return success({ user: { id: data.user.id, email: data.user.email } }, id);
});
