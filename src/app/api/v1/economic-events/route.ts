import { z } from "zod";
import { databaseResult } from "@/lib/database";
import { route, success } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z
  .object({
    from: z.string().datetime({ offset: true }).optional(),
    to: z.string().datetime({ offset: true }).optional(),
    currency: z
      .string()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    limit: z.coerce.number().int().min(1).max(200).default(100),
  })
  .refine(
    (value) =>
      !value.from || !value.to || new Date(value.to) > new Date(value.from),
    "to must follow from",
  );

export const GET = route(async (request, id) => {
  const query = schema.parse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  const supabase = await createSupabaseServerClient();
  let builder = supabase
    .from("economic_events")
    .select(
      "id,currency,event_name,impact,event_time,actual,forecast,previous,provider,received_at",
    )
    .order("event_time")
    .limit(query.limit);
  if (query.from) builder = builder.gte("event_time", query.from);
  if (query.to) builder = builder.lte("event_time", query.to);
  if (query.currency) builder = builder.eq("currency", query.currency);
  const { data, error } = await builder;
  databaseResult(data, error, "Economic calendar data is unavailable.");
  return success(data ?? [], id);
});
