import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { profilesTable, vehiclesTable, leadsTable } from "@workspace/db/schema";
import { eq, count, and, sql } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/profiles/me", requireAuth as any, async (req, res) => {
  try {
    const profile = (req as any).profile;
    res.json(profile);
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ error: "Erro ao buscar perfil" });
  }
});

router.put("/profiles/me/update", requireAuth as any, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { full_name, phone, whatsapp, city, state, avatar_url } = req.body;

    const updateData: any = { updated_at: new Date() };
    if (full_name !== undefined) updateData.full_name = full_name;
    if (phone !== undefined) updateData.phone = phone;
    if (whatsapp !== undefined) updateData.whatsapp = whatsapp;
    if (city !== undefined) updateData.city = city;
    if (state !== undefined) updateData.state = state;
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url;

    const [updated] = await db
      .update(profilesTable)
      .set(updateData)
      .where(eq(profilesTable.id, userId))
      .returning();

    res.json(updated);
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Erro ao atualizar perfil" });
  }
});

router.get("/profiles/dashboard-stats", requireAuth as any, async (req, res) => {
  try {
    const userId = (req as any).userId;

    const [totalVehicles] = await db
      .select({ count: count() })
      .from(vehiclesTable)
      .where(eq(vehiclesTable.advertiser_id, userId));

    const [activeVehicles] = await db
      .select({ count: count() })
      .from(vehiclesTable)
      .where(and(eq(vehiclesTable.advertiser_id, userId), eq(vehiclesTable.status, "ativo")));

    const [soldVehicles] = await db
      .select({ count: count() })
      .from(vehiclesTable)
      .where(and(eq(vehiclesTable.advertiser_id, userId), eq(vehiclesTable.status, "vendido")));

    const [totalLeads] = await db
      .select({ count: count() })
      .from(leadsTable)
      .where(eq(leadsTable.advertiser_id, userId));

    const [viewsResult] = await db
      .select({ views: sql<number>`COALESCE(SUM(${vehiclesTable.views_count}), 0)::int` })
      .from(vehiclesTable)
      .where(eq(vehiclesTable.advertiser_id, userId));

    const [whatsappResult] = await db
      .select({ clicks: sql<number>`COALESCE(SUM(${vehiclesTable.whatsapp_clicks_count}), 0)::int` })
      .from(vehiclesTable)
      .where(eq(vehiclesTable.advertiser_id, userId));

    res.json({
      total_vehicles: Number(totalVehicles?.count || 0),
      active_vehicles: Number(activeVehicles?.count || 0),
      sold_vehicles: Number(soldVehicles?.count || 0),
      total_leads: Number(totalLeads?.count || 0),
      views: Number(viewsResult?.views || 0),
      whatsapp_clicks: Number(whatsappResult?.clicks || 0),
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ error: "Erro ao buscar estatísticas" });
  }
});

export default router;
