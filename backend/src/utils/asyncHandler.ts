import type { RequestHandler } from "express";

/**
 * Tiny wrapper to avoid repetitive try/catch in async Express handlers,
 * while keeping proper Request/Response typing (noImplicitAny friendly).
 */
export const asyncHandler = (fn: RequestHandler): RequestHandler => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
