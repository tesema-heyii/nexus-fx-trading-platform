import "server-only";
import { AppError } from "@/lib/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function writeAuditLog(input: {
  actorId: string;
  action: string;
  objectType: string;
  objectId?: string;
  requestId: string;
  metadata?: Record<string, string | number | boolean | null>;
}) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("audit_logs").insert({
    actor_id: input.actorId,
    action: input.action,
    object_type: input.objectType,
    object_id: input.objectId ?? null,
    request_id: input.requestId,
    metadata: input.metadata ?? {},
  });
  if (error)
    throw new AppError(
      "PROVIDER_UNAVAILABLE",
      "Audit log could not be persisted.",
      503,
    );
}
