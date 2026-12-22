import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { databaseResult } from "@/lib/database";
import { readJson, route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const GET = route(async (request, id) => {
  const user = await requireUser();
  const unreadOnly = new URL(request.url).searchParams.get("unread") === "true";
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("notifications")
    .select("id,event_type,title,body,read_at,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (unreadOnly) query = query.is("read_at", null);
  const { data, error } = await query;
  databaseResult(data, error, "Notifications are unavailable.");
  return success(data ?? [], id);
});

export const PATCH = route(async (request, id) => {
  const user = await requireUser();
  const input = await readJson(
    request,
    z.object({
      ids: z.array(z.string().uuid()).max(100).optional(),
      read: z.boolean(),
    }),
  );
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("notifications")
    .update({ read_at: input.read ? new Date().toISOString() : null })
    .eq("user_id", user.id)
    .select("id,read_at");
  if (input.ids) query = query.in("id", input.ids);
  const { data, error } = await query;
  databaseResult(data, error, "Notifications could not be updated.");
  return success({ updated: data?.length ?? 0 }, id);
});
