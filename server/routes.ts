import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertConfigSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { registerAdminRoutes } from "./routes-admin";

export async function registerRoutes(app: Express): Promise<Server> {
  // РЕГИСТРАЦИЯ АДМИНКИ
  registerAdminRoutes(app);

  // --- API ДЛЯ ПРОМОКОДОВ (YOUTUBE КАБИНЕТ) ---

  // Создание промокода
  app.post("/api/promo", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });

      const { code, discount } = req.body;
      if (!code || code.length < 3) return res.status(400).json({ error: "Invalid code" });

      const existing = await storage.getPromoByOwner(userId);
      if (existing) return res.status(400).json({ error: "You already have a promo code" });

      const promo = await storage.createPromo({
        code: code.toUpperCase(),
        discount: discount || 5,
        ownerId: userId,
        activations: 0,
        totalSavings: 0,
        successfulPurchases: 0
      });

      return res.status(201).json({ promo });
    } catch (error) {
      return res.status(500).json({ error: "Failed to create promo" });
    }
  });

  // Получение своего промокода
  app.get("/api/promo/my", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });
      const promo = await storage.getPromoByOwner(userId);
      return res.json({ promo });
    } catch (error) {
      return res.status(500).json({ error: "Internal error" });
    }
  });

  // Удаление промокода
  app.delete("/api/promo/:id", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });
      await storage.deletePromo(req.params.id, userId);
      return res.json({ message: "Deleted" });
    } catch (error) {
      return res.status(500).json({ error: "Internal error" });
    }
  });

  // --- НОВЫЕ ЭНДПОИНТЫ ДЛЯ СТРАНИЦЫ PURCHASE ---

  // 1. Проверка промокода (на лету)
  app.get("/api/promo/check", async (req: any, res: any) => {
    try {
      const { code } = req.query;
      if (!code) return res.status(400).json({ error: "No code provided" });

      const promo = await storage.getPromoByCode(code.toString().toUpperCase());
      if (!promo) return res.status(404).json({ error: "Invalid promo code" });

      return res.json({ discount: promo.discount });
    } catch (error) {
      return res.status(500).json({ error: "Check failed" });
    }
  });

  // 2. Трекинг активации и "покупки" (клика по кнопке)
  app.post("/api/promo/track-click", async (req: any, res: any) => {
    try {
      const { code } = req.body;
      if (!code) return res.status(400).json({ error: "No code provided" });

      const promo = await storage.getPromoByCode(code.toString().toUpperCase());
      if (!promo) return res.status(404).json({ error: "Promo not found" });

      // Обновляем статистику в базе данных
      const updatedPromo = await storage.updatePromoStats(promo.id, {
        activations: (promo.activations || 0) + 1,
        successfulPurchases: (promo.successfulPurchases || 0) + 1,
        // Добавляем примерную экономию (5% от условных 1000р, если нужно точно — передавай цену с фронта)
        totalSavings: (promo.totalSavings || 0) + (promo.discount || 5) 
      });

      return res.json({ success: true, stats: updatedPromo });
    } catch (error) {
      console.error("Tracking error:", error);
      return res.status(500).json({ error: "Failed to track promo" });
    }
  });


  // --- АВТОРИЗАЦИЯ: SIGNUP ---
  app.post("/api/auth/signup", async (req: any, res: any) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

      const existingUser = await storage.getUserByUsername(parsed.data.username);
      if (existingUser) return res.status(409).json({ error: "Username exists" });

      const existingEmail = await storage.getUserByEmail(parsed.data.email);
      if (existingEmail) return res.status(409).json({ error: "Email exists" });

      const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
      const user = await storage.createUser({ ...parsed.data, password: hashedPassword });

      if (req.session) req.session.userId = user.id;

      return res.status(201).json({ 
        user: { id: user.id, username: user.username, email: user.email, role: user.role, subscription: user.subscription, subscriptionEnd: user.subscriptionEnd } 
      });
    } catch (error) {
      return res.status(500).json({ error: "Signup failed" });
    }
  });

  // --- АВТОРИЗАЦИЯ: SIGNIN ---
  app.post("/api/auth/signin", async (req: any, res: any) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) return res.status(400).json({ error: "Missing data" });

      const user = await storage.getUserByUsername(username);
      if (!user) return res.status(401).json({ error: "Invalid credentials" });

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(401).json({ error: "Invalid credentials" });

      if (req.session) req.session.userId = user.id;

      return res.json({ 
        user: { id: user.id, username: user.username, email: user.email, role: user.role, subscription: user.subscription, subscriptionEnd: user.subscriptionEnd } 
      });
    } catch (error) {
      return res.status(500).json({ error: "Signin failed" });
    }
  });

  // --- АВТОРИЗАЦИЯ: ME ---
  app.get("/api/auth/me", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      return res.json({ user });
    } catch (error) {
      return res.status(500).json({ error: "Profile error" });
    }
  });

  // --- АВТОРИЗАЦИЯ: LOGOUT ---
  app.post("/api/auth/logout", (req: any, res: any) => {
    if (!req.session) return res.json({ message: "OK" });
    req.session.destroy(() => res.json({ message: "Logged out" }));
  });

  // --- CONFIGS УПРАВЛЕНИЕ ---
  app.get("/api/configs", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });
      const configs = await storage.getConfigsByUserId(userId);
      return res.json({ configs });
    } catch (error) {
      return res.status(500).json({ error: "Internal error" });
    }
  });

  app.post("/api/configs", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });
      const parsed = insertConfigSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid data" });
      const config = await storage.createConfig(userId, parsed.data);
      return res.status(201).json({ config });
    } catch (error) {
      return res.status(500).json({ error: "Internal error" });
    }
  });

  app.delete("/api/configs/:id", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });
      await storage.deleteConfig(req.params.id, userId);
      return res.json({ message: "Deleted" });
    } catch (error) {
      return res.status(500).json({ error: "Internal error" });
    }
  });

  // --- АКТИВАЦИЯ КЛЮЧА ---
  app.post("/api/auth/activate", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });

      const { key } = req.body;
      const licenseKey = await storage.getKey(key);
      if (!licenseKey || licenseKey.isUsed) return res.status(400).json({ error: "Invalid key" });

      const user = await storage.getUser(userId);
      const now = new Date();
      let currentEnd = user.subscriptionEnd ? new Date(user.subscriptionEnd) : now;
      if (currentEnd < now) currentEnd = now;

      const newEnd = new Date(currentEnd.getTime() + licenseKey.durationDays * 24 * 60 * 60 * 1000);

      await storage.updateUser(userId, { subscription: licenseKey.planId, subscriptionEnd: newEnd.toISOString() });
      await storage.updateKey(licenseKey.id, { isUsed: true, usedBy: userId, usedAt: new Date().toISOString() });

      return res.json({ message: "Activated", subscription: licenseKey.planId, subscriptionEnd: newEnd.toISOString() });
    } catch (error) {
      return res.status(500).json({ error: "Activation failed" });
    }
  });

  // --- API ДЛЯ ЛОАДЕРА (PYTHON/C++) ---
  app.post("/api/loader/check", async (req: any, res: any) => {
    try {
      const { username, password, hwid } = req.body;
      if (!username || !password || !hwid) {
        return res.status(400).json({ status: "error", message: "Missing fields" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) return res.status(404).json({ status: "error", message: "User not found" });

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(401).json({ status: "error", message: "Invalid password" });

      if (user.hwid && user.hwid !== hwid) {
        return res.status(403).json({ status: "error", message: "HWID mismatch" });
      }

      if (!user.hwid) {
        await storage.updateUser(user.id, { hwid });
      }

      const now = new Date();
      const subEnd = user.subscriptionEnd ? new Date(user.subscriptionEnd) : null;

      if (!subEnd || subEnd < now) {
        return res.status(402).json({ status: "error", message: "No active subscription" });
      }

      return res.json({ 
        status: "success", 
        expires: user.subscriptionEnd,
        role: user.role
      });
    } catch (error) {
      return res.status(500).json({ status: "error", message: "Server error" });
    }
  });

  return createServer(app);
}
