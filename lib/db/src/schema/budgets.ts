import { pgTable, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { eventsTable } from "./events";

export const budgetsTable = pgTable("budgets", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => eventsTable.id, { onDelete: "cascade" }).unique(),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
  venue: numeric("venue", { precision: 12, scale: 2 }),
  catering: numeric("catering", { precision: 12, scale: 2 }),
  photography: numeric("photography", { precision: 12, scale: 2 }),
  decoration: numeric("decoration", { precision: 12, scale: 2 }),
  entertainment: numeric("entertainment", { precision: 12, scale: 2 }),
  miscellaneous: numeric("miscellaneous", { precision: 12, scale: 2 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBudgetSchema = createInsertSchema(budgetsTable).omit({ id: true, createdAt: true });
export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type Budget = typeof budgetsTable.$inferSelect;
