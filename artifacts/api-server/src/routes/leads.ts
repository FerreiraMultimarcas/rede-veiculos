import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { leadsTable, vehiclesTable } from "@workspace/db/schema";
import { eq, desc, count, and, sql } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.post("/leads", async (req, res) => {
  try {
    const { vehicle_id, name, phone, email, message, source } = req.body;
    if (!vehicle_id || !name || !source) {
      res.status(400).json({ error: "vehicle_id, name e source são obrigatórios" });
      return;
    }

    const [vehicle] = await db
      .select({ advertiser_id: vehiclesTable.advertiser_id })
      .from(vehiclesTable)
      .where(eq(vehiclesTable.id, vehicle_id))
      .limit(1);

    if (!vehicle) {
      res.status(404).json({ error: "Veículo não encontrado" });
      return;
    }

    if (source === "whatsapp") {
      await db
        .update(vehiclesTable)
        .set({ whatsapp_clicks_count: sql`${vehiclesTable.whatsapp_clicks_count} + 1` })
        .where(eq(vehiclesTable.id, vehicle_id));
    }

    const [lead] = await db
      .insert(leadsTable)
      .values({
        vehicle_id,
        advertiser_id: vehicle.advertiser_id,
        name,
        phone: phone || null,
        email: email || null,
        message: message || null,
        source,
        status: "novo",
      })
      .returning();

    res.status(201).json(lead);
  } catch (err) {
    console.error("Create lead error:", err);
    res.status(500).json({ error: "Erro ao registrar lead" });
  }
});

router.get("/leads/my", requireAuth as any, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const [totalResult] = await db
      .select({ count: count() })
      .from(leadsTable)
      .where(eq(leadsTable.advertiser_id, userId));

    const total = Number(totalResult?.count || 0);

    const leads = await db
      .select({
        id: leadsTable.id,
        vehicle_id: leadsTable.vehicle_id,
        advertiser_id: leadsTable.advertiser_id,
        name: leadsTable.name,
        phone: leadsTable.phone,
        email: leadsTable.email,
        message: leadsTable.message,
        source: leadsTable.source,
        status: leadsTable.status,
        created_at: leadsTable.created_at,
        vehicle_title: vehiclesTable.title,
      })
      .from(leadsTable)
      .innerJoin(vehiclesTable, eq(leadsTable.vehicle_id, vehiclesTable.id))
      .where(eq(leadsTable.advertiser_id, userId))
      .orderBy(desc(leadsTable.created_at))
      .limit(limit)
      .offset(offset);

    res.json({
      data: leads,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("List my leads error:", err);
    res.status(500).json({ error: "Erro ao listar leads" });
  }
});

export default router;
