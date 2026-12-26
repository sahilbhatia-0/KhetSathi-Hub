import type { Request } from "express";
import { getAuth } from "@clerk/express";
import { and, asc, desc, eq } from "drizzle-orm";
import {
  contactMessagesTable,
  db,
  farmActivitiesTable,
  farmCropsTable,
  isDatabaseConnected,
  termsAcceptancesTable,
  type FarmActivity,
  type FarmCrop,
  type TermsAcceptance,
} from "@workspace/db";

const memoryCrops = new Map<string, FarmCrop[]>();
const memoryActivities = new Map<string, FarmActivity[]>();
const memoryContacts: Array<{
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: Date;
}> = [];
const memoryTermsAcceptances = new Map<string, TermsAcceptance[]>();
let memorySeq = 1;
let dbFallbackWarned = false;

export class DatabaseUnavailableError extends Error {
  readonly code = "DATABASE_UNAVAILABLE";
  readonly status = 503;

  constructor(message = "Database is temporarily unavailable. Please try again shortly.") {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
}

function isProdRuntime(): boolean {
  return process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
}

function assertDatabaseReady(): boolean {
  if (isDatabaseConnected && db) {
    return true;
  }
  if (isProdRuntime()) {
    throw new DatabaseUnavailableError(
      "Database is not configured on this server. Please set DATABASE_URL in your deployment environment variables.",
    );
  }
  return false;
}

function handleDbError(operation: string, err: unknown): void {
  const errObj = err as { code?: string; name?: string; message?: string };
  const detail = errObj?.code ? `${errObj.code}` : errObj?.name ?? "db_error";
  console.error(`[KhetSathi DB] ${operation} failed (${detail}).`);
  if (isProdRuntime()) {
    throw new DatabaseUnavailableError(
      "Could not reach the database right now. Please try again in a moment.",
    );
  }
  if (!dbFallbackWarned) {
    dbFallbackWarned = true;
    console.warn(`[KhetSathi] Falling back to in-memory store in non-production mode (${detail}).`);
  }
}

export function isClerkAuthConfigured(): boolean {
  return Boolean(process.env.CLERK_SECRET_KEY?.trim());
}

export function resolveOwnerId(req: Request): string | null {
  if (isClerkAuthConfigured()) {
    try {
      const auth = getAuth(req);
      if (auth?.userId) {
        return `clerk:${auth.userId}`;
      }
    } catch {
      return null;
    }
    return null;
  }

  const rawClientId = req.headers["x-khetsathi-client-id"];
  const clientId = Array.isArray(rawClientId) ? rawClientId[0] : rawClientId;
  if (clientId && /^[a-zA-Z0-9_-]{8,80}$/.test(clientId)) {
    return `guest:${clientId}`;
  }
  return null;
}

export async function listFarmData(ownerId: string): Promise<{
  crops: FarmCrop[];
  activities: FarmActivity[];
}> {
  if (assertDatabaseReady() && db) {
    try {
      const crops = await db
        .select()
        .from(farmCropsTable)
        .where(eq(farmCropsTable.ownerId, ownerId))
        .orderBy(asc(farmCropsTable.sowingDate), asc(farmCropsTable.id));
      const activities = await db
        .select()
        .from(farmActivitiesTable)
        .where(eq(farmActivitiesTable.ownerId, ownerId))
        .orderBy(asc(farmActivitiesTable.scheduledDate), asc(farmActivitiesTable.id));
      return { crops, activities };
    } catch (err) {
      handleDbError("query", err);
    }
  }
  return {
    crops: [...(memoryCrops.get(ownerId) ?? [])],
    activities: [...(memoryActivities.get(ownerId) ?? [])],
  };
}

export async function createFarmCrop(
  ownerId: string,
  input: {
    cropName: string;
    fieldName: string;
    areaLabel: string;
    sowingDate: string;
    expectedHarvestDate: string;
    irrigationReminderDate: string;
    fertilizerReminderDate: string;
    notes: string;
  },
): Promise<FarmCrop> {
  if (assertDatabaseReady() && db) {
    try {
      const [created] = await db
        .insert(farmCropsTable)
        .values({ ownerId, ...input })
        .returning();
      return created;
    } catch (err) {
      handleDbError("query", err);
    }
  }

  const created: FarmCrop = {
    id: memorySeq++,
    ownerId,
    ...input,
    createdAt: new Date(),
  };
  const existing = memoryCrops.get(ownerId) ?? [];
  memoryCrops.set(ownerId, [...existing, created]);
  return created;
}

export async function updateFarmCrop(
  ownerId: string,
  id: number,
  patch: Partial<{
    cropName: string;
    fieldName: string;
    areaLabel: string;
    sowingDate: string;
    expectedHarvestDate: string;
    irrigationReminderDate: string;
    fertilizerReminderDate: string;
    notes: string;
  }>,
): Promise<FarmCrop | null> {
  if (assertDatabaseReady() && db) {
    try {
      const [updated] = await db
        .update(farmCropsTable)
        .set(patch)
        .where(and(eq(farmCropsTable.id, id), eq(farmCropsTable.ownerId, ownerId)))
        .returning();
      return updated ?? null;
    } catch (err) {
      handleDbError("query", err);
    }
  }

  const list = memoryCrops.get(ownerId) ?? [];
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const updated = { ...list[index], ...patch };
  list[index] = updated;
  memoryCrops.set(ownerId, [...list]);
  return updated;
}

export async function deleteFarmCrop(ownerId: string, id: number): Promise<boolean> {
  if (assertDatabaseReady() && db) {
    try {
      await db
        .delete(farmActivitiesTable)
        .where(and(eq(farmActivitiesTable.cropId, id), eq(farmActivitiesTable.ownerId, ownerId)));
      const deleted = await db
        .delete(farmCropsTable)
        .where(and(eq(farmCropsTable.id, id), eq(farmCropsTable.ownerId, ownerId)))
        .returning({ id: farmCropsTable.id });
      return deleted.length > 0;
    } catch (err) {
      handleDbError("query", err);
    }
  }

  const crops = memoryCrops.get(ownerId) ?? [];
  const filtered = crops.filter((item) => item.id !== id);
  if (filtered.length === crops.length) return false;
  memoryCrops.set(ownerId, filtered);
  const acts = memoryActivities.get(ownerId) ?? [];
  memoryActivities.set(
    ownerId,
    acts.filter((act) => act.cropId !== id),
  );
  return true;
}

export async function createFarmActivity(
  ownerId: string,
  input: {
    cropId: number;
    activityType: string;
    title: string;
    scheduledDate: string;
    notes: string;
  },
): Promise<FarmActivity | null> {
  if (assertDatabaseReady() && db) {
    try {
      const [ownedCrop] = await db
        .select({ id: farmCropsTable.id })
        .from(farmCropsTable)
        .where(and(eq(farmCropsTable.id, input.cropId), eq(farmCropsTable.ownerId, ownerId)))
        .limit(1);
      if (!ownedCrop) {
        return null;
      }
      const [created] = await db
        .insert(farmActivitiesTable)
        .values({ ownerId, ...input, completed: false })
        .returning();
      return created;
    } catch (err) {
      handleDbError("query", err);
    }
  }

  const ownerCrops = memoryCrops.get(ownerId) ?? [];
  if (!ownerCrops.some((crop) => crop.id === input.cropId)) {
    return null;
  }

  const created: FarmActivity = {
    id: memorySeq++,
    ownerId,
    ...input,
    completed: false,
    createdAt: new Date(),
  };
  const existing = memoryActivities.get(ownerId) ?? [];
  memoryActivities.set(ownerId, [...existing, created]);
  return created;
}

export async function updateFarmActivity(
  ownerId: string,
  id: number,
  patch: Partial<{
    title: string;
    scheduledDate: string;
    completed: boolean;
    notes: string;
  }>,
): Promise<FarmActivity | null> {
  if (assertDatabaseReady() && db) {
    try {
      const [updated] = await db
        .update(farmActivitiesTable)
        .set(patch)
        .where(and(eq(farmActivitiesTable.id, id), eq(farmActivitiesTable.ownerId, ownerId)))
        .returning();
      return updated ?? null;
    } catch (err) {
      handleDbError("query", err);
    }
  }

  const list = memoryActivities.get(ownerId) ?? [];
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const updated = { ...list[index], ...patch };
  list[index] = updated;
  memoryActivities.set(ownerId, [...list]);
  return updated;
}

export async function deleteFarmActivity(ownerId: string, id: number): Promise<boolean> {
  if (assertDatabaseReady() && db) {
    try {
      const deleted = await db
        .delete(farmActivitiesTable)
        .where(and(eq(farmActivitiesTable.id, id), eq(farmActivitiesTable.ownerId, ownerId)))
        .returning({ id: farmActivitiesTable.id });
      return deleted.length > 0;
    } catch (err) {
      handleDbError("query", err);
    }
  }

  const list = memoryActivities.get(ownerId) ?? [];
  const filtered = list.filter((item) => item.id !== id);
  if (filtered.length === list.length) return false;
  memoryActivities.set(ownerId, filtered);
  return true;
}

export async function saveContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ id: number }> {
  if (assertDatabaseReady() && db) {
    try {
      const [created] = await db
        .insert(contactMessagesTable)
        .values(input)
        .returning({ id: contactMessagesTable.id });
      return created;
    } catch (err) {
      handleDbError("query", err);
    }
  }
  const id = memorySeq++;
  memoryContacts.push({ id, ...input, createdAt: new Date() });
  return { id };
}

