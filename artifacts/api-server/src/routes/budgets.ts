import { Router } from "express";
import { db } from "@workspace/db";
import { budgetsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetBudgetParams,
  UpsertBudgetBody,
  UpsertBudgetParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/events/:eventId/budget", async (req, res) => {
  const parsed = GetBudgetParams.safeParse({ eventId: Number(req.params.eventId) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid eventId" });
    return;
  }
  try {
    const [budget] = await db
      .select()
      .from(budgetsTable)
      .where(eq(budgetsTable.eventId, parsed.data.eventId));
    if (!budget) {
      res.status(404).json({ error: "Budget not found" });
      return;
    }
    res.json(budget);
  } catch (err) {
    req.log.error({ err }, "Failed to get budget");
    res.status(500).json({ error: "Failed to get budget" });
  }
});

router.put("/events/:eventId/budget", async (req, res) => {
  const paramsParsed = UpsertBudgetParams.safeParse({ eventId: Number(req.params.eventId) });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid eventId" });
    return;
  }
  const bodyParsed = UpsertBudgetBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }
  try {
    const [budget] = await db
      .insert(budgetsTable)
      .values({ ...bodyParsed.data, eventId: paramsParsed.data.eventId })
      .onConflictDoUpdate({
        target: budgetsTable.eventId,
        set: bodyParsed.data,
      })
      .returning();
    res.json(budget);
  } catch (err) {
    req.log.error({ err }, "Failed to upsert budget");
    res.status(500).json({ error: "Failed to upsert budget" });
  }
});

export default router;
