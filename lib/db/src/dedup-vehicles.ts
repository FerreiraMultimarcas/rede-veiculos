import { db } from "./index";
import { vehiclesTable, vehicleImagesTable } from "./schema";
import { desc, eq } from "drizzle-orm";

async function dedup() {
  const all = await db.select().from(vehiclesTable).orderBy(desc(vehiclesTable.created_at));
  const seen = new Map<string, string>();
  const toDelete: string[] = [];
  for (const v of all) {
    if (seen.has(v.title)) {
      toDelete.push(v.id);
    } else {
      seen.set(v.title, v.id);
    }
  }
  if (toDelete.length === 0) { console.log("Sem duplicatas."); process.exit(0); }
  for (const id of toDelete) {
    await db.delete(vehicleImagesTable).where(eq(vehicleImagesTable.vehicle_id, id));
    await db.delete(vehiclesTable).where(eq(vehiclesTable.id, id));
    console.log("Removido:", id);
  }
  console.log(toDelete.length, "duplicatas removidas.");
  process.exit(0);
}
dedup().catch(e => { console.error(e); process.exit(1); });
