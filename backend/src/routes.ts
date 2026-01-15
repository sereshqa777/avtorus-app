import { Router } from "express";
import { z } from "zod";
import { prisma } from "./utils/prisma.js";
import { asyncHandler } from "./utils/asyncHandler.js";
import { encryptPII } from "./utils/crypto.js";
import { publishLeadCreated } from "./utils/rabbit.js";
import { cacheGet, cacheSet } from "./utils/redis.js";
import bcrypt from "bcryptjs";
import { signAccessToken, setAuthCookie, clearAuthCookie, requireAuth, requireRole } from "./utils/auth.js";
import { ensureCsrfCookie, requireCsrf, clearCsrfCookie } from "./utils/csrf.js";
import { audit } from "./utils/audit.js";

export const router = Router();

/**
 * Auth (staff)
 */
router.get(
  "/auth/me",
  ensureCsrfCookie,
  requireAuth,
  asyncHandler(async (_req, res) => {
    res.json({ user: (res.locals as any).authUser });
  })
);

router.post(
  "/auth/login",
  ensureCsrfCookie,
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        email: z.string().email(),
        password: z.string().min(6)
      })
      .parse(req.body);

    const user = await prisma.staffUser.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = signAccessToken({ id: user.id, email: user.email, role: user.role });
    setAuthCookie(res, token);

    res.json({ ok: true, user: { id: user.id, email: user.email, role: user.role } });
  })
);

router.post(
  "/auth/logout",
  asyncHandler(async (_req, res) => {
    clearAuthCookie(res);
    clearCsrfCookie(res);
    res.json({ ok: true });
  })
);


/**
 * GET /catalog/models?brand=&bodyType=&priceMin=&priceMax=&page=&pageSize=
 */
