import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  vehiclesTable,
  vehicleImagesTable,
  brandsTable,
  modelsTable,
  profilesTable,
} from "@workspace/db/schema";
import { eq, and, gte, lte, desc, sql, count } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import multer from "multer";
import path from "path";
import fs from "fs";

const router: IRouter = Router();

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files allowed"));
    }
  },
});

async function buildVehicleList(filters: {
  brand_id?: string;
  model_id?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  fuel_type?: string;
  transmission?: string;
  featured?: boolean;
  advertiser_id?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(50, Math.max(1, filters.limit || 12));
  const offset = (page - 1) * limit;

  const conditions = [];
  if (filters.brand_id) conditions.push(eq(vehiclesTable.brand_id, filters.brand_id));
  if (filters.model_id) conditions.push(eq(vehiclesTable.model_id, filters.model_id));
  if (filters.year_min) conditions.push(gte(vehiclesTable.year_manufacture, filters.year_min));
  if (filters.year_max) conditions.push(lte(vehiclesTable.year_manufacture, filters.year_max));
  if (filters.price_min) conditions.push(gte(vehiclesTable.price, String(filters.price_min)));
  if (filters.price_max) conditions.push(lte(vehiclesTable.price, String(filters.price_max)));
  if (filters.fuel_type) conditions.push(eq(vehiclesTable.fuel_type, filters.fuel_type));
  if (filters.transmission) conditions.push(eq(vehiclesTable.transmission, filters.transmission));
  if (filters.featured !== undefined) conditions.push(eq(vehiclesTable.is_featured, filters.featured));
  if (filters.advertiser_id) conditions.push(eq(vehiclesTable.advertiser_id, filters.advertiser_id));
  if (filters.status) {
    conditions.push(eq(vehiclesTable.status, filters.status));
  } else if (!filters.advertiser_id) {
    conditions.push(eq(vehiclesTable.status, "ativo"));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalResult] = await db
    .select({ count: count() })
    .from(vehiclesTable)
    .where(whereClause);

  const total = Number(totalResult?.count || 0);

  const vehicles = await db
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
    .where(whereClause)
    .orderBy(desc(vehiclesTable.is_featured), desc(vehiclesTable.created_at))
    .limit(limit)
    .offset(offset);

  const vehicleIds = vehicles.map((v) => v.id);
  let coverImages: { vehicle_id: string; image_url: string }[] = [];

  if (vehicleIds.length > 0) {
    const allImages = await db
      .select({
        vehicle_id: vehicleImagesTable.vehicle_id,
        image_url: vehicleImagesTable.image_url,
        is_cover: vehicleImagesTable.is_cover,
        sort_order: vehicleImagesTable.sort_order,
      })
      .from(vehicleImagesTable)
      .orderBy(vehicleImagesTable.sort_order);
    coverImages = allImages.filter(
      (img) => vehicleIds.includes(img.vehicle_id) && img.is_cover
    );
  }

  const coverMap = new Map(coverImages.map((img) => [img.vehicle_id, img.image_url]));

  const data = vehicles.map((v) => ({
    ...v,
    price: Number(v.price),
    cover_image: coverMap.get(v.id) || null,
  }));

  return {
    data,
    total,
    page,
    limit,
    total_pages: Math.ceil(total / limit),
  };
}

router.get("/vehicles", async (req, res) => {
  try {
    const result = await buildVehicleList({
      brand_id: req.query.brand_id as string,
      model_id: req.query.model_id as string,
      year_min: req.query.year_min ? Number(req.query.year_min) : undefined,
      year_max: req.query.year_max ? Number(req.query.year_max) : undefined,
      price_min: req.query.price_min ? Number(req.query.price_min) : undefined,
      price_max: req.query.price_max ? Number(req.query.price_max) : undefined,
      fuel_type: req.query.fuel_type as string,
      transmission: req.query.transmission as string,
      featured: req.query.featured === "true" ? true : undefined,
      advertiser_id: req.query.advertiser_id as string,
      status: req.query.status as string,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 12,
    });
    res.json(result);
  } catch (err) {
    console.error("List vehicles error:", err);
    res.status(500).json({ error: "Erro ao listar veículos" });
  }
});

router.get("/vehicles/my", requireAuth as any, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const result = await buildVehicleList({
      advertiser_id: userId,
      status: req.query.status as string,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json(result);
  } catch (err) {
    console.error("List my vehicles error:", err);
    res.status(500).json({ error: "Erro ao listar seus veículos" });
  }
});

router.get("/vehicles/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [vehicle] = await db
      .select({
        id: vehiclesTable.id,
        advertiser_id: vehiclesTable.advertiser_id,
        brand_id: vehiclesTable.brand_id,
        model_id: vehiclesTable.model_id,
        title: vehiclesTable.title,
        version: vehiclesTable.version,
        year_manufacture: vehiclesTable.year_manufacture,
        year_model: vehiclesTable.year_model,
        price: vehiclesTable.price,
        mileage: vehiclesTable.mileage,
        fuel_type: vehiclesTable.fuel_type,
        transmission: vehiclesTable.transmission,
        color: vehiclesTable.color,
        doors: vehiclesTable.doors,
        plate_final: vehiclesTable.plate_final,
        description: vehiclesTable.description,
        city: vehiclesTable.city,
        state: vehiclesTable.state,
        status: vehiclesTable.status,
        whatsapp: vehiclesTable.whatsapp,
        is_featured: vehiclesTable.is_featured,
        views_count: vehiclesTable.views_count,
        whatsapp_clicks_count: vehiclesTable.whatsapp_clicks_count,
        created_at: vehiclesTable.created_at,
        updated_at: vehiclesTable.updated_at,
        brand_name: brandsTable.name,
        model_name: modelsTable.name,
        advertiser_name: profilesTable.full_name,
        advertiser_whatsapp: profilesTable.whatsapp,
        advertiser_phone: profilesTable.phone,
      })
      .from(vehiclesTable)
      .innerJoin(brandsTable, eq(vehiclesTable.brand_id, brandsTable.id))
      .innerJoin(modelsTable, eq(vehiclesTable.model_id, modelsTable.id))
      .innerJoin(profilesTable, eq(vehiclesTable.advertiser_id, profilesTable.id))
      .where(eq(vehiclesTable.id, id))
      .limit(1);

    if (!vehicle) {
      res.status(404).json({ error: "Veículo não encontrado" });
      return;
    }

    await db
      .update(vehiclesTable)
      .set({ views_count: sql`${vehiclesTable.views_count} + 1` })
      .where(eq(vehiclesTable.id, id));

    const images = await db
      .select()
      .from(vehicleImagesTable)
      .where(eq(vehicleImagesTable.vehicle_id, id))
      .orderBy(vehicleImagesTable.sort_order);

    res.json({ ...vehicle, price: Number(vehicle.price), images });
  } catch (err) {
    console.error("Get vehicle error:", err);
    res.status(500).json({ error: "Erro ao buscar veículo" });
  }
});

