import { AppError } from "@/lib/errors";

export function databaseResult<T>(
  data: T,
  error: { code?: string } | null,
  message = "Database operation is unavailable.",
): T {
  if (error) {
    if (error.code === "23505")
      throw new AppError(
        "VALIDATION_ERROR",
        "A record with those values already exists.",
        409,
      );
    if (
      error.code === "23503" ||
      error.code === "23514" ||
      error.code === "22P02"
    ) {
      throw new AppError(
        "VALIDATION_ERROR",
        "The request contains invalid data.",
        400,
      );
    }
    throw new AppError("PROVIDER_UNAVAILABLE", message, 503);
  }
  return data;
}
