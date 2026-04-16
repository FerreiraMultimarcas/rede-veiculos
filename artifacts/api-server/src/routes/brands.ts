import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { brandsTable, modelsTable } from "@workspace/db/schema";
import { eq, asc, ilike } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import crypto from "crypto";

const router: IRouter = Router();

function toTitleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .map(word => word.length > 0 ? word[0].toUpperCase() + word.slice(1) : "")
    .join(" ");
}

router.get("/brands", async (_req, res) => {
  try {
    const brands = await db.select().from(brandsTable).orderBy(asc(brandsTable.name));
    res.json(brands);
  } catch (err) {
    console.error("List brands error:", err);
    res.status(500).json({ error: "Erro ao listar marcas" });
  }
});

router.post("/brands", requireAuth as any, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== "string" || name.trim().length < 1) {
      res.status(400).json({ error: "Nome da marca é obrigatório" });
      return;
    }

    const formatted = toTitleCase(name);

    const [existing] = await db
      .select()
      .from(brandsTable)
      .where(ilike(brandsTable.name, formatted))
      .limit(1);

    if (existing) {
      res.json(existing);
      return;
    }

    const [created] = await db
      .insert(brandsTable)
      .values({ id: crypto.randomUUID(), name: formatted })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    console.error("Create brand error:", err);
    res.status(500).json({ error: "Erro ao criar marca" });
  }
});

router.get("/brands/:brandId/models", async (req, res) => {
  try {
    const { brandId } = req.params;
    const models = await db
      .select()
      .from(modelsTable)
      .where(eq(modelsTable.brand_id, brandId))
      .orderBy(asc(modelsTable.name));
    res.json(models);
  } catch (err) {
    console.error("List models error:", err);
    res.status(500).json({ error: "Erro ao listar modelos" });
  }
});

router.post("/brands/:brandId/models", requireAuth as any, async (req, res) => {
  try {
    const { brandId } = req.params;
    const { name } = req.body;

    if (!name || typeof name !== "string" || name.trim().length < 1) {
      res.status(400).json({ error: "Nome do modelo é obrigatório" });
      return;
    }

    const [brand] = await db.select().from(brandsTable).where(eq(brandsTable.id, brandId)).limit(1);
    if (!brand) {
      res.status(404).json({ error: "Marca não encontrada" });
      return;
    }

    const formatted = toTitleCase(name);

    const [existing] = await db
      .select()
      .from(modelsTable)
      .where(eq(modelsTable.brand_id, brandId))
      .limit(100);

    const dup = (await db.select().from(modelsTable).where(eq(modelsTable.brand_id, brandId)))
      .find(m => m.name.toLowerCase() === formatted.toLowerCase());

    if (dup) {
      res.json(dup);
      return;
    }

    const [created] = await db
      .insert(modelsTable)
      .values({ id: crypto.randomUUID(), brand_id: brandId, name: formatted })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    console.error("Create model error:", err);
    res.status(500).json({ error: "Erro ao criar modelo" });
  }
});

export default router;
