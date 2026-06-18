import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { JwtPayload, UserRole } from "../types";

// Augment Express's Request so controllers get typed access to req.user
// instead of casting `any` everywhere.
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const requireAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const headerToken = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.split(" ")[1]
    : undefined;
  const cookieToken = req.cookies?.[env.cookieName];
  const token = headerToken ?? cookieToken;

  if (!token) {
    throw ApiError.unauthorized("You must be logged in to do this");
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
    req.user = decoded;
    next();
  } catch {
    throw ApiError.unauthorized("Session expired, please log in again");
  }
});

// Usage: router.post('/products', requireAuth, requireRole('admin'), ...)
export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw ApiError.forbidden("You don't have permission to do this");
    }
    next();
  };
}
