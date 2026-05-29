import { pgTable, text, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const eventsTable = pgTable("events", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  title: text("title").notNull(),
  type: text("type").notNull(),
  date: text("date"),
  location: text("location"),
  guestCount: integer("guest_count"),
  minBudget: numeric("min_budget", { precision: 12, scale: 2 }),
  maxBudget: numeric("max_budget", { precision: 12, scale: 2 }),
  totalBudget: numeric("total_budget", { precision: 12, scale: 2 }),
  status: text("status").notNull().default("planning"),
  description: text("description"),
  theme: text("theme"),
  requiredServices: text("required_services"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertEventSchema = createInsertSchema(eventsTable).omit({ id: true, createdAt: true, userId: true });
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof eventsTable.$inferSelect;
