import { pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const brandsTable = pgTable("brands", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const modelsTable = pgTable("vehicle_models", {
  id: uuid("id").primaryKey().defaultRandom(),
  brand_id: uuid("brand_id")
    .notNull()
    .references(() => brandsTable.id),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const insertBrandSchema = createInsertSchema(brandsTable).omit({
  id: true,
  created_at: true,
});

export const insertModelSchema = createInsertSchema(modelsTable).omit({
  id: true,
  created_at: true,
});

export type InsertBrand = z.infer<typeof insertBrandSchema>;
export type Brand = typeof brandsTable.$inferSelect;
export type InsertModel = z.infer<typeof insertModelSchema>;
export type VehicleModel = typeof modelsTable.$inferSelect;
