import { z } from "zod";
import { getServerEnv } from "@/lib/env";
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
});

export const POST = route(async (request, id) => {
  enforceRateLimit(`recovery:${requestAddress(request)}`, 4, 60_000);
  const { email } = await readJson(request, schema);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${getServerEnv().NEXT_PUBLIC_APP_URL}/auth/callback?flow=recovery`,
  });
  if (error) throw new Error("Password recovery is temporarily unavailable.");
  return success(
    {
      message:
        "If the account exists, password recovery instructions will be sent.",
    },
    id,
  );
});
