import type { Request, Response, NextFunction } from "express";
import { prisma } from "./prisma.js";

export function audit(action: string, entity?: string, entityId?: string, meta?: any) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (res.locals as any).authUser as { id: string } | undefined;
    try {
      await prisma.auditLog.create({
        data: {
          actorId: user?.id ?? null,
          action,
          entity,
          entityId,
          meta: meta ?? null,
          ip: req.ip,
          userAgent: req.headers["user-agent"] ?? null,
        },
      });
    } catch {
      // don't block request
    }
    next();
  };
}
