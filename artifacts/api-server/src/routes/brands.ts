import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { brandsTable, modelsTable } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/brands", async (_req, res) => {
  try {
    const brands = await db
      .select()
      .from(brandsTable)
      .orderBy(asc(brandsTable.name));
    res.json(brands);
  } catch (err) {
    console.error("List brands error:", err);
    res.status(500).json({ error: "Erro ao listar marcas" });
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

export default router;
