import { z } from "zod";
import { getServerEnv } from "@/lib/env";
import { readJson, route, success } from "@/lib/http";
import { AppError } from "@/lib/errors";
import { enforceRateLimit, requestAddress } from "@/lib/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  password: z.string().min(10).max(128),
  displayName: z.string().trim().min(1).max(80),
});

export const POST = route(async (request, id) => {
  enforceRateLimit(`register:${requestAddress(request)}`, 5, 60_000);
  const input = await readJson(request, schema);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { display_name: input.displayName },
      emailRedirectTo: `${getServerEnv().NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });
  if (error)
    throw new AppError(
      "PROVIDER_UNAVAILABLE",
      "Registration could not be completed.",
      503,
    );
  return success(
    { userId: data.user?.id ?? null, emailConfirmationRequired: !data.session },
    id,
    201,
  );
});
