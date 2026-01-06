import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertConfigSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { registerAdminRoutes } from "./routes-admin";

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

  // Activate license key
  app.post("/api/auth/activate", async (req: any, res: any) => {
    try {
      const userId = req.session?.userId;
      if (!userId) return res.status(401).json({ error: "Not authenticated" });

      const { key } = req.body;
      if (!key) return res.status(400).json({ error: "Key is required" });

      const licenseKey = await storage.getKey(key);
      if (!licenseKey || licenseKey.isUsed) {
        return res.status(400).json({ error: "Invalid or already used key" });
      }

      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ error: "User not found" });

      // Calculate new subscription end
      const now = new Date();
      let currentEnd = user.subscriptionEnd ? new Date(user.subscriptionEnd) : now;
      if (currentEnd < now) currentEnd = now;

      const newEnd = new Date(currentEnd.getTime() + licenseKey.durationDays * 24 * 60 * 60 * 1000);

      await storage.updateUser(userId, {
        subscription: licenseKey.planId,
        subscriptionEnd: newEnd.toISOString()
      });

      await storage.updateKey(licenseKey.id, {
        isUsed: true,
        usedBy: userId,
        usedAt: new Date().toISOString()
      });

      return res.json({ 
        message: "Key activated successfully",
        subscription: licenseKey.planId,
        subscriptionEnd: newEnd.toISOString()
      });
    } catch (error) {
      console.error("Activation error:", error);
      return res.status(500).json({ error: "Internal error" });
    }
  });

  return httpServer;
}
