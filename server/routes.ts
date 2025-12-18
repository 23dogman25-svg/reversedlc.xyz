import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { Session } from "express-session";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Sign up route
  app.post("/api/auth/signup", async (req: Request, res: any) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid input" });
      }

      // Check if user exists
      const existingUser = await storage.getUserByUsername(parsed.data.username);
      if (existingUser) {
        return res.status(409).json({ error: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(parsed.data.email);
      if (existingEmail) {
        return res.status(409).json({ error: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

      // Create user
      const user = await storage.createUser({
        ...parsed.data,
        password: hashedPassword,
      });

      // Set session
      if (req.session) {
        (req.session as any).userId = user.id;
      }

      return res.status(201).json({ 
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        } 
      });
    } catch (error) {
      console.error("Signup error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Sign in route
  app.post("/api/auth/signin", async (req: Request, res: any) => {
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

      // Set session
      if (req.session) {
        (req.session as any).userId = user.id;
      }

      return res.json({ 
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        } 
      });
    } catch (error) {
      console.error("Signin error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get profile route
  app.get("/api/auth/me", async (req: Request, res: any) => {
    try {
      const userId = req.session ? (req.session as any).userId : null;
      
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
        } 
      });
    } catch (error) {
      console.error("Get profile error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Logout route
  app.post("/api/auth/logout", (req: Request, res: any) => {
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

  return httpServer;
}
