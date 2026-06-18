import { Request, Response, NextFunction, RequestHandler } from "express";

// Express doesn't catch rejected promises from async route handlers by default.
// Wrapping every controller in this forwards any thrown/rejected error to next(),
// so it lands in the centralised error middleware instead of crashing the process.
export function asyncHandler(fn: RequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
