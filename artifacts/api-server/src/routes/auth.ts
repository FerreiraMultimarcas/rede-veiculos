import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { profilesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { generateToken, storeSession, deleteSession, getSessionUserId } from "../lib/auth";

const router: IRouter = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "rede_veiculos_salt").digest("hex");
}

const PASSWORD_STORE = new Map<string, string>();

router.post("/auth/signup", async (req, res) => {
  try {
    const { full_name, email, password, phone, whatsapp, city, state } = req.body;
    if (!email || !password || !full_name) {
      res.status(400).json({ error: "full_name, email e password são obrigatórios" });
      return;
    }

    const existing = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.email, email))
      .limit(1);
    if (existing.length > 0) {
      res.status(400).json({ error: "Email já está em uso" });
      return;
    }

    const id = crypto.randomUUID();
    const [profile] = await db
      .insert(profilesTable)
      .values({
        id,
        role: "anunciante",
        full_name,
        email,
        phone: phone || null,
        whatsapp: whatsapp || null,
        city: city || null,
        state: state || null,
        is_active: true,
      })
      .returning();

    PASSWORD_STORE.set(id, hashPassword(password));
    const token = generateToken();
    storeSession(token, id);

    res.status(201).json({ token, profile });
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

    const [profile] = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.email, email))
      .limit(1);

    if (!profile) {
      res.status(401).json({ error: "Credenciais inválidas" });
      return;
    }

    const stored = PASSWORD_STORE.get(profile.id);
    if (!stored || stored !== hashPassword(password)) {
      res.status(401).json({ error: "Credenciais inválidas" });
      return;
    }

    const token = generateToken();
    storeSession(token, profile.id);
    res.json({ token, profile });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.post("/auth/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    deleteSession(token);
  }
  res.json({ success: true });
});

export default router;
