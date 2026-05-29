import { Router } from "express";
import { db } from "@workspace/db";
import { eventsTable } from "@workspace/db";
import { eq, count, sum, sql } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import {
  CreateEventBody,
  UpdateEventBody,
  GetEventParams,
  UpdateEventParams,
  DeleteEventParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/events", async (req, res) => {
  try {
    const events = await db.select().from(eventsTable).orderBy(sql`${eventsTable.createdAt} desc`);
    res.json(events);
  } catch (err) {
    req.log.error({ err }, "Failed to list events");
    res.status(500).json({ error: "Failed to list events" });
  }
});

router.post("/events", async (req, res) => {
  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const auth = getAuth(req);
  const userId = auth?.userId;
  try {
    const [event] = await db.insert(eventsTable).values({ ...parsed.data, userId }).returning();
    res.status(201).json(event);
  } catch (err) {
    req.log.error({ err }, "Failed to create event");
    res.status(500).json({ error: "Failed to create event" });
  }
});

router.get("/events/stats/summary", async (req, res) => {
  try {
    const [totalRow] = await db.select({ count: count() }).from(eventsTable);
    const [upcomingRow] = await db
      .select({ count: count() })
      .from(eventsTable)
      .where(sql`${eventsTable.status} IN ('planning', 'confirmed')`);
    const [budgetRow] = await db
      .select({ total: sum(eventsTable.totalBudget) })
      .from(eventsTable);

    const { vendorsTable } = await import("@workspace/db");
    const [vendorRow] = await db.select({ count: count() }).from(vendorsTable);

    const { bidsTable } = await import("@workspace/db");
    const [bidRow] = await db
      .select({ count: count() })
      .from(bidsTable)
      .where(eq(bidsTable.status, "pending"));

    const recentEvents = await db
      .select()
      .from(eventsTable)
      .orderBy(sql`${eventsTable.createdAt} desc`)
      .limit(5);

    res.json({
      totalEvents: totalRow.count,
      upcomingEvents: upcomingRow.count,
      totalBudget: Number(budgetRow.total ?? 0),
      activeVendors: vendorRow.count,
      pendingBids: bidRow.count,
      recentEvents,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get event stats");
    res.status(500).json({ error: "Failed to get event stats" });
  }
});

router.get("/events/:id", async (req, res) => {
  const parsed = GetEventParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  try {
    const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, parsed.data.id));
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    res.json(event);
  } catch (err) {
    req.log.error({ err }, "Failed to get event");
    res.status(500).json({ error: "Failed to get event" });
  }
});

router.patch("/events/:id", async (req, res) => {
  const paramsParsed = UpdateEventParams.safeParse({ id: Number(req.params.id) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const bodyParsed = UpdateEventBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }
  try {
    const [event] = await db
      .update(eventsTable)
      .set(bodyParsed.data)
      .where(eq(eventsTable.id, paramsParsed.data.id))
      .returning();
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    res.json(event);
  } catch (err) {
    req.log.error({ err }, "Failed to update event");
    res.status(500).json({ error: "Failed to update event" });
  }
});

router.delete("/events/:id", async (req, res) => {
  const parsed = DeleteEventParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  try {
    const [deleted] = await db.delete(eventsTable).where(eq(eventsTable.id, parsed.data.id)).returning();
    if (!deleted) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete event");
    res.status(500).json({ error: "Failed to delete event" });
  }
});

export default router;
