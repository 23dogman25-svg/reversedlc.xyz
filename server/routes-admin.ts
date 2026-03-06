import type { Express } from "express";
import { storage } from "./storage";

export function registerAdminRoutes(app: Express) {
// Helper to check if user has admin-level access (admin, owner, deputy_owner)
const isAdmin = async (req: any, res: any, next: any) => {
  const userId = req.session?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });
  const user = await storage.getUser(userId);
  if (!user || !['admin', 'owner', 'deputy_owner'].includes(user.role)) {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
};

// Helper to check if user has owner access
const isOwner = async (req: any, res: any, next: any) => {
  const userId = req.session?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });
  const user = await storage.getUser(userId);
  if (!user || user.role !== "owner") return res.status(403).json({ error: "Forbidden" });
  next();
};

  // 1. Получить всех пользователей
  app.get("/api/admin/users", isAdmin, async (req: any, res: any) => {
    try {
      const allUsers = await storage.getAllUsers();
      const sanitized = allUsers.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        role: u.role,
        subscription: u.subscription,
        subscriptionEnd: u.subscriptionEnd,
      }));
      return res.json({ users: sanitized });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // 2. Обновить роль или подписку юзера
  app.patch("/api/admin/users/:id", isAdmin, async (req: any, res: any) => {
    try {
      const { role, subscription } = req.body;
      const updated = await storage.updateUser(req.params.id, { role, subscription });
      if (!updated) return res.status(404).json({ error: "User not found" });
      return res.json({ user: updated });
    } catch (error) {
      return res.status(500).json({ error: "Update failed" });
    }
  });

  // 3. Удалить юзера
  app.delete("/api/admin/users/:id", isAdmin, async (req: any, res: any) => {
    try {
      const deleted = await storage.deleteUser(req.params.id);
      if (!deleted) return res.status(404).json({ error: "User not found" });
      return res.json({ message: "User deleted" });
    } catch (error) {
      return res.status(500).json({ error: "Delete failed" });
    }
  });

  // 4. Получить все лицензионные ключи
  app.get("/api/admin/keys", isAdmin, async (req: any, res: any) => {
    try {
      const allKeys = await storage.getAllKeys();
      return res.json({ keys: allKeys });
    } catch (error) {
      return res.status(500).json({ error: "Internal error" });
    }
  });

  // 5. ГЕНЕРАЦИЯ КЛЮЧЕЙ (с поддержкой количества)
  app.post("/api/admin/keys/generate", isAdmin, async (req: any, res: any) => {
    try {
      const { planId, durationDays, count } = req.body;
      const amount = parseInt(count) || 1;

      if (!planId || !durationDays) {
        return res.status(400).json({ error: "Missing planId or durationDays" });
      }

      const generateSegment = (len: number) => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let result = "";
        for (let i = 0; i < len; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
      };

      const newKeys = [];
      for (let i = 0; i < amount; i++) {
        const keyString = `REV-${generateSegment(4)}-${generateSegment(4)}-${generateSegment(4)}`;
        const key = await storage.createKey({
          key: keyString,
          planId,
          durationDays: parseInt(durationDays),
          isUsed: false
        });
        newKeys.push(key);
      }

      return res.status(201).json({ keys: newKeys });
    } catch (error) {
      console.error("Key gen error:", error);
      return res.status(500).json({ error: "Generation failed" });
    }
  });

  // 6. Получить все промокоды (админ)
  app.get("/api/admin/promos", isAdmin, async (req: any, res: any) => {
    try {
      const promos = await storage.getAllPromos();
      return res.json({ promos });
    } catch (error) {
      return res.status(500).json({ error: "Internal error" });
    }
  });
}