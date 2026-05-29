import { Router } from "express";
import { db } from "@workspace/db";
import { vendorsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import {
  CreateVendorBody,
  UpdateVendorBody,
  GetVendorParams,
  UpdateVendorParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/vendors", async (req, res) => {
  try {
    const vendors = await db.select().from(vendorsTable).orderBy(sql`${vendorsTable.createdAt} desc`);
    res.json(vendors);
  } catch (err) {
    req.log.error({ err }, "Failed to list vendors");
    res.status(500).json({ error: "Failed to list vendors" });
  }
});

router.post("/vendors", async (req, res) => {
  const parsed = CreateVendorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const auth = getAuth(req);
  const userId = auth?.userId;
  try {
    const [vendor] = await db.insert(vendorsTable).values({ ...parsed.data, userId }).returning();
    res.status(201).json(vendor);
  } catch (err) {
    req.log.error({ err }, "Failed to create vendor");
    res.status(500).json({ error: "Failed to create vendor" });
  }
});

router.get("/vendors/by-category", async (req, res) => {
  try {
    const vendors = await db.select().from(vendorsTable).orderBy(vendorsTable.category, vendorsTable.name);
    const grouped: Record<string, typeof vendors> = {};
    for (const vendor of vendors) {
      if (!grouped[vendor.category]) grouped[vendor.category] = [];
      grouped[vendor.category].push(vendor);
    }
    const result = Object.entries(grouped).map(([category, vendors]) => ({
      category,
      vendors,
      count: vendors.length,
    }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list vendors by category");
    res.status(500).json({ error: "Failed to list vendors by category" });
  }
});

router.get("/vendors/:id", async (req, res) => {
  const parsed = GetVendorParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  try {
    const [vendor] = await db.select().from(vendorsTable).where(eq(vendorsTable.id, parsed.data.id));
    if (!vendor) {
      res.status(404).json({ error: "Vendor not found" });
      return;
    }
    res.json(vendor);
  } catch (err) {
    req.log.error({ err }, "Failed to get vendor");
    res.status(500).json({ error: "Failed to get vendor" });
  }
});

router.patch("/vendors/:id", async (req, res) => {
  const paramsParsed = UpdateVendorParams.safeParse({ id: Number(req.params.id) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const bodyParsed = UpdateVendorBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }
  try {
    const [vendor] = await db
      .update(vendorsTable)
      .set(bodyParsed.data)
      .where(eq(vendorsTable.id, paramsParsed.data.id))
      .returning();
    if (!vendor) {
      res.status(404).json({ error: "Vendor not found" });
      return;
    }
    res.json(vendor);
  } catch (err) {
    req.log.error({ err }, "Failed to update vendor");
    res.status(500).json({ error: "Failed to update vendor" });
  }
});

export default router;
