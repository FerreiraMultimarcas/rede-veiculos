import { db } from "./index";
import { vehiclesTable, brandsTable, modelsTable } from "./schema";
import { eq, and } from "drizzle-orm";

async function fixModels() {
  const brands = await db.select().from(brandsTable);
  const allModels = await db.select().from(modelsTable);
  const vehicles = await db.select().from(vehiclesTable);

  const brandBySlug = new Map(brands.map(b => [b.slug, b]));
  const modelsByBrand = new Map<string, typeof allModels>();
  for (const m of allModels) {
    if (!modelsByBrand.has(m.brand_id)) modelsByBrand.set(m.brand_id, []);
    modelsByBrand.get(m.brand_id)!.push(m);
  }

  const corrections: Array<{ vehicleTitle: string; modelName: string; brandSlug: string }> = [
    { vehicleTitle: "Audi RS e-tron GT Quattro", modelName: "e-tron", brandSlug: "audi" },
  ];

  for (const c of corrections) {
    const vehicle = vehicles.find(v => v.title === c.vehicleTitle);
    if (!vehicle) { console.log(`Veículo não encontrado: ${c.vehicleTitle}`); continue; }

    const brand = brandBySlug.get(c.brandSlug);
    if (!brand) { console.log(`Marca não encontrada: ${c.brandSlug}`); continue; }

    const brandModels = modelsByBrand.get(brand.id) || [];
    const model = brandModels.find(m => m.name === c.modelName);
    if (!model) { console.log(`Modelo não encontrado: ${c.modelName}`); continue; }

    await db.update(vehiclesTable)
      .set({ model_id: model.id })
      .where(eq(vehiclesTable.id, vehicle.id));

    console.log(`✓ ${c.vehicleTitle} → modelo: ${model.name}`);
  }

  console.log("Correções concluídas.");
  process.exit(0);
}

fixModels().catch(e => { console.error(e); process.exit(1); });
