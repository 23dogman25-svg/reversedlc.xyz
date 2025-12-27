import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertConfigSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { registerAdminRoutes } from "./routes-admin";

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register admin routes
  await registerAdminRoutes(app);
  
  // Sign up route
  app.post("/api/auth/signup", async (req: any, res: any) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input" });
      }

      const existingUser = await storage.getUserByUsername(parsed.data.username);
      if (existingUser) {
        return res.status(409).json({ error: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(parsed.data.email);
      if (existingEmail) {
        return res.status(409).json({ error: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

      const user = await storage.createUser({
        ...parsed.data,
        password: hashedPassword,
      });

      if (req.session) {
        req.session.userId = user.id;
      }

      return res.status(201).json({ 
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          subscription: user.subscription,
          subscriptionEnd: user.subscriptionEnd,
        } 
      });
    } catch (error) {
      console.error("Signup error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Sign in route
  app.post("/api/auth/signin", async (req: any, res: any) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: "Missing credentials" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      if (req.session) {
        req.session.userId = user.id;
      }

      return res.json({ 
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          subscription: user.subscription,
          subscriptionEnd: user.subscriptionEnd,
        } 
      });
    } catch (error) {
      console.error("Signin error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get profile route
  app.get("/api/auth/me", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json({ 
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          subscription: user.subscription,
          subscriptionEnd: user.subscriptionEnd,
        } 
      });
    } catch (error) {
      console.error("Get profile error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Logout route
  app.post("/api/auth/logout", (req: any, res: any) => {
    if (!req.session) {
      return res.json({ message: "Logged out" });
    }
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      return res.json({ message: "Logged out" });
    });
  });

  // Get user configs
  app.get("/api/configs", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const userConfigs = await storage.getConfigsByUserId(userId);
      return res.json({ configs: userConfigs });
    } catch (error) {
      console.error("Get configs error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Upload config
  app.post("/api/configs", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const parsed = insertConfigSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid config data" });
      }

      const config = await storage.createConfig(userId, parsed.data);
      return res.status(201).json({ config });
    } catch (error) {
      console.error("Create config error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete config
  app.delete("/api/configs/:id", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const deleted = await storage.deleteConfig(req.params.id, userId);
      if (!deleted) {
        return res.status(404).json({ error: "Config not found" });
      }

      return res.json({ message: "Config deleted" });
    } catch (error) {
      console.error("Delete config error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Plans API
  app.get("/api/plans", async (_req: any, res: any) => {
    try {
      const plans = await storage.getAllPlans();
      res.json({ plans });
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch plans" });
    }
  });

  // Promo Codes API
  app.get("/api/promo/check", async (req: any, res: any) => {
    const { code } = req.query;
    if (!code) return res.status(400).json({ error: "Code required" });
    
    try {
      const promo = await storage.getPromoCode(code as string);
      if (!promo) return res.status(404).json({ error: "Not found" });
      res.json({ promo });
    } catch (err) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/promo/my", async (req: any, res: any) => {
    const userId = req.session?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    
    try {
      const promos = await storage.getPromoCodesByOwner(userId);
      res.json({ promo: promos[0] });
    } catch (err) {
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post("/api/promo", async (req: any, res: any) => {
    const userId = req.session?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    
    const user = await storage.getUser(userId);
    if (!user || (user.role !== 'youtuber' && user.role !== 'admin')) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { code, discount } = req.body;
    try {
      const existing = await storage.getPromoCode(code);
      if (existing) return res.status(400).json({ error: "Code already exists" });

      const myPromos = await storage.getPromoCodesByOwner(userId);
      if (myPromos.length >= 1 && user.role !== 'admin') {
        return res.status(400).json({ error: "Limit reached" });
      }

      const promo = await storage.createPromoCode({
        code: code.toUpperCase(),
        discount,
        ownerId: userId,
        activations: 0,
        successfulPurchases: 0,
        totalSavings: 0
      });
      res.json({ promo });
    } catch (err) {
      res.status(500).json({ error: "Failed to create" });
    }
  });

  app.delete("/api/promo/:id", async (req: any, res: any) => {
    const userId = req.session?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    
    try {
      const success = await storage.deletePromoCode(req.params.id);
      res.json({ success });
    } catch (err) {
      res.status(500).json({ error: "Failed to delete" });
    }
  });

  return httpServer;
}
