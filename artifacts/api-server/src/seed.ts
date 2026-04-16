import crypto from "crypto";
import { db } from "@workspace/db";
import { profilesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "rede_veiculos_salt").digest("hex");
}

export async function seedAdmin() {
  try {
    const adminEmail = "admin@redeveiculos.com.br";
    const [existing] = await db
      .select({ id: profilesTable.id })
      .from(profilesTable)
      .where(eq(profilesTable.email, adminEmail))
      .limit(1);

    if (existing) {
      console.log("Admin já existe, pulando seed.");
      return;
    }

    await db.insert(profilesTable).values({
      id: crypto.randomUUID(),
      full_name: "Administrador",
      email: adminEmail,
      phone: "11988502098",
      whatsapp: "5511988502098",
      city: "São Paulo",
      state: "SP",
      password_hash: hashPassword("Admin@2025"),
      role: "admin",
      status: "approved",
    });

    console.log("✅ Admin criado com sucesso: admin@redeveiculos.com.br");
  } catch (err) {
    console.error("Erro ao criar admin:", err);
  }
}
