import { pgTable, text, boolean, uuid, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { profilesTable } from "./profiles";
import { brandsTable, modelsTable } from "./brands";

export const vehiclesTable = pgTable("vehicles", {
  id: uuid("id").primaryKey().defaultRandom(),
  advertiser_id: uuid("advertiser_id")
    .notNull()
    .references(() => profilesTable.id),
  brand_id: uuid("brand_id")
    .notNull()
    .references(() => brandsTable.id),
  model_id: uuid("model_id")
    .notNull()
    .references(() => modelsTable.id),
  title: text("title").notNull(),
  version: text("version"),
  year_manufacture: integer("year_manufacture").notNull(),
  year_model: integer("year_model").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  mileage: integer("mileage"),
  fuel_type: text("fuel_type").notNull(),
  transmission: text("transmission").notNull(),
  color: text("color"),
  doors: integer("doors"),
  plate_final: text("plate_final"),
  description: text("description"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  status: text("status").notNull().default("ativo"),
  whatsapp: text("whatsapp"),
  is_featured: boolean("is_featured").default(false),
  views_count: integer("views_count").default(0),
  whatsapp_clicks_count: integer("whatsapp_clicks_count").default(0),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const vehicleImagesTable = pgTable("vehicle_images", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicle_id: uuid("vehicle_id")
    .notNull()
    .references(() => vehiclesTable.id, { onDelete: "cascade" }),
  image_url: text("image_url").notNull(),
  sort_order: integer("sort_order").default(0),
  is_cover: boolean("is_cover").default(false),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const insertVehicleSchema = createInsertSchema(vehiclesTable).omit({
  id: true,
  created_at: true,
  updated_at: true,
  views_count: true,
  whatsapp_clicks_count: true,
});

export const insertVehicleImageSchema = createInsertSchema(vehicleImagesTable).omit({
  id: true,
  created_at: true,
});

export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehiclesTable.$inferSelect;
export type InsertVehicleImage = z.infer<typeof insertVehicleImageSchema>;
export type VehicleImage = typeof vehicleImagesTable.$inferSelect;
