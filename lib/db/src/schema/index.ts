import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const farmCropsTable = pgTable("farm_crops", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  cropName: text("crop_name").notNull(),
  fieldName: text("field_name").notNull().default(""),
  areaLabel: text("area_label").notNull().default(""),
  sowingDate: text("sowing_date").notNull(),
  expectedHarvestDate: text("expected_harvest_date").notNull().default(""),
  irrigationReminderDate: text("irrigation_reminder_date").notNull().default(""),
  fertilizerReminderDate: text("fertilizer_reminder_date").notNull().default(""),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const farmActivitiesTable = pgTable("farm_activities", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  cropId: integer("crop_id")
    .notNull()
    .references(() => farmCropsTable.id, { onDelete: "cascade" }),
  activityType: text("activity_type").notNull(),
  title: text("title").notNull(),
  scheduledDate: text("scheduled_date").notNull(),
  completed: boolean("completed").notNull().default(false),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactMessagesTable = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const termsAcceptancesTable = pgTable("terms_acceptances", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  termsVersion: text("terms_version").notNull().default("2026-12"),
  privacyVersion: text("privacy_version").notNull().default("2026-12"),
  acceptedAt: timestamp("accepted_at").defaultNow().notNull(),
  source: text("source").notNull().default("signup"),
});

export const insertFarmCropSchema = createInsertSchema(farmCropsTable).omit({
  id: true,
  createdAt: true,
});
export const insertFarmActivitySchema = createInsertSchema(farmActivitiesTable).omit({
  id: true,
  createdAt: true,
});
export const insertContactMessageSchema = createInsertSchema(contactMessagesTable).omit({
  id: true,
  createdAt: true,
});

export type FarmCrop = typeof farmCropsTable.$inferSelect;
export type InsertFarmCrop = z.infer<typeof insertFarmCropSchema>;
export type FarmActivity = typeof farmActivitiesTable.$inferSelect;
export type InsertFarmActivity = z.infer<typeof insertFarmActivitySchema>;
export type ContactMessage = typeof contactMessagesTable.$inferSelect;
export type TermsAcceptance = typeof termsAcceptancesTable.$inferSelect;