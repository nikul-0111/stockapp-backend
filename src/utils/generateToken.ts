import jwt from "jsonwebtoken";
import { Response } from "express";
import { env } from "../config/env";
import { JwtPayload } from "../types";

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
}

// Sets the auth token as an httpOnly cookie (safer than localStorage on the
// client) while still returning the token in the body for clients that
// prefer header-based auth (e.g. a future mobile app).
export function attachAuthCookie(res: Response, token: string): void {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}
