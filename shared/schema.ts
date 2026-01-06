import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"),
  subscription: text("subscription").notNull().default("none"),
  subscriptionEnd: timestamp("subscription_end", { mode: 'string' }),
  hwid: text("hwid"),
  isBlocked: boolean("is_blocked").default(false),
  createdAt: timestamp("created_at", { mode: 'string' }).default(sql`now()`),
});

export const plans = pgTable("plans", {
  id: varchar("id").primaryKey(), // e.g. "1month", "lifetime"
  nameRu: text("name_ru").notNull(),
  nameEn: text("name_en").notNull(),
  price: integer("price").notNull(),
  days: integer("days").notNull(),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
  badgeRu: text("badge_ru"),
  badgeEn: text("badge_en"),
  featuresRu: text("features_ru").array(),
  featuresEn: text("features_en").array(),
});

export const promoCodes = pgTable("promo_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  discount: integer("discount").notNull(),
  ownerId: varchar("owner_id").notNull(), // User with role 'youtuber' or 'admin'
  maxActivations: integer("max_activations"), // null for unlimited
  activations: integer("activations").default(0),
  totalSavings: integer("total_savings").default(0),
  successfulPurchases: integer("successful_purchases").default(0),
});

export const systemLogs = pgTable("system_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // "login", "register", "promo", "admin", "security"
  userId: varchar("user_id").notNull(),
  action: text("action").notNull(),
  ip: text("ip"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const configs = pgTable("configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  data: text("data").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export const insertConfigSchema = createInsertSchema(configs).pick({
  name: true,
  data: true,
});

export const keys = pgTable("license_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  planId: varchar("plan_id").notNull(),
  durationDays: integer("duration_days").notNull(),
  isUsed: boolean("is_used").default(false),
  usedBy: varchar("used_by"),
  usedAt: timestamp("used_at", { mode: 'string' }),
  createdAt: timestamp("created_at", { mode: 'string' }).default(sql`now()`),
});

export const insertKeySchema = createInsertSchema(keys).pick({
  planId: true,
  durationDays: true,
});

export type LicenseKey = typeof keys.$inferSelect;
export type InsertKey = z.infer<typeof insertKeySchema>;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Plan = typeof plans.$inferSelect;
export type PromoCode = typeof promoCodes.$inferSelect;
export type SystemLog = typeof systemLogs.$inferSelect;
export type InsertConfig = z.infer<typeof insertConfigSchema>;
export const keys = pgTable("license_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  planId: varchar("plan_id").notNull(),
  durationDays: integer("duration_days").notNull(),
  isUsed: boolean("is_used").default(false),
  usedBy: varchar("used_by"),
  usedAt: timestamp("used_at", { mode: 'string' }),
  createdAt: timestamp("created_at", { mode: 'string' }).default(sql`now()`),
});

export const insertKeySchema = createInsertSchema(keys).pick({
  planId: true,
  durationDays: true,
});

export type LicenseKey = typeof keys.$inferSelect;
export type InsertKey = z.infer<typeof insertKeySchema>;
