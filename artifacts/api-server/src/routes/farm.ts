import { Router, type IRouter, type Request, type Response } from "express";
import { z } from "zod/v4";
import { createRateLimiter } from "../middlewares/rateLimit";
import {
  createFarmActivity,
  createFarmCrop,
  deleteFarmActivity,
  deleteFarmCrop,
  isClerkAuthConfigured,
  listFarmData,
  resolveOwnerId,
  updateFarmActivity,
  updateFarmCrop,
} from "../lib/store";

const router: IRouter = Router();

const farmLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  max: 120,
  keyPrefix: "farm",
  message: "Too many farm notebook requests. Please wait a moment and try again.",
});

router.use("/my-farm", farmLimiter);

const IsoDateSchema = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/);
const OptionalIsoDateSchema = z.union([z.literal(""), IsoDateSchema]).optional().default("");

const CreateCropSchema = z.object({
  cropName: z.string().trim().min(1).max(80),
  fieldName: z.string().trim().max(80).optional().default(""),
  areaLabel: z.string().trim().max(40).optional().default(""),
  sowingDate: IsoDateSchema,
  expectedHarvestDate: OptionalIsoDateSchema,
  irrigationReminderDate: OptionalIsoDateSchema,
  fertilizerReminderDate: OptionalIsoDateSchema,
  notes: z.string().trim().max(500).optional().default(""),
});

const UpdateCropSchema = CreateCropSchema.partial();

const CreateActivitySchema = z.object({
  cropId: z.number().int().positive(),
  activityType: z.enum(["irrigation", "fertilizer", "sowing", "weeding", "harvest", "other"]),
  title: z.string().trim().min(2).max(120),
  scheduledDate: IsoDateSchema,
  notes: z.string().trim().max(300).optional().default(""),
});

const UpdateActivitySchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  scheduledDate: IsoDateSchema.optional(),
  completed: z.boolean().optional(),
  notes: z.string().trim().max(300).optional(),
});

function requireOwner(req: Request, res: Response): string | null {
  const ownerId = resolveOwnerId(req);
  if (!ownerId) {
    if (isClerkAuthConfigured()) {
      res.status(401).json({ error: "Please sign in to access your farm records." });
    } else {
      res.status(400).json({ error: "Missing client session identifier." });
    }
    return null;
  }
  return ownerId;
}

router.get("/my-farm", async (req, res): Promise<void> => {
  const ownerId = requireOwner(req, res);
  if (!ownerId) return;

  try {
    const data = await listFarmData(ownerId);
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch farm data");
    res.status(500).json({ error: "Could not load your farm records." });
  }
});

router.post("/my-farm/crops", async (req, res): Promise<void> => {
  const ownerId = requireOwner(req, res);
  if (!ownerId) return;

  const parsed = CreateCropSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please enter the crop name and a valid sowing date (YYYY-MM-DD)." });
    return;
  }

  try {
    const crop = await createFarmCrop(ownerId, parsed.data);
    res.status(201).json(crop);
  } catch (err) {
    req.log.error({ err }, "Failed to create farm crop");
    res.status(500).json({ error: "Could not save crop record." });
  }
});

router.patch("/my-farm/crops/:id", async (req, res): Promise<void> => {
  const ownerId = requireOwner(req, res);
  if (!ownerId) return;

  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid crop ID." });
    return;
  }

  const parsed = UpdateCropSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid crop update data." });
    return;
  }

  try {
    const updated = await updateFarmCrop(ownerId, id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: "Crop record not found." });
      return;
    }
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to update farm crop");
    res.status(500).json({ error: "Could not update crop record." });
  }
});

router.delete("/my-farm/crops/:id", async (req, res): Promise<void> => {
  const ownerId = requireOwner(req, res);
  if (!ownerId) return;

  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid crop ID." });
    return;
  }

  try {
    const deleted = await deleteFarmCrop(ownerId, id);
    if (!deleted) {
      res.status(404).json({ error: "Crop record not found." });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete farm crop");
    res.status(500).json({ error: "Could not delete crop record." });
  }
});

router.post("/my-farm/activities", async (req, res): Promise<void> => {
  const ownerId = requireOwner(req, res);
  if (!ownerId) return;

  const parsed = CreateActivitySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please provide a valid crop, activity title, and date (YYYY-MM-DD)." });
    return;
  }

  try {
    const activity = await createFarmActivity(ownerId, parsed.data);
    if (!activity) {
      res.status(404).json({ error: "Selected crop record was not found." });
      return;
    }
    res.status(201).json(activity);
  } catch (err) {
    req.log.error({ err }, "Failed to create farm activity");
    res.status(500).json({ error: "Could not save farming activity." });
  }
});

router.patch("/my-farm/activities/:id", async (req, res): Promise<void> => {
  const ownerId = requireOwner(req, res);
  if (!ownerId) return;

  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid activity ID." });
    return;
  }

  const parsed = UpdateActivitySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid activity update." });
    return;
  }

  try {
    const updated = await updateFarmActivity(ownerId, id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: "Activity record not found." });
      return;
    }
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to update farm activity");
    res.status(500).json({ error: "Could not update activity." });
  }
});

router.delete("/my-farm/activities/:id", async (req, res): Promise<void> => {
  const ownerId = requireOwner(req, res);
  if (!ownerId) return;

  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid activity ID." });
    return;
  }

  try {
    const deleted = await deleteFarmActivity(ownerId, id);
    if (!deleted) {
      res.status(404).json({ error: "Activity record not found." });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete farm activity");
    res.status(500).json({ error: "Could not delete activity." });
  }
});

export default router;
