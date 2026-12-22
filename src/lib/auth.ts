import "server-only";

import type { User } from "@supabase/supabase-js";
import { AppError } from "@/lib/errors";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCurrentUser(): Promise<User | null> {
  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    throw new AppError(
      "PROVIDER_UNAVAILABLE",
      "Authentication service is unavailable.",
      503,
    );
  }
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    if ((error.status ?? 0) >= 500 || error.name.includes("Retryable")) {
      throw new AppError(
        "PROVIDER_UNAVAILABLE",
        "Authentication service is unavailable.",
        503,
      );
    }
    return null;
  }
  return data.user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new AppError("UNAUTHENTICATED", "Sign in to continue.", 401);
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data: assignments, error: assignmentError } = await supabase
    .from("profile_roles")
    .select("role_id")
    .eq("profile_id", user.id);
  if (assignmentError)
    throw new AppError(
      "INTERNAL_ERROR",
      "Authorization could not be verified.",
      500,
    );
  if (!assignments?.length)
    throw new AppError("FORBIDDEN", "Administrator access is required.", 403);
  const { data: roles, error: roleError } = await supabase
    .from("roles")
    .select("name")
    .in(
      "id",
      assignments.map((role) => role.role_id),
    );
  if (roleError)
    throw new AppError(
      "INTERNAL_ERROR",
      "Authorization could not be verified.",
      500,
    );
  if (!roles?.some((role) => role.name === "admin")) {
    throw new AppError("FORBIDDEN", "Administrator access is required.", 403);
  }
  return user;
}