router.get(
  "/catalog/models",
  asyncHandler(async (req, res) => {
    const q = z.object({
      brand: z.string().optional(),
      bodyType: z.string().optional(),
      priceMin: z.string().optional(),
      priceMax: z.string().optional(),
      page: z.string().optional(),
      pageSize: z.string().optional()
    }).parse(req.query);

    const page = Math.max(1, Number(q.page ?? 1));
    const pageSize = Math.min(50, Math.max(1, Number(q.pageSize ?? 12)));

    const where: any = {};
    if (q.brand) where.brand = { equals: q.brand, mode: "insensitive" };
    if (q.bodyType) where.bodyType = q.bodyType;
    if (q.priceMin || q.priceMax) {
      where.basePrice = {};
      if (q.priceMin) where.basePrice.gte = Number(q.priceMin);
      if (q.priceMax) where.basePrice.lte = Number(q.priceMax);
    }

    const [items, total] = await Promise.all([
      prisma.carModel.findMany({
        where,
        orderBy: [{ brand: "asc" }, { name: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          brand: true,
          name: true,
          bodyType: true,
          basePrice: true,
          powerHp: true,
          drive: true,
          fuel: true,
          imageUrl: true
        }
      }),
      prisma.carModel.count({ where })
    ]);

    res.json({ page, pageSize, total, items });
  })
);

/**
 * GET /catalog/models/:id
 */
router.get(
  "/catalog/models/:id",
  asyncHandler(async (req, res) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);

    const cacheKey = `model:${id}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json(JSON.parse(cached));

    const model = await prisma.carModel.findUnique({
      where: { id },
      include: {
        trims: {
          where: { isActive: true },
          orderBy: { priceDelta: "asc" },
          select: { id: true, name: true, priceDelta: true }
        }
      }
    });

    if (!model) return res.status(404).json({ error: "Model not found" });

    await cacheSet(cacheKey, JSON.stringify(model), 60);
    res.json(model);
  })
);

/**
 * GET /configurator/:trimId/options
 * Returns options grouped by category + incompatibilities
 */
router.get(
  "/configurator/:trimId/options",
  asyncHandler(async (req, res) => {
    const { trimId } = z.object({ trimId: z.string() }).parse(req.params);

    const options = await prisma.option.findMany({
      where: { trimId },
      orderBy: [{ category: "asc" }, { price: "asc" }]
    });

    const inc = await prisma.optionIncompatibility.findMany({
      where: {
        OR: [{ optionA: { trimId } }, { optionB: { trimId } }]
      },
      select: { optionAId: true, optionBId: true }
    });

    const byCategory: Record<string, any[]> = {};
    for (const o of options) {
      byCategory[o.category] ||= [];
      byCategory[o.category].push(o);
    }

    res.json({ trimId, categories: byCategory, incompatibilities: inc });
  })
);

/**
 * POST /configurator/calculate
 * body: { modelId, trimId, optionIds: string[] }
 */
router.post(
  "/configurator/calculate",
  asyncHandler(async (req, res) => {
    const body = z.object({
      modelId: z.string(),
      trimId: z.string(),
      optionIds: z.array(z.string()).default([])
    }).parse(req.body);

    const [model, trim] = await Promise.all([
      prisma.carModel.findUnique({ where: { id: body.modelId } }),
      prisma.trim.findUnique({ where: { id: body.trimId } })
    ]);
    if (!model || !trim || trim.modelId !== model.id) {
      return res.status(400).json({ error: "Invalid model/trim" });
    }

    const opts = await prisma.option.findMany({
      where: { id: { in: body.optionIds }, trimId: body.trimId }
    });

    // Incompatibility check
    const inc = await prisma.optionIncompatibility.findMany({
      where: {
        OR: [
          { optionAId: { in: body.optionIds }, optionBId: { in: body.optionIds } },
          { optionBId: { in: body.optionIds }, optionAId: { in: body.optionIds } }
        ]
      },
      select: { optionAId: true, optionBId: true }
    });

    const invalidPairs = inc.filter(p => body.optionIds.includes(p.optionAId) && body.optionIds.includes(p.optionBId));
    const isValid = invalidPairs.length === 0;

    const base = model.basePrice + trim.priceDelta;
    const optionsSum = opts.reduce((s, o) => s + o.price, 0);

    // Example business rule: if PKG_COMFORT selected, discount some steering wheel heating (not in seed) — placeholder
    const total = base + optionsSum;

    res.json({
      modelId: model.id,
      trimId: trim.id,
      base,
      optionsSum,
      total,
      isValid,
      invalidPairs
    });
  })
);

/**
 * POST /leads/test-drive
 * body: { name, phone, modelId?, trimId?, config? }
 */
router.post(
  "/leads/test-drive",
  asyncHandler(async (req, res) => {
    const body = z.object({
      name: z.string().min(2).max(80),
      phone: z.string().min(6).max(30),
      modelId: z.string().optional(),
      trimId: z.string().optional(),
      config: z.any().optional()
    }).parse(req.body);

    const lead = await prisma.lead.create({
      data: {
        type: "test-drive",
        nameEnc: encryptPII(body.name),
        phoneEnc: encryptPII(body.phone),
        modelId: body.modelId,
        trimId: body.trimId,
        configJson: body.config ?? undefined
      },
      select: { id: true, createdAt: true }
    });

    // publish event (best-effort)
    publishLeadCreated({ id: lead.id, type: "test-drive", createdAt: lead.createdAt.toISOString() }).catch(() => {});

    res.status(201).json({ ok: true, leadId: lead.id });
  })
);

/**
 * POST /finance/credit-calc
 * body: { price, downPayment, termMonths, annualRate? }
 */
router.post(
  "/finance/credit-calc",
  asyncHandler(async (req, res) => {
    const body = z.object({
      price: z.number().int().positive(),
      downPayment: z.number().int().min(0),
      termMonths: z.number().int().min(6).max(84),
      annualRate: z.number().min(0).max(100).optional()
    }).parse(req.body);

    const amount = Math.max(0, body.price - body.downPayment);
    const rate = (body.annualRate ?? 14.9) / 100 / 12;
    const n = body.termMonths;
    const monthly = rate === 0 ? Math.round(amount / n) : Math.round((amount * rate) / (1 - Math.pow(1 + rate, -n)));

    const quote = await prisma.creditQuote.create({
      data: { amount, termMonths: n, rate: (body.annualRate ?? 14.9), monthly },
      select: { id: true, amount: true, termMonths: true, rate: true, monthly: true }
    });

    res.json(quote);
  })
);


/**
 * Admin API (staff only)
 * All state-changing requests require CSRF header: x-csrf-token (must match csrf_token cookie)
 */
const admin = Router();
admin.use(requireAuth);
admin.use(ensureCsrfCookie);

admin.get(
  "/audit",
  requireRole(["ADMIN"]),
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const pageSize = Math.min(Number(req.query.pageSize ?? 20), 100);
    const skip = (page - 1) * pageSize;

    const [total, items] = await Promise.all([
      prisma.auditLog.count(),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        include: { actor: true }
      })
    ]);

    res.json({ page, pageSize, total, items });
  })
);

// Car models
admin.get(
  "/models",
  asyncHandler(async (_req, res) => {
    const items = await prisma.carModel.findMany({ orderBy: { createdAt: "desc" } });
    res.json({ items });
  })
);

admin.post(
  "/models",
  requireCsrf,
  audit("admin.model.create", "CarModel"),
  asyncHandler(async (req, res) => {
    const body = z.object({
      brand: z.string().min(1),
      name: z.string().min(1),
      bodyType: z.string().min(1),
      basePrice: z.number().int().nonnegative(),
      powerHp: z.number().int().nonnegative(),
      drive: z.string().min(1),
      fuel: z.string().min(1),
      imageUrl: z.string().url().optional().nullable()
    }).parse(req.body);

    const model = await prisma.carModel.create({
      data: {
        brand: body.brand,
        name: body.name,
        bodyType: body.bodyType as any,
        basePrice: body.basePrice,
        powerHp: body.powerHp,
        drive: body.drive,
        fuel: body.fuel,
        imageUrl: body.imageUrl ?? null
      }
    });
    res.status(201).json({ model });
  })
);

admin.put(
  "/models/:id",
  requireCsrf,
  audit("admin.model.update", "CarModel"),
  asyncHandler(async (req, res) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const body = z.object({
      brand: z.string().min(1),
      name: z.string().min(1),
      bodyType: z.string().min(1),
      basePrice: z.number().int().nonnegative(),
      powerHp: z.number().int().nonnegative(),
      drive: z.string().min(1),
      fuel: z.string().min(1),
      imageUrl: z.string().url().optional().nullable()
    }).parse(req.body);

    const model = await prisma.carModel.update({
      where: { id },
      data: {
        brand: body.brand,
        name: body.name,
        bodyType: body.bodyType as any,
        basePrice: body.basePrice,
        powerHp: body.powerHp,
        drive: body.drive,
        fuel: body.fuel,
        imageUrl: body.imageUrl ?? null
      }
    });
    res.json({ model });
  })
);

admin.delete(
  "/models/:id",
  requireCsrf,
  requireRole(["ADMIN"]),
  audit("admin.model.delete", "CarModel"),
  asyncHandler(async (req, res) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    await prisma.carModel.delete({ where: { id } });
    res.json({ ok: true });
  })
);

// Trims
admin.get(
  "/models/:modelId/trims",
  asyncHandler(async (req, res) => {
    const { modelId } = z.object({ modelId: z.string() }).parse(req.params);
    const items = await prisma.trim.findMany({ where: { modelId }, orderBy: { createdAt: "desc" } });
    res.json({ items });
  })
);

admin.post(
  "/models/:modelId/trims",
  requireCsrf,
  audit("admin.trim.create", "Trim"),
  asyncHandler(async (req, res) => {
    const { modelId } = z.object({ modelId: z.string() }).parse(req.params);
    const body = z.object({
      name: z.string().min(1),
      priceDelta: z.number().int()
    }).parse(req.body);

    const trim = await prisma.trim.create({ data: { modelId, name: body.name, priceDelta: body.priceDelta } });
    res.status(201).json({ trim });
  })
);

admin.put(
  "/trims/:id",
  requireCsrf,
  audit("admin.trim.update", "Trim"),
  asyncHandler(async (req, res) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const body = z.object({
      name: z.string().min(1),
      priceDelta: z.number().int()
    }).parse(req.body);

    const trim = await prisma.trim.update({ where: { id }, data: { name: body.name, priceDelta: body.priceDelta } });
    res.json({ trim });
  })
);

admin.delete(
  "/trims/:id",
  requireCsrf,
  requireRole(["ADMIN"]),
  audit("admin.trim.delete", "Trim"),
  asyncHandler(async (req, res) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    await prisma.trim.delete({ where: { id } });
    res.json({ ok: true });
  })
);

// Options
admin.get(
  "/trims/:trimId/options",
  asyncHandler(async (req, res) => {
    const { trimId } = z.object({ trimId: z.string() }).parse(req.params);
    const items = await prisma.option.findMany({ where: { trimId }, orderBy: { createdAt: "desc" } });
    res.json({ items });
  })
);

admin.post(
  "/trims/:trimId/options",
  requireCsrf,
  audit("admin.option.create", "Option"),
  asyncHandler(async (req, res) => {
    const { trimId } = z.object({ trimId: z.string() }).parse(req.params);
    const body = z.object({
      code: z.string().min(1),
      name: z.string().min(1),
      price: z.number().int(),
      category: z.string().min(1),
      isDefault: z.boolean().optional()
    }).parse(req.body);

    const option = await prisma.option.create({
      data: {
        trimId,
        code: body.code,
        name: body.name,
        price: body.price,
        category: body.category,
        isDefault: body.isDefault ?? false
      }
    });
    res.status(201).json({ option });
  })
);

admin.put(
  "/options/:id",
  requireCsrf,
  audit("admin.option.update", "Option"),
  asyncHandler(async (req, res) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const body = z.object({
      code: z.string().min(1),
      name: z.string().min(1),
      price: z.number().int(),
      category: z.string().min(1),
      isDefault: z.boolean().optional()
    }).parse(req.body);

    const option = await prisma.option.update({
      where: { id },
      data: {
        code: body.code,
        name: body.name,
        price: body.price,
        category: body.category,
        isDefault: body.isDefault ?? false
      }
    });
    res.json({ option });
  })
);

admin.delete(
  "/options/:id",
  requireCsrf,
  requireRole(["ADMIN"]),
  audit("admin.option.delete", "Option"),
  asyncHandler(async (req, res) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    await prisma.option.delete({ where: { id } });
    res.json({ ok: true });
  })
);

// Incompatibilities
admin.get(
  "/trims/:trimId/incompatibilities",
  asyncHandler(async (req, res) => {
    const { trimId } = z.object({ trimId: z.string() }).parse(req.params);
    const items = await prisma.optionIncompatibility.findMany({
      where: { trimId },
      include: { optionA: true, optionB: true },
      orderBy: { createdAt: "desc" }
    });
    res.json({ items });
  })
);

admin.post(
  "/trims/:trimId/incompatibilities",
  requireCsrf,
  audit("admin.incompatibility.create", "OptionIncompatibility"),
  asyncHandler(async (req, res) => {
    const { trimId } = z.object({ trimId: z.string() }).parse(req.params);
    const body = z.object({
      optionAId: z.string().min(1),
      optionBId: z.string().min(1),
      reason: z.string().optional().nullable()
    }).parse(req.body);

    const item = await prisma.optionIncompatibility.create({
      data: { trimId, optionAId: body.optionAId, optionBId: body.optionBId, reason: body.reason ?? null }
    });
    res.status(201).json({ item });
  })
);

admin.delete(
  "/incompatibilities/:id",
  requireCsrf,
  requireRole(["ADMIN"]),
  audit("admin.incompatibility.delete", "OptionIncompatibility"),
  asyncHandler(async (req, res) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    await prisma.optionIncompatibility.delete({ where: { id } });
    res.json({ ok: true });
  })
);

router.use("/admin", admin);
