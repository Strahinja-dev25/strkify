import jwt from "jsonwebtoken";
import { Response } from "express";
import { Role } from "../generated/prisma/enums";

export interface AuthTokenPayload {
    userId: string;
    role: Role;
}

export const AUTH_COOKIE_NAME = "strkify_token";

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not defined in environment variables");
    }
    return secret;
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  return jwt.verify(token, getJwtSecret()) as AuthTokenPayload;
}

export function setAuthCookie(res: Response, token: string): void {
  const isProd = process.env.NODE_ENV === "production";

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true, // Browser JavaScript NE MOŽE da pročita ovaj kolačić (štiti od XSS napada!)
    secure: isProd, // Na HTTPS internetu je true, na localhost HTTP je false
    sameSite: isProd ? "none" : "lax", // "none" je obavezno u produkciji kad Vercel priča sa Renderom
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dana u milisekundama
  });
}

export function clearAuthCookie(res: Response): void {
  const isProd = process.env.NODE_ENV === "production";

  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
  });
}
