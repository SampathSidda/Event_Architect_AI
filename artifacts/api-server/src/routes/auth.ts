import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/auth/user", async (req, res) => {
  try {
    const auth = getAuth(req);
    const userId = auth?.userId;
    if (!userId) {
      res.json({ user: null });
      return;
    }

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId));

    if (!user) {
      // User hasn't been provisioned yet - return null
      res.json({ user: null });
      return;
    }

    res.json({ user });
  } catch (err) {
    req.log.error({ err }, "Failed to get auth user");
    res.status(500).json({ error: "Failed to get auth user" });
  }
});

router.put("/auth/role", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const { role } = req.body;
  if (!role || !["customer", "organizer", "admin"].includes(role)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }

  try {
    const [user] = await db
      .update(usersTable)
      .set({ role, updatedAt: new Date() })
      .where(eq(usersTable.id, userId))
      .returning();
    res.json({ user });
  } catch (err) {
    req.log.error({ err }, "Failed to update role");
    res.status(500).json({ error: "Failed to update role" });
  }
});

export default router;
