import { route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const POST = route(async (_request, id) => {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error("Sign out failed.");
  return success({ signedOut: true }, id);
});