export async function recordTermsAcceptance(input: {
  userId: string;
  termsVersion: string;
  privacyVersion: string;
  source?: string;
}): Promise<TermsAcceptance> {
  const acceptedAt = new Date();
  const source = input.source ?? "signup";

  if (assertDatabaseReady() && db) {
    try {
      const [created] = await db
        .insert(termsAcceptancesTable)
        .values({
          userId: input.userId,
          termsVersion: input.termsVersion,
          privacyVersion: input.privacyVersion,
          acceptedAt,
          source,
        })
        .returning();
      return created;
    } catch (err) {
      handleDbError("query", err);
    }
  }

  const created: TermsAcceptance = {
    id: memorySeq++,
    userId: input.userId,
    termsVersion: input.termsVersion,
    privacyVersion: input.privacyVersion,
    acceptedAt,
    source,
  };
  const existing = memoryTermsAcceptances.get(input.userId) ?? [];
  memoryTermsAcceptances.set(input.userId, [created, ...existing]);
  return created;
}

export async function getLatestTermsAcceptance(userId: string): Promise<TermsAcceptance | null> {
  if (assertDatabaseReady() && db) {
    try {
      const [row] = await db
        .select()
        .from(termsAcceptancesTable)
        .where(eq(termsAcceptancesTable.userId, userId))
        .orderBy(desc(termsAcceptancesTable.acceptedAt), desc(termsAcceptancesTable.id))
        .limit(1);
      return row ?? null;
    } catch (err) {
      handleDbError("query", err);
    }
  }

  const list = memoryTermsAcceptances.get(userId) ?? [];
  return list[0] ?? null;
}
