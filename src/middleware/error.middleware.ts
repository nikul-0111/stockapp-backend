import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { env } from "../config/env";

// Centralised error handler - every thrown ApiError (or unexpected error)
// passed to next() lands here and gets turned into a consistent JSON shape.
export function errorMiddleware(
  err: Error | ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const isApiError = err instanceof ApiError;
  const statusCode = isApiError ? err.statusCode : 500;
  const message = isApiError ? err.message : "Something went wrong on our end";

  if (!isApiError) {
    // Unexpected errors are logged in full server-side, but never leaked to the client.
    console.error("[unhandled error]", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.nodeEnv === "development" && !isApiError ? { stack: err.stack } : {}),
  });
}