router.post("/vehicles/create", requireAuth as any, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const {
      brand_id, model_id, title, version, year_manufacture, year_model,
      price, mileage, fuel_type, transmission, color, doors, plate_final,
      description, city, state, status, whatsapp, is_featured, image_urls,
    } = req.body;

    if (!brand_id || !model_id || !title || !year_manufacture || !year_model || !price || !fuel_type || !transmission || !city || !state) {
      res.status(400).json({ error: "Campos obrigatórios faltando" });
      return;
    }

    const [vehicle] = await db
      .insert(vehiclesTable)
      .values({
        advertiser_id: userId,
        brand_id,
        model_id,
        title,
        version: version || null,
        year_manufacture: Number(year_manufacture),
        year_model: Number(year_model),
        price: String(price),
        mileage: mileage ? Number(mileage) : null,
        fuel_type,
        transmission,
        color: color || null,
        doors: doors ? Number(doors) : null,
        plate_final: plate_final || null,
        description: description || null,
        city,
        state,
        status: status || "ativo",
        whatsapp: whatsapp || null,
        is_featured: Boolean(is_featured),
      })
      .returning();

    if (image_urls && Array.isArray(image_urls) && image_urls.length > 0) {
      await db.insert(vehicleImagesTable).values(
        image_urls.map((url: string, i: number) => ({
          vehicle_id: vehicle.id,
          image_url: url,
          sort_order: i,
          is_cover: i === 0,
        }))
      );
    }

    const [fullVehicle] = await db
      .select({
        id: vehiclesTable.id,
        title: vehiclesTable.title,
        price: vehiclesTable.price,
        brand_name: brandsTable.name,
        model_name: modelsTable.name,
      })
      .from(vehiclesTable)
      .innerJoin(brandsTable, eq(vehiclesTable.brand_id, brandsTable.id))
      .innerJoin(modelsTable, eq(vehiclesTable.model_id, modelsTable.id))
      .where(eq(vehiclesTable.id, vehicle.id))
      .limit(1);

    const images = await db
      .select()
      .from(vehicleImagesTable)
      .where(eq(vehicleImagesTable.vehicle_id, vehicle.id));

    res.status(201).json({ ...vehicle, ...fullVehicle, price: Number(vehicle.price), images });
  } catch (err) {
    console.error("Create vehicle error:", err);
    res.status(500).json({ error: "Erro ao criar veículo" });
  }
});

