import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { z } from "zod/v4";
import { DatabaseUnavailableError, getLatestTermsAcceptance, recordTermsAcceptance } from "../lib/store";
import { createRateLimiter } from "../middlewares/rateLimit";

const router: IRouter = Router();

const termsLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  max: 25,
  keyPrefix: "terms",
});

const AcceptanceSchema = z.object({
  accepted: z.literal(true),
  termsVersion: z.string().trim().min(1).max(32).default("2026-12"),
  privacyVersion: z.string().trim().min(1).max(32).default("2026-12"),
});

function getAuthenticatedUserId(req: Parameters<typeof getAuth>[0]): string | null {
  try {
    if (!process.env.CLERK_SECRET_KEY) {
      return null;
    }
    const auth = getAuth(req);
    return auth?.userId ?? null;
  } catch {
    return null;
  }
}

router.get("/terms-acceptance", termsLimiter, async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const userId = getAuthenticatedUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Please sign in to view your acceptance record." });
    return;
  }

  try {
    const latest = await getLatestTermsAcceptance(userId);
    res.json({
      accepted: Boolean(latest),
      record: latest
        ? {
            termsVersion: latest.termsVersion,
            privacyVersion: latest.privacyVersion,
            acceptedAt: latest.acceptedAt,
          }
        : null,
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    req.log.error({ err: { name: (err as Error)?.name, message: (err as Error)?.message } }, "Failed to read terms acceptance");
    res.status(500).json({ error: "Could not load terms acceptance status." });
  }
});

router.post("/terms-acceptance", termsLimiter, async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const userId = getAuthenticatedUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Please sign in to record Terms & Conditions acceptance." });
    return;
  }

  const parsed = AcceptanceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "You must accept the Terms & Conditions and Privacy Policy before creating an account.",
    });
    return;
  }

  try {
    const saved = await recordTermsAcceptance({
      userId,
      termsVersion: parsed.data.termsVersion,
      privacyVersion: parsed.data.privacyVersion,
      source: "signup",
    });

    res.status(201).json({
      ok: true,
      termsVersion: saved.termsVersion,
      privacyVersion: saved.privacyVersion,
      acceptedAt: saved.acceptedAt,
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    req.log.error({ err: { name: (err as Error)?.name, message: (err as Error)?.message } }, "Failed to save terms acceptance");
    res.status(500).json({ error: "Could not save Terms & Conditions acceptance." });
  }
});

export default router;
