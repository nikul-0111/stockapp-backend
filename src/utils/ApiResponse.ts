import { Response } from "express";

// Wraps every successful response in a consistent envelope so the frontend's
// axios layer can rely on `{ success, message, data }` shape everywhere.
export function sendResponse<T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T
) {
  return res.status(statusCode).json({
    success: true,
    message,
    data: data ?? null,
  });
}