router.put("/vehicles/:id/update", requireAuth as any, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    const [existing] = await db
      .select()
      .from(vehiclesTable)
      .where(and(eq(vehiclesTable.id, id), eq(vehiclesTable.advertiser_id, userId)))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "Veículo não encontrado ou sem permissão" });
      return;
    }

    const {
      brand_id, model_id, title, version, year_manufacture, year_model,
      price, mileage, fuel_type, transmission, color, doors, plate_final,
      description, city, state, status, whatsapp, is_featured, image_urls,
    } = req.body;

    const updateData: any = { updated_at: new Date() };
    if (brand_id !== undefined) updateData.brand_id = brand_id;
    if (model_id !== undefined) updateData.model_id = model_id;
    if (title !== undefined) updateData.title = title;
    if (version !== undefined) updateData.version = version;
    if (year_manufacture !== undefined) updateData.year_manufacture = Number(year_manufacture);
    if (year_model !== undefined) updateData.year_model = Number(year_model);
    if (price !== undefined) updateData.price = String(price);
    if (mileage !== undefined) updateData.mileage = Number(mileage);
    if (fuel_type !== undefined) updateData.fuel_type = fuel_type;
    if (transmission !== undefined) updateData.transmission = transmission;
    if (color !== undefined) updateData.color = color;
    if (doors !== undefined) updateData.doors = Number(doors);
    if (plate_final !== undefined) updateData.plate_final = plate_final;
    if (description !== undefined) updateData.description = description;
    if (city !== undefined) updateData.city = city;
    if (state !== undefined) updateData.state = state;
    if (status !== undefined) updateData.status = status;
    if (whatsapp !== undefined) updateData.whatsapp = whatsapp;
    if (is_featured !== undefined) updateData.is_featured = Boolean(is_featured);

    const [updated] = await db
      .update(vehiclesTable)
      .set(updateData)
      .where(eq(vehiclesTable.id, id))
      .returning();

    if (image_urls && Array.isArray(image_urls)) {
      await db.delete(vehicleImagesTable).where(eq(vehicleImagesTable.vehicle_id, id));
      if (image_urls.length > 0) {
        await db.insert(vehicleImagesTable).values(
          image_urls.map((url: string, i: number) => ({
            vehicle_id: id,
            image_url: url,
            sort_order: i,
            is_cover: i === 0,
          }))
        );
      }
    }

    const [fullVehicle] = await db
      .select({
        brand_name: brandsTable.name,
        model_name: modelsTable.name,
      })
      .from(vehiclesTable)
      .innerJoin(brandsTable, eq(vehiclesTable.brand_id, brandsTable.id))
      .innerJoin(modelsTable, eq(vehiclesTable.model_id, modelsTable.id))
      .where(eq(vehiclesTable.id, id))
      .limit(1);

    const images = await db
      .select()
      .from(vehicleImagesTable)
      .where(eq(vehicleImagesTable.vehicle_id, id));

    res.json({ ...updated, ...fullVehicle, price: Number(updated.price), images });
  } catch (err) {
    console.error("Update vehicle error:", err);
    res.status(500).json({ error: "Erro ao atualizar veículo" });
  }
});

router.delete("/vehicles/:id/delete", requireAuth as any, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const profile = (req as any).profile;
    const { id } = req.params;

    const conditions = [eq(vehiclesTable.id, id)];
    if (profile.role !== "admin") {
      conditions.push(eq(vehiclesTable.advertiser_id, userId));
    }

    const [deleted] = await db
      .delete(vehiclesTable)
      .where(and(...conditions))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Veículo não encontrado ou sem permissão" });
      return;
    }

    res.json({ success: true, message: "Veículo removido com sucesso" });
  } catch (err) {
    console.error("Delete vehicle error:", err);
    res.status(500).json({ error: "Erro ao remover veículo" });
  }
});

router.post("/upload/vehicle-image", requireAuth as any, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "Nenhum arquivo enviado" });
      return;
    }

    const { vehicle_id } = req.body;
    const ext = path.extname(req.file.originalname) || ".jpg";
    const newName = `${req.file.filename}${ext}`;
    const newPath = path.join(uploadDir, newName);
    fs.renameSync(req.file.path, newPath);

    const baseUrl = process.env.REPLIT_DEV_DOMAIN
      ? `https://${process.env.REPLIT_DEV_DOMAIN}`
      : `http://localhost:${process.env.PORT || 3001}`;

    const image_url = `${baseUrl}/api/uploads/${newName}`;
    const image_id = newName;

    if (vehicle_id) {
      const count_result = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(vehicleImagesTable)
        .where(eq(vehicleImagesTable.vehicle_id, vehicle_id));
      const existingCount = count_result[0]?.count || 0;

      await db.insert(vehicleImagesTable).values({
        vehicle_id,
        image_url,
        sort_order: existingCount,
        is_cover: existingCount === 0,
      });
    }

    res.json({ url: image_url, image_id });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Erro ao fazer upload da imagem" });
  }
});

export default router;
