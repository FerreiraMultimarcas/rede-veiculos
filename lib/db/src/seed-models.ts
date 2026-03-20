import { db } from "./index";
import { brandsTable, modelsTable } from "./schema";
import { eq } from "drizzle-orm";

const BRAND_MODELS: Record<string, string[]> = {
  "audi": ["A3", "A4", "A5", "A6", "A7", "A8", "Q3", "Q5", "Q7", "Q8", "TT", "R8", "e-tron", "RS3", "RS4", "RS5", "RS6", "RS7", "S3", "S4"],
  "bmw": ["118i", "120i", "218i", "220i", "320i", "330i", "340i", "420i", "430i", "440i", "520i", "530i", "540i", "M3", "M4", "M5", "M8", "X1", "X3", "X5"],
  "caoa-chery": ["Arrizo 5", "Arrizo 6", "Tiggo 2", "Tiggo 3", "Tiggo 5x", "Tiggo 7", "Tiggo 8"],
  "chevrolet": ["Onix", "Onix Plus", "Tracker", "Montana", "Equinox", "Blazer", "Spin", "S10", "Trailblazer", "Camaro", "Corvette"],
  "citroen": ["C3", "C3 Aircross", "C4 Cactus", "Berlingo"],
  "fiat": ["Mobi", "Argo", "Cronos", "Pulse", "Fastback", "Toro", "Ducato", "Strada", "500", "Fiorino"],
  "ford": ["Ka", "Bronco", "Ranger", "Edge", "Territory", "Mustang", "Maverick", "Transit"],
  "honda": ["Civic", "City", "Fit", "HR-V", "CR-V", "WR-V", "Accord", "CB 500"],
  "hyundai": ["HB20", "HB20S", "Creta", "Tucson", "Santa Fe", "Sonata", "Azera", "i30"],
  "jeep": ["Renegade", "Compass", "Commander", "Cherokee", "Grand Cherokee", "Wrangler", "Gladiator"],
  "kia": ["Picanto", "Rio", "Cerato", "Sportage", "Sorento", "Stinger", "EV6", "Carnival"],
  "land-rover": ["Defender", "Discovery", "Discovery Sport", "Range Rover", "Range Rover Sport", "Range Rover Velar", "Range Rover Evoque"],
  "mercedes-benz": ["A 200", "C 180", "C 300", "E 300", "GLA 200", "GLB 200", "GLC 300", "GLE 400", "Classe G", "AMG GT", "S 500"],
  "mitsubishi": ["Eclipse Cross", "Outlander", "L200 Triton", "Pajero Sport", "ASX"],
  "nissan": ["March", "Versa", "Sentra", "Kicks", "Frontier", "X-Trail", "Leaf"],
  "peugeot": ["208", "2008", "3008", "5008", "408", "Partner"],
  "renault": ["Kwid", "Sandero", "Logan", "Duster", "Captur", "Stepway", "Oroch", "Master"],
  "toyota": ["Etios", "Yaris", "Corolla", "Camry", "Hilux", "Hilux SW4", "RAV4", "Land Cruiser", "C-HR", "bZ4X"],
  "volkswagen": ["Gol", "Polo", "Virtus", "Golf", "T-Cross", "T-Roc", "Tiguan", "Amarok", "Nivus", "Saveiro"],
  "volvo": ["S60", "S90", "V60", "XC40", "XC60", "XC90", "C40"],
};

function toSlug(name: string) {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

async function seedModels() {
  const brands = await db.select().from(brandsTable);
  const brandMap = new Map(brands.map(b => [b.slug, b]));

  let totalInserted = 0;

  for (const [brandSlug, modelNames] of Object.entries(BRAND_MODELS)) {
    const brand = brandMap.get(brandSlug);
    if (!brand) { console.warn(`Brand not found: ${brandSlug}`); continue; }

    const existingModels = await db.select().from(modelsTable).where(eq(modelsTable.brand_id, brand.id));
    const existingSlugs = new Set(existingModels.map(m => m.slug));

    const toInsert = modelNames
      .map(name => ({ brand_id: brand.id, name, slug: toSlug(name) }))
      .filter(m => !existingSlugs.has(m.slug));

    if (toInsert.length > 0) {
      await db.insert(modelsTable).values(toInsert);
      totalInserted += toInsert.length;
      console.log(`✓ ${brand.name}: +${toInsert.length} modelos`);
    } else {
      console.log(`  ${brand.name}: já possui modelos`);
    }
  }

  console.log(`\n${totalInserted} modelos inseridos.`);
  process.exit(0);
}

seedModels().catch(err => { console.error(err); process.exit(1); });
