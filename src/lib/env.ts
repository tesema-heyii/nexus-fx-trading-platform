import "server-only";
import { z } from "zod";
import { AppError } from "@/lib/errors";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional().or(z.literal("")),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional().or(z.literal("")),
  MARKET_DATA_PROVIDER: z
    .enum(["twelve-data", "alpha-vantage"])
    .optional()
    .or(z.literal("")),
  TWELVE_DATA_API_KEY: z.string().optional(),
  ALPHA_VANTAGE_API_KEY: z.string().optional(),
  OLLAMA_BASE_URL: z.string().url().default("http://127.0.0.1:11434"),
  OLLAMA_MODEL: z.string().optional(),
  CRON_SECRET: z.string().optional(),
});

export function getServerEnv() {
  return serverEnvSchema.parse(process.env);
}

export function getSupabasePublicEnv() {
  const env = getServerEnv();
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new AppError(
      "PROVIDER_UNAVAILABLE",
      "Supabase is not configured.",
      503,
    );
  }
  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function getSupabaseAdminEnv() {
  const env = getServerEnv();
  const { url, anonKey } = getSupabasePublicEnv();
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new AppError(
      "PROVIDER_UNAVAILABLE",
      "Privileged database operations are not configured.",
      503,
    );
  }
  return { url, anonKey, serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY };
}
