import type { Request, Response, NextFunction } from "express";
import { randomBytes } from "crypto";

const CSRF_COOKIE = process.env.CSRF_COOKIE_NAME ?? "csrf_token";

export function ensureCsrfCookie(req: Request, res: Response, next: NextFunction) {
  const existing = (req as any).cookies?.[CSRF_COOKIE];
  if (!existing) {
    const token = randomBytes(24).toString("hex");
    // Not httpOnly: frontend must read it
    res.cookie(CSRF_COOKIE, token, { httpOnly: false, sameSite: "lax", path: "/" });
  }
  next();
}

export function requireCsrf(req: Request, res: Response, next: NextFunction) {
  const cookie = (req as any).cookies?.[CSRF_COOKIE];
  const header = req.headers["x-csrf-token"];
  if (!cookie || !header || String(header) !== String(cookie)) {
    return res.status(403).json({ error: "CSRF token invalid" });
  }
  next();
}

export function clearCsrfCookie(res: Response) {
  res.clearCookie(CSRF_COOKIE, { path: "/" });
}
