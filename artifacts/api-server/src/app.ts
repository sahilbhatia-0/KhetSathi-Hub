import "./lib/env";
import express, { type Express, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import router from "./routes";
import { logger } from "./lib/logger";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";

const app: Express = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Baseline browser security headers (intentionally omits X-Frame-Options so preview iframes work)
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  next();
});

// The Clerk frontend proxy must run before body parsers so request bodies stay intact.
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

// Build strict CORS allowlist (never reflect arbitrary untrusted origins with credentials)
function buildAllowedOrigins(): Set<string> {
  const allowed = new Set<string>();
  const rawList = [
    process.env.APP_URL,
    ...(process.env.ALLOWED_ORIGINS?.split(",") ?? []),
  ];
  for (const item of rawList) {
    const trimmed = item?.trim();
    if (!trimmed) continue;
    try {
      allowed.add(new URL(trimmed).origin);
    } catch {
      // Ignore malformed origin values
    }
  }
  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }
  return allowed;
}

const staticAllowedOrigins = buildAllowedOrigins();

app.use((req, res, next) => {
  const requestHost = getClerkProxyHost(req);
  const corsMiddleware = cors({
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-khetsathi-client-id"],
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (staticAllowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      try {
        const originHost = new URL(origin).host;
        if (requestHost && originHost.toLowerCase() === requestHost.toLowerCase()) {
          callback(null, true);
          return;
        }
      } catch {
        // Fall through to reject malformed origins
      }
      callback(null, false);
    },
  });
  corsMiddleware(req, res, next);
});

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

if (process.env.CLERK_SECRET_KEY) {
  const scopedClerkMiddleware = clerkMiddleware((req) => {
    const explicitPk =
      process.env.CLERK_PUBLISHABLE_KEY?.trim() ||
      process.env.VITE_CLERK_PUBLISHABLE_KEY?.trim();
    const hasValidExplicitPk = Boolean(
      explicitPk && (explicitPk.startsWith("pk_test_") || explicitPk.startsWith("pk_live_")),
    );
    let publishableKey: string | undefined = hasValidExplicitPk ? explicitPk : undefined;
    if (!publishableKey) {
      try {
        publishableKey = publishableKeyFromHost(getClerkProxyHost(req) ?? "", explicitPk);
      } catch {
        publishableKey = explicitPk;
      }
    }
    const rawProxyUrl = process.env.VITE_CLERK_PROXY_URL?.trim();
    const useProxy = Boolean(rawProxyUrl && !publishableKey?.startsWith("pk_test_"));

    return {
      secretKey: process.env.CLERK_SECRET_KEY,
      publishableKey,
      ...(useProxy ? { proxyUrl: rawProxyUrl } : {}),
    };
  });

  app.use(["/api/my-farm", "/api/terms-acceptance"], scopedClerkMiddleware);
}

app.use("/api", router);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

// Centralized API error handler so malformed JSON or unexpected errors never leak stack traces
app.use((err: unknown, req: Request, res: Response, next: NextFunction): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const errObj = err as { type?: string; status?: number; statusCode?: number; code?: string; message?: string };
  if (errObj?.type === "entity.parse.failed" || (err instanceof SyntaxError && errObj?.status === 400)) {
    res.status(400).json({ error: "Invalid JSON request body." });
    return;
  }
  if (errObj?.type === "entity.too.large" || errObj?.status === 413 || errObj?.statusCode === 413) {
    res.status(413).json({ error: "Request payload is too large." });
    return;
  }
  if (errObj?.code === "DATABASE_UNAVAILABLE" || errObj?.status === 503 || errObj?.statusCode === 503) {
    res.status(503).json({
      error: errObj.message || "Database is temporarily unavailable. Please verify DATABASE_URL.",
    });
    return;
  }

  req.log?.error({ err: { name: (err as Error)?.name, message: (err as Error)?.message } }, "Unhandled server error");
  res.status(500).json({ error: "An unexpected server error occurred. Please try again." });
});

export default app;
