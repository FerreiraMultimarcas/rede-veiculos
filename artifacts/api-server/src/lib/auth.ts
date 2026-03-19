import { Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import { profilesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const SESSIONS = new Map<string, string>();

export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function storeSession(token: string, userId: string): void {
  SESSIONS.set(token, userId);
}

export function getSessionUserId(token: string): string | undefined {
  return SESSIONS.get(token);
}

export function deleteSession(token: string): void {
  SESSIONS.delete(token);
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = authHeader.slice(7);
  const userId = getSessionUserId(token);
  if (!userId) {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }
  const [profile] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.id, userId))
    .limit(1);
  if (!profile) {
    res.status(401).json({ error: "User not found" });
    return;
  }
  (req as any).userId = userId;
  (req as any).profile = profile;
  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, async () => {
    const profile = (req as any).profile;
    if (!profile || profile.role !== "admin") {
      res.status(403).json({ error: "Forbidden: Admin access required" });
      return;
    }
    next();
  });
}
