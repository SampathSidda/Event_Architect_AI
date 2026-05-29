import { Router } from "express";
import { db } from "@workspace/db";
import { bidsTable, vendorsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import {
  CreateBidBody,
  CreateBidParams,
  ListBidsParams,
  UpdateBidBody,
  UpdateBidParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/events/:eventId/bids", async (req, res) => {
  const parsed = ListBidsParams.safeParse({ eventId: Number(req.params.eventId) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid eventId" });
    return;
  }
  try {
    const bids = await db
      .select({
        id: bidsTable.id,
        eventId: bidsTable.eventId,
        vendorId: bidsTable.vendorId,
        vendorName: vendorsTable.name,
        vendorCategory: vendorsTable.category,
        amount: bidsTable.amount,
        message: bidsTable.message,
        status: bidsTable.status,
        createdAt: bidsTable.createdAt,
      })
      .from(bidsTable)
      .leftJoin(vendorsTable, eq(bidsTable.vendorId, vendorsTable.id))
      .where(eq(bidsTable.eventId, parsed.data.eventId))
      .orderBy(sql`${bidsTable.createdAt} desc`);
    res.json(bids);
  } catch (err) {
    req.log.error({ err }, "Failed to list bids");
    res.status(500).json({ error: "Failed to list bids" });
  }
});

router.post("/events/:eventId/bids", async (req, res) => {
  const paramsParsed = CreateBidParams.safeParse({ eventId: Number(req.params.eventId) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid eventId" });
    return;
  }
  const bodyParsed = CreateBidBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }
  const auth = getAuth(req);
  const userId = auth?.userId;
  try {
    const [bid] = await db
      .insert(bidsTable)
      .values({ ...bodyParsed.data, eventId: paramsParsed.data.eventId, organizerId: userId })
      .returning();

    const [vendor] = await db.select().from(vendorsTable).where(eq(vendorsTable.id, bid.vendorId));
    res.status(201).json({
      ...bid,
      vendorName: vendor?.name ?? null,
      vendorCategory: vendor?.category ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create bid");
    res.status(500).json({ error: "Failed to create bid" });
  }
});

router.patch("/bids/:id", async (req, res) => {
  const paramsParsed = UpdateBidParams.safeParse({ id: Number(req.params.id) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const bodyParsed = UpdateBidBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }
  try {
    const [bid] = await db
      .update(bidsTable)
      .set(bodyParsed.data)
      .where(eq(bidsTable.id, paramsParsed.data.id))
      .returning();
    if (!bid) {
      res.status(404).json({ error: "Bid not found" });
      return;
    }
    const [vendor] = await db.select().from(vendorsTable).where(eq(vendorsTable.id, bid.vendorId));
    res.json({
      ...bid,
      vendorName: vendor?.name ?? null,
      vendorCategory: vendor?.category ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update bid");
    res.status(500).json({ error: "Failed to update bid" });
  }
});

export default router;
