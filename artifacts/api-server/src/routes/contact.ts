import { Router, type IRouter } from "express";
import { z } from "zod/v4";
import { DatabaseUnavailableError, saveContactMessage } from "../lib/store";
import { createRateLimiter } from "../middlewares/rateLimit";

const router: IRouter = Router();

const contactLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  max: 10,
  keyPrefix: "contact",
  message: "Too many messages submitted recently. Please wait a few minutes and try again.",
});

const ContactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(2).max(140),
  message: z.string().trim().min(10).max(2000),
});

router.post("/contact", contactLimiter, async (req, res): Promise<void> => {
  const parsed = ContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Please fill out your name, a valid email address, subject, and message (at least 10 characters).",
    });
    return;
  }

  try {
    const saved = await saveContactMessage(parsed.data);
    res.status(201).json({
      ok: true,
      id: saved.id,
      message: "Your message has been received. Thank you for writing to KhetSathi.",
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    req.log.error({ err: { name: (err as Error)?.name, message: (err as Error)?.message } }, "Failed to save contact message");
    res.status(500).json({ error: "Could not submit your message right now. Please try again." });
  }
});

export default router;
