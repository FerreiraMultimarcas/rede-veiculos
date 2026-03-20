import { db } from "./index";
import { profilesTable, vehiclesTable, vehicleImagesTable, brandsTable, modelsTable } from "./schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

function hashPassword(pw: string) {
  return crypto.createHash("sha256").update(pw + "rede_veiculos_salt").digest("hex");
}

const VEHICLES = [
  {
    brand_slug: "porsche", model_name: "911 Carrera",
    title: "Porsche 911 Carrera S 3.0", version: "S 3.0 24V H6 PDK",
    price: "985000", year_manufacture: 2021, year_model: 2022, mileage: 12500,
    fuel_type: "Gasolina", transmission: "Automático", color: "Preto", doors: 2,
    plate_final: "9", city: "São Paulo", state: "SP", status: "ativo", is_featured: true,
    description: "Veículo impecável, único dono, todas as revisões em concessionária. PPF frontal, vitrificação de pintura e interior terracota exclusivo.",
    image_urls: ["https://images.unsplash.com/photo-1503376713246-ce3804825921?w=1200&q=80",
                 "https://images.unsplash.com/photo-1580274455191-1c62238fa333?w=1200&q=80"],
  },
  {
    brand_slug: "bmw", model_name: "M3",
    title: "BMW M3 Competition 3.0 Bi-Turbo", version: "Competition xDrive 510cv",
    price: "749900", year_manufacture: 2022, year_model: 2023, mileage: 5000,
    fuel_type: "Gasolina", transmission: "Automático", color: "Branco", doors: 4,
    plate_final: "3", city: "Curitiba", state: "PR", status: "ativo", is_featured: true,
    description: "Exemplar único, apenas 5.000 km rodados. Pacote Carbon, banco M em couro merino, head-up display. Único dono, em perfeito estado.",
    image_urls: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&q=80"],
  },
  {
    brand_slug: "audi", model_name: "RS e-tron GT",
    title: "Audi RS e-tron GT Quattro", version: "RS 600cv 4WD",
    price: "1150000", year_manufacture: 2023, year_model: 2024, mileage: 1200,
    fuel_type: "Elétrico", transmission: "Automático", color: "Cinza", doors: 4,
    plate_final: "7", city: "Rio de Janeiro", state: "RJ", status: "ativo", is_featured: true,
    description: "O futuro do desempenho elétrico. 600cv, 0 a 100 km/h em 3,3 segundos. Teto panorâmico, Matrix LED, assistentes de condução completos.",
    image_urls: ["https://images.unsplash.com/photo-1614200187524-dc4b892acf16?w=1200&q=80"],
  },
  {
    brand_slug: "mercedes-benz", model_name: "Classe G",
    title: "Mercedes-Benz G 63 AMG V8", version: "AMG 585cv 4Matic",
    price: "1850000", year_manufacture: 2022, year_model: 2022, mileage: 18000,
    fuel_type: "Gasolina", transmission: "Automático", color: "Preto", doors: 4,
    plate_final: "1", city: "Goiânia", state: "GO", status: "ativo", is_featured: true,
    description: "O ícone dos SUVs de alto desempenho. Motor V8 Biturbo 585cv, interior Night Package. Revisões em concessionária, impecável.",
    image_urls: ["https://images.unsplash.com/photo-1520031441872-265e4ff70366?w=1200&q=80"],
  },
  {
    brand_slug: "toyota", model_name: "Hilux SW4",
    title: "Toyota Hilux SW4 Diamond 2.8 4x4", version: "Diamond AT 204cv",
    price: "389900", year_manufacture: 2023, year_model: 2024, mileage: 4500,
    fuel_type: "Diesel", transmission: "Automático", color: "Prata", doors: 5,
    plate_final: "2", city: "Brasília", state: "DF", status: "ativo", is_featured: false,
    description: "Top de linha com todos os itens. Teto solar panorâmico, couro, câmera 360°, assistente de partida em rampa. Garantia de fábrica.",
    image_urls: ["https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=1200&q=80"],
  },
  {
    brand_slug: "chevrolet", model_name: "Camaro",
    title: "Chevrolet Camaro SS V8 6.2", version: "SS 455cv 6.2 V8 AT",
    price: "529000", year_manufacture: 2022, year_model: 2023, mileage: 9800,
    fuel_type: "Gasolina", transmission: "Automático", color: "Vermelho", doors: 2,
    plate_final: "6", city: "Porto Alegre", state: "RS", status: "ativo", is_featured: false,
    description: "Muscle car americano em estado impecável. Motor V8 6.2L de 455cv, escapamento Borla, rodas de 20 polegadas. Sem arranhões ou avarias.",
    image_urls: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&q=80"],
  },
];

async function seedVehicles() {
  console.log("Seeding vehicles...");

  const brands = await db.select().from(brandsTable);
  const models = await db.select().from(modelsTable);
  const brandMap = new Map(brands.map(b => [b.slug, b]));
  const modelsByBrand = new Map<string, typeof models>();
  for (const m of models) {
    if (!modelsByBrand.has(m.brand_id)) modelsByBrand.set(m.brand_id, []);
    modelsByBrand.get(m.brand_id)!.push(m);
  }

  let advertiser = (await db.select().from(profilesTable).where(eq(profilesTable.email, "admin@redeveiculos.com.br")).limit(1))[0];
  if (!advertiser) {
    const id = crypto.randomUUID();
    [advertiser] = await db.insert(profilesTable).values({
      id, role: "admin", full_name: "Rede Veículos Oficial",
      email: "admin@redeveiculos.com.br", phone: "11999999999", whatsapp: "11999999999",
      city: "São Paulo", state: "SP", password_hash: hashPassword("Admin@2025"), is_active: true,
    }).returning();
    console.log("✓ Admin criado: admin@redeveiculos.com.br / Admin@2025");
  } else {
    console.log("✓ Admin já existe");
  }

  for (const v of VEHICLES) {
    const brand = brandMap.get(v.brand_slug);
    if (!brand) { console.warn(`Marca não encontrada: ${v.brand_slug}`); continue; }

    const brandModels = modelsByBrand.get(brand.id) || [];
    const model = brandModels.find(m => m.name === v.model_name) || brandModels[0];
    if (!model) { console.warn(`Modelo não encontrado para: ${v.brand_slug}`); continue; }

    const vehicleId = crypto.randomUUID();
    await db.insert(vehiclesTable).values({
      id: vehicleId, advertiser_id: advertiser.id,
      brand_id: brand.id, model_id: model.id,
      title: v.title, version: v.version, price: v.price,
      year_manufacture: v.year_manufacture, year_model: v.year_model,
      mileage: v.mileage, fuel_type: v.fuel_type, transmission: v.transmission,
      color: v.color, doors: v.doors, plate_final: v.plate_final,
      description: v.description, city: v.city, state: v.state,
      status: v.status as any, whatsapp: "11999999999", is_featured: v.is_featured,
    });

    if (v.image_urls.length > 0) {
      await db.insert(vehicleImagesTable).values(
        v.image_urls.map((url, i) => ({ vehicle_id: vehicleId, image_url: url, sort_order: i, is_cover: i === 0 }))
      );
    }
    console.log(`✓ ${v.title}`);
  }

  console.log("\nSeed concluído com sucesso!");
  process.exit(0);
}

seedVehicles().catch(err => { console.error(err); process.exit(1); });
