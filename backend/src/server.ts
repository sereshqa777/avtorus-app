import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import { router } from "./routes.js";
import { logger } from "./utils/logger.js";

dotenv.config();

const app = express();

app.set("trust proxy", 1);
app.use(cookieParser());

const corsOrigin = process.env.CORS_ORIGIN ?? "*";
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("combined"));
app.use(
  rateLimit({
    windowMs: 60_000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/v1", router);

// Centralized error handler
app.use((err: any, _req: any, res: any, _next: any) => {
  const status = err?.status ?? 500;
  const message = err?.message ?? "Internal Server Error";
  logger.error("Unhandled error", { status, message, stack: err?.stack });
  res.status(status).json({ error: message });
});

const port = Number(process.env.PORT ?? 8080);
app.listen(port, () => logger.info(`API listening on :${port}`));
