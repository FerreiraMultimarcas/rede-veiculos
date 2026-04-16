import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  profilesTable,
  vehiclesTable,
  vehicleImagesTable,
  leadsTable,
  brandsTable,
  modelsTable,
} from "@workspace/db/schema";
import { eq, count, desc, sql } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";

const router: IRouter = Router();

router.get("/admin/stats", requireAdmin as any, async (_req, res) => {
  try {
    const [totalUsers] = await db.select({ count: count() }).from(profilesTable);
    const [totalAdvertisers] = await db
      .select({ count: count() })
      .from(profilesTable)
      .where(eq(profilesTable.role, "anunciante"));
    const [totalVehicles] = await db.select({ count: count() }).from(vehiclesTable);
    const [activeVehicles] = await db
      .select({ count: count() })
      .from(vehiclesTable)
      .where(eq(vehiclesTable.status, "ativo"));
    const [totalLeads] = await db.select({ count: count() }).from(leadsTable);

    const recentUsers = await db
      .select()
      .from(profilesTable)
      .orderBy(desc(profilesTable.created_at))
      .limit(5);

    const recentVehicles = await db
      .select({
        id: vehiclesTable.id,
        title: vehiclesTable.title,
        price: vehiclesTable.price,
        year_manufacture: vehiclesTable.year_manufacture,
        year_model: vehiclesTable.year_model,
        mileage: vehiclesTable.mileage,
        fuel_type: vehiclesTable.fuel_type,
        transmission: vehiclesTable.transmission,
        color: vehiclesTable.color,
        city: vehiclesTable.city,
        state: vehiclesTable.state,
        status: vehiclesTable.status,
        is_featured: vehiclesTable.is_featured,
        views_count: vehiclesTable.views_count,
        whatsapp_clicks_count: vehiclesTable.whatsapp_clicks_count,
        created_at: vehiclesTable.created_at,
        brand_name: brandsTable.name,
        model_name: modelsTable.name,
        advertiser_name: profilesTable.full_name,
        advertiser_whatsapp: profilesTable.whatsapp,
      })
      .from(vehiclesTable)
      .innerJoin(brandsTable, eq(vehiclesTable.brand_id, brandsTable.id))
      .innerJoin(modelsTable, eq(vehiclesTable.model_id, modelsTable.id))
      .innerJoin(profilesTable, eq(vehiclesTable.advertiser_id, profilesTable.id))
      .orderBy(desc(vehiclesTable.created_at))
      .limit(5);

    const recentLeads = await db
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
      .orderBy(desc(leadsTable.created_at))
      .limit(5);

    res.json({
      total_users: Number(totalUsers?.count || 0),
      total_advertisers: Number(totalAdvertisers?.count || 0),
      total_vehicles: Number(totalVehicles?.count || 0),
      active_vehicles: Number(activeVehicles?.count || 0),
      total_leads: Number(totalLeads?.count || 0),
      recent_users: recentUsers,
      recent_vehicles: recentVehicles.map((v) => ({ ...v, price: Number(v.price) })),
      recent_leads: recentLeads,
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ error: "Erro ao buscar estatísticas admin" });
  }
});

router.get("/admin/registrations", requireAdmin as any, async (req, res) => {
  try {
    const statusFilter = (req.query.status as string) || "pending";
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const [totalResult] = await db
      .select({ count: count() })
      .from(profilesTable)
      .where(eq((profilesTable as any).status, statusFilter));
    const total = Number(totalResult?.count || 0);

    const registrations = await db
      .select()
      .from(profilesTable)
      .where(eq((profilesTable as any).status, statusFilter))
      .orderBy(desc(profilesTable.created_at))
      .limit(limit)
      .offset(offset);

    res.json({
      data: registrations.map(({ password_hash: _ph, ...r }) => r),
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Admin registrations error:", err);
    res.status(500).json({ error: "Erro ao listar cadastros" });
  }
});

router.post("/admin/registrations/:id/approve", requireAdmin as any, async (req, res) => {
  try {
    const { id } = req.params;
    const [updated] = await db
      .update(profilesTable)
      .set({ status: "approved", updated_at: new Date() } as any)
      .where(eq(profilesTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Cadastro não encontrado" });
      return;
    }
    const { password_hash: _ph, ...safe } = updated as any;
    res.json({ success: true, profile: safe });
  } catch (err) {
    console.error("Approve registration error:", err);
    res.status(500).json({ error: "Erro ao aprovar cadastro" });
  }
});

router.post("/admin/registrations/:id/reject", requireAdmin as any, async (req, res) => {
  try {
    const { id } = req.params;
    const [updated] = await db
      .update(profilesTable)
      .set({ status: "rejected", updated_at: new Date() } as any)
      .where(eq(profilesTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Cadastro não encontrado" });
      return;
    }
    const { password_hash: _ph, ...safe } = updated as any;
    res.json({ success: true, profile: safe });
  } catch (err) {
    console.error("Reject registration error:", err);
    res.status(500).json({ error: "Erro ao rejeitar cadastro" });
  }
});

router.delete("/admin/registrations/:id", requireAdmin as any, async (req, res) => {
  try {
    const { id } = req.params;
    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, id)).limit(1);
    if (!profile) {
      res.status(404).json({ error: "Cadastro não encontrado" });
      return;
    }
    if (profile.role === "admin") {
      res.status(403).json({ error: "Não é possível remover um administrador" });
      return;
    }
    await db.delete(profilesTable).where(eq(profilesTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("Delete registration error:", err);
    res.status(500).json({ error: "Erro ao remover cadastro" });
  }
});

router.get("/admin/users", requireAdmin as any, async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const [totalResult] = await db.select({ count: count() }).from(profilesTable);
    const total = Number(totalResult?.count || 0);

    const users = await db
      .select()
      .from(profilesTable)
      .orderBy(desc(profilesTable.created_at))
      .limit(limit)
      .offset(offset);

    res.json({
      data: users.map(({ password_hash: _ph, ...u }) => u),
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Admin users error:", err);
    res.status(500).json({ error: "Erro ao listar usuários" });
  }
});

router.get("/admin/leads", requireAdmin as any, async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const [totalResult] = await db.select({ count: count() }).from(leadsTable);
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
      .orderBy(desc(leadsTable.created_at))
      .limit(limit)
      .offset(offset);

    res.json({ data: leads, total, page, limit, total_pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error("Admin leads error:", err);
    res.status(500).json({ error: "Erro ao listar leads" });
  }
});

export default router;
