import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { profilesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { generateToken, storeSession, deleteSession, requireAuth } from "../lib/auth";

const router: IRouter = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "rede_veiculos_salt").digest("hex");
}

router.post("/auth/signup", async (req, res) => {
  try {
    const { full_name, email, password, phone, whatsapp, city, state } = req.body;
    if (!email || !password || !full_name) {
      res.status(400).json({ error: "full_name, email e password são obrigatórios" });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "A senha deve ter pelo menos 6 caracteres" });
      return;
    }

    const existing = await db.select().from(profilesTable).where(eq(profilesTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(400).json({ error: "Email já está em uso" });
      return;
    }

    const id = crypto.randomUUID();
    const [profile] = await db.insert(profilesTable).values({
      id, role: "anunciante", full_name, email,
      phone: phone || null, whatsapp: whatsapp || null,
      city: city || null, state: state || null,
      password_hash: hashPassword(password),
      is_active: true,
      status: "pending",
    }).returning();

    const { password_hash: _ph, ...safeProfile } = profile as any;
    res.status(201).json({ pending: true, profile: safeProfile });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email e password são obrigatórios" });
      return;
    }

    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.email, email)).limit(1);

    if (!profile || !profile.password_hash || profile.password_hash !== hashPassword(password)) {
      res.status(401).json({ error: "Credenciais inválidas" });
      return;
    }

    if (profile.role !== "admin") {
      if ((profile as any).status === "pending") {
        res.status(403).json({ error: "Seu cadastro está aguardando aprovação do administrador.", status: "pending" });
        return;
      }
      if ((profile as any).status === "rejected") {
        res.status(403).json({ error: "Seu cadastro foi recusado. Entre em contato pelo WhatsApp para mais informações.", status: "rejected" });
        return;
      }
    }

    if (!profile.is_active) {
      res.status(403).json({ error: "Conta desativada. Entre em contato com o suporte." });
      return;
    }

    const token = generateToken();
    storeSession(token, profile.id);
    const { password_hash: _ph, ...safeProfile } = profile as any;
    res.json({ token, profile: safeProfile });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.post("/auth/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    deleteSession(authHeader.slice(7));
  }
  res.json({ success: true });
});

router.put("/auth/change-password", requireAuth as any, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      res.status(400).json({ error: "current_password e new_password são obrigatórios" });
      return;
    }
    if (new_password.length < 6) {
      res.status(400).json({ error: "A nova senha deve ter pelo menos 6 caracteres" });
      return;
    }

    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, userId)).limit(1);
    if (!profile || profile.password_hash !== hashPassword(current_password)) {
      res.status(400).json({ error: "Senha atual incorreta" });
      return;
    }

    await db.update(profilesTable)
      .set({ password_hash: hashPassword(new_password), updated_at: new Date() })
      .where(eq(profilesTable.id, userId));

    res.json({ success: true, message: "Senha alterada com sucesso" });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ error: "Erro ao alterar senha" });
  }
});

export default router;
