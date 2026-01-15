import type { Request, Response, NextFunction } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import { prisma } from "./prisma.js";

export type AuthUser = {
  id: string;
  email: string;
  role: string;
};

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";
const COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "access_token";

export function signAccessToken(payload: AuthUser) {
  // @types/jsonwebtoken v9 expects ms.StringValue, not a plain string.
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "12h") as SignOptions["expiresIn"];
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function getToken(req: Request): string | null {
  const cookieToken = (req as any).cookies?.[COOKIE_NAME];
  if (cookieToken) return cookieToken;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith("Bearer ")) return auth.slice("Bearer ".length);
  return null;
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = getToken(req);
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    // ensure user still exists
    const user = await prisma.staffUser.findUnique({ where: { id: decoded.id } });
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    (res.locals as any).authUser = { id: user.id, email: user.email, role: user.role };
    return next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

export function requireRole(roles: Array<string>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (res.locals as any).authUser as AuthUser | undefined;
    if (!user) return res.status(401).json({ error: "Unauthorized" });
    if (!roles.includes(user.role)) return res.status(403).json({ error: "Forbidden" });
    return next();
  };
}

export function setAuthCookie(res: Response, token: string) {
  const isProd = (process.env.NODE_ENV ?? "development") === "production";
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}
