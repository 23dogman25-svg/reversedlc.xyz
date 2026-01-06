import type { Express } from "express";
import { storage } from "./storage";
import { nanoid } from "nanoid";

export async function registerAdminRoutes(app: Express) {
  // ... (keep existing user routes)

  // License Keys Management
  app.get("/api/admin/keys", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      const user = await storage.getUser(userId);
      if (!user || user.role !== "admin") return res.status(403).json({ error: "Unauthorized" });

      const allKeys = await storage.getAllKeys();
      return res.json({ keys: allKeys });
    } catch (error) {
      return res.status(500).json({ error: "Internal error" });
    }
  });

  app.post("/api/admin/keys/generate", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      const user = await storage.getUser(userId);
      if (!user || user.role !== "admin") return res.status(403).json({ error: "Unauthorized" });

      const { planId, durationDays } = req.body;
      if (!planId || !durationDays) return res.status(400).json({ error: "Missing data" });

      // Format: REV-XXXX-XXXX-XXXX
      const generateSegment = (len: number) => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let result = "";
        for (let i = 0; i < len; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
      };

      const keyString = `REV-${generateSegment(4)}-${generateSegment(4)}-${generateSegment(4)}`;

      const newKey = await storage.createKey({
        key: keyString,
        planId,
        durationDays: parseInt(durationDays),
        isUsed: false
      });

      return res.status(201).json({ key: newKey });
    } catch (error) {
      console.error("Key generation error:", error);
      return res.status(500).json({ error: "Internal error" });
    }
  });

  // Keep existing routes...
  // Get all users (admin only)
  app.get("/api/admin/users", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(userId);
      if (!user || user.role !== "admin") {
        return res.status(403).json({ error: "Not authorized" });
      }

      const allUsers = await storage.getAllUsers();
      const sanitized = allUsers.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        role: u.role,
        subscription: u.subscription,
      }));

      return res.json({ users: sanitized });
    } catch (error) {
      console.error("Get users error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update user (admin only)
  app.patch("/api/admin/users/:id", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const admin = await storage.getUser(userId);
      if (!admin || admin.role !== "admin") {
        return res.status(403).json({ error: "Not authorized" });
      }

      const { role, subscription } = req.body;
      const updates: any = {};
      if (role) updates.role = role;
      if (subscription) updates.subscription = subscription;

      const updated = await storage.updateUser(req.params.id, updates);
      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json({ user: updated });
    } catch (error) {
      console.error("Update user error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete user (admin only)
  app.delete("/api/admin/users/:id", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const admin = await storage.getUser(userId);
      if (!admin || admin.role !== "admin") {
        return res.status(403).json({ error: "Not authorized" });
      }

      const deleted = await storage.deleteUser(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json({ message: "User deleted" });
    } catch (error) {
      console.error("Delete user error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });
}
