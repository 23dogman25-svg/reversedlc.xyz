import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertConfigSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { registerAdminRoutes } from "./routes-admin";

export async function registerRoutes(app: Express): Promise<Server> {
  // Подключение админ-панели
  registerAdminRoutes(app);

  // --- API ДЛЯ ЛОАДЕРА (ОБРАБАТЫВАЕТ ЗАПРОСЫ ОТ PYTHON) ---
  app.post("/api/loader/check", async (req: any, res: any) => {
    try {
      const { username, password, hwid } = req.body;

      if (!username || !password || !hwid) {
        return res
          .status(400)
          .json({
            status: "error",
            message: "Не все данные переданы лоадером",
          });
      }

      // 1. Поиск пользователя в базе данных сайта
      const user = await storage.getUserByUsername(username);
      if (!user) {
        // Ответ лоадеру, если юзера нет
        return res.status(404).json({
          status: "error",
          message:
            "Пользователь не найден. Зарегистрируйтесь на https://reversedlc.xyz",
        });
      }

      // 2. Проверка пароля
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res
          .status(401)
          .json({ status: "error", message: "Неверный логин или пароль" });
      }

      // 3. Проверка подписки
      const now = new Date();
      const subEnd = user.subscriptionEnd
        ? new Date(user.subscriptionEnd)
        : null;

      // Если подписки нет или время вышло
      if (!subEnd || subEnd < now) {
        return res.status(402).json({
          status: "error",
          message:
            "Подписка истекла! Продлите её в личном кабинете: https://reversedlc.xyz/profile",
        });
      }

      // 4. Проверка привязки HWID (Железа)
      if (user.hwid && user.hwid !== hwid) {
        return res.status(403).json({
          status: "error",
          message:
            "Ошибка HWID! Ваша подписка привязана к другому ПК. Сброс HWID доступен на сайте.",
        });
      }

      // Если заходит первый раз - привязываем железо
      if (!user.hwid) {
        await storage.updateUser(user.id, { hwid });
      }

      // ВСЁ ОК: Отправляем лоадеру "добро"
      return res.json({
        status: "success",
        expires: user.subscriptionEnd,
        role: user.role,
      });
    } catch (error) {
      console.error("Loader API Error:", error);
      return res
        .status(500)
        .json({ status: "error", message: "Ошибка сервера reversedlc.xyz" });
    }
  });

  // --- АКТИВАЦИЯ КЛЮЧЕЙ НА САЙТЕ ---
  app.post("/api/keys/activate", async (req: any, res: any) => {
    try {
      const { key, userId } = req.body;
      const licenseKey = await storage.getKey(key);

      if (!licenseKey || licenseKey.isUsed) {
        return res
          .status(400)
          .json({ error: "Ключ не найден или уже активирован" });
      }

      const user = await storage.getUser(userId);
      const now = new Date();
      // Если подписка активна, продлеваем её. Если нет - начинаем с текущего момента.
      let currentEnd = user.subscriptionEnd
        ? new Date(user.subscriptionEnd)
        : now;
      if (currentEnd < now) currentEnd = now;

      const newEnd = new Date(
        currentEnd.getTime() + licenseKey.durationDays * 24 * 60 * 60 * 1000,
      );

      const updatedUser = await storage.updateUser(userId, {
        subscription: licenseKey.planId,
        subscriptionEnd: newEnd.toISOString(),
      });

      // Помечаем ключ как использованный
      await storage.updateKey(licenseKey.id, {
        isUsed: true,
        usedBy: userId,
        usedAt: new Date().toISOString(),
      });

      return res.json({ success: true, user: updatedUser });
    } catch (e) {
      return res.status(500).json({ error: "Ошибка активации ключа" });
    }
  });

  // --- АВТОРИЗАЦИЯ НА САЙТЕ (LOGIN) ---
  app.post("/api/auth/signin", async (req: any, res: any) => {
    const { username, password } = req.body;
    const user = await storage.getUserByUsername(username);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Неверные данные для входа" });
    }
    if (req.session) req.session.userId = user.id;
    return res.json({ user });
  });

  // --- РЕГИСТРАЦИЯ НА САЙТЕ (SIGNUP) ---
  app.post("/api/auth/signup", async (req: any, res: any) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({ error: "Некорректные данные" });

      const existingUser = await storage.getUserByUsername(
        parsed.data.username,
      );
      if (existingUser)
        return res.status(409).json({ error: "Этот логин уже занят" });

      const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
      const user = await storage.createUser({
        ...parsed.data,
        password: hashedPassword,
      });

      if (req.session) req.session.userId = user.id;
      return res.status(201).json({ user });
    } catch (error) {
      return res.status(500).json({ error: "Ошибка регистрации" });
    }
  });

  // Получение текущего юзера
  app.get("/api/auth/me", async (req: any, res: any) => {
    const userId = req.session?.userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });
    const user = await storage.getUser(userId);
    return res.json({ user });
  });

  // Обновление аватарки
  app.patch("/api/user/avatar", async (req: any, res: any) => {
    const userId = req.session?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    const { avatarUrl } = req.body;
    if (typeof avatarUrl !== 'string') return res.status(400).json({ error: "Invalid avatar URL" });
    
    try {
      const updated = await storage.updateUser(userId, { avatarUrl });
      return res.json({ user: updated });
    } catch (e) {
      return res.status(500).json({ error: "Failed to update avatar" });
    }
  });

  // Выход
  app.post("/api/auth/logout", (req: any, res: any) => {
    req.session?.destroy(() => res.json({ message: "Logged out" }));
  });

  return createServer(app);
}
