import { randomUUID } from "node:crypto";
import { ZodError, type ZodType } from "zod";
import { AppError } from "@/lib/errors";
import { getServerEnv } from "@/lib/env";
import { enforceRateLimit, requestAddress } from "@/lib/rate-limit";

export function requestId(request: Request) {
  const supplied = request.headers.get("x-request-id");
  return supplied && /^[a-zA-Z0-9._:-]{1,128}$/.test(supplied)
    ? supplied
    : randomUUID();
}

export function success(data: unknown, id: string, status = 200) {
  return Response.json(
    { data, requestId: id },
    { status, headers: { "x-request-id": id, "cache-control": "no-store" } },
  );
}

export function failure(error: unknown, id: string) {
  const known =
    error instanceof AppError
      ? error
      : error instanceof ZodError
        ? new AppError("VALIDATION_ERROR", "Request validation failed.", 400)
        : new AppError("INTERNAL_ERROR", "An unexpected error occurred.", 500);
  const code = known.code;
  return Response.json(
    { error: { code, message: known.message, requestId: id } },
    {
      status: known.status,
      headers: { "x-request-id": id, "cache-control": "no-store" },
    },
  );
}

export async function readJson<T>(
  request: Request,
  schema: ZodType<T>,
): Promise<T> {
  let body: unknown;
  if (Number(request.headers.get("content-length") ?? 0) > 1_048_576)
    throw new AppError("VALIDATION_ERROR", "Request body is too large.", 413);
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 1_048_576)
      throw new AppError("VALIDATION_ERROR", "Request body is too large.", 413);
    body = JSON.parse(raw);
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(
      "VALIDATION_ERROR",
      "A valid JSON request body is required.",
      400,
    );
  }
  return schema.parse(body);
}

export function route(
  handler: (request: Request, id: string) => Promise<Response>,
) {
  return async (request: Request) => {
    const id = requestId(request);
    try {
      enforceRateLimit(`api:${requestAddress(request)}`, 180, 60_000);
      if (!["GET", "HEAD", "OPTIONS"].includes(request.method.toUpperCase())) {
        const origin = request.headers.get("origin");
        const expected = new URL(getServerEnv().NEXT_PUBLIC_APP_URL).origin;
        let originUrl: URL | undefined;
        try {
          if (origin) originUrl = new URL(origin);
        } catch {
          originUrl = undefined;
        }
        if (!originUrl || originUrl.origin !== expected)
          throw new AppError(
            "FORBIDDEN",
            "Request origin is not allowed.",
            403,
          );
      }
      return await handler(request, id);
    } catch (error) {
      return failure(error, id);
    }
  };
}
