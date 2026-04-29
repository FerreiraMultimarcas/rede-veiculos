import { Router, type IRouter } from "express";
import crypto from "crypto";
import { db } from "@workspace/db";
import { profilesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const SECRET_KEY = "Qazwsx14@21";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "rede_veiculos_salt").digest("hex");
}

router.post("/admin-setup/:secret", async (req, res) => {
  try {
    const { secret } = req.params;
    if (secret !== SECRET_KEY) {
      res.status(404).json({ error: "Rota não encontrada" });
      return;
    }

    const { full_name, email, password, phone, whatsapp } = req.body;

    if (!email || !password || !full_name) {
      res.status(400).json({ error: "Nome, e-mail e senha são obrigatórios" });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "A senha deve ter no mínimo 6 caracteres" });
      return;
    }

    const [existing] = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.email, email))
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(profilesTable)
        .set({
          full_name,
          password_hash: hashPassword(password),
          role: "admin",
          status: "approved",
          is_active: true,
          phone: phone || existing.phone,
          whatsapp: whatsapp || existing.whatsapp,
          updated_at: new Date(),
        })
        .where(eq(profilesTable.id, existing.id))
        .returning();

      res.json({
        message: `Administrador atualizado: ${updated.email}`,
        admin: { id: updated.id, email: updated.email, full_name: updated.full_name, role: updated.role },
      });
      return;
    }

    const [created] = await db
      .insert(profilesTable)
      .values({
        id: crypto.randomUUID(),
        full_name,
        email,
        phone: phone || null,
        whatsapp: whatsapp || null,
        password_hash: hashPassword(password),
        role: "admin",
        status: "approved",
        is_active: true,
      })
      .returning();

    res.status(201).json({
      message: `Administrador criado: ${created.email}`,
      admin: { id: created.id, email: created.email, full_name: created.full_name, role: created.role },
    });
  } catch (err) {
    console.error("Admin setup error:", err);
    res.status(500).json({ error: "Erro ao criar administrador" });
  }
});

export default router;
