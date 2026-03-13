import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema } from "../schema";
import bcrypt from "bcrypt";
import { registerAdminRoutes } from "./routes-admin";
import multer from "multer";
import path from "path";
import fs from "fs";
import type { Session, SessionData } from "express-session";

// Определяем тип для запросов, где мы ожидаем аутентифицированного пользователя
interface AuthenticatedRequest extends Request {
  session: Session & Partial<SessionData> & { userId?: string };
}

// --- НАСТРОЙКА MULTER ДЛЯ ЗАГРУЗКИ АВАТАРОК ---
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/avatars';
    // Создаем папку, если её нет
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req: AuthenticatedRequest, file, cb) => {
    // Используем ID пользователя как имя файла для уникальности
    const userId = req.session.userId;
    const extension = path.extname(file.originalname);
    cb(null, `${userId}${extension}`);
  }
});

const upload = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Лимит 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const mimetype = allowedTypes.test(file.mimetype);
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Ошибка: Разрешены только изображения (jpeg, png, gif, webp)'));
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Подключение админ-панели
  registerAdminRoutes(app);

  // --- API ДЛЯ ЛОАДЕРА (ОБРАБАТЫВАЕТ ЗАПРОСЫ ОТ PYTHON) ---
  app.post("/api/loader/check", async (req: Request, res: Response) => {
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

      // Убираем хэш пароля из ответа
      const { password: _, ...userResponse } = user;

      // ВСЁ ОК: Отправляем лоадеру "добро"
      return res.json({
        status: "success",
        user: userResponse,
      });
    } catch (error) {
      console.error("Loader API Error:", error);
      return res
        .status(500)
        .json({ status: "error", message: "Ошибка сервера reversedlc.xyz" });
    }
  });

  // --- АКТИВАЦИЯ КЛЮЧЕЙ НА САЙТЕ ---
  app.post("/api/keys/activate", async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Вы не авторизованы" });
      }

      const { key } = req.body;
      const licenseKey = await storage.getKey(key);

      if (!licenseKey || licenseKey.isUsed) {
        return res
          .status(400)
          .json({ error: "Ключ не найден или уже активирован" });
      }

      const user = await storage.getUser(userId); // Используем userId из сессии
      if (!user) {
        return res.status(404).json({ error: "Пользователь не найден" });
      }

      const now = new Date();
      // Если подписка активна, продлеваем её. Если нет - начинаем с текущего момента.
      let currentEnd = user.subscriptionEnd ? new Date(user.subscriptionEnd) : now;
      if (currentEnd < now) currentEnd = now;

      const newEnd = new Date(currentEnd.getTime() + licenseKey.durationDays * 24 * 60 * 60 * 1000);

      await storage.updateUser(userId, {
        subscription: licenseKey.planId,
        subscriptionEnd: newEnd.toISOString(),
      });

      await storage.updateKey(licenseKey.id, { isUsed: true, usedBy: userId, usedAt: new Date().toISOString() });

      // Возвращаем обновленного пользователя
      const updatedUser = await storage.getUser(userId);

      return res.json({ success: true, user: updatedUser });
    } catch (e) {
      return res.status(500).json({ error: "Ошибка активации ключа" });
    }
  });

  // --- АВТОРИЗАЦИЯ НА САЙТЕ (LOGIN) ---
  app.post("/api/auth/signin", async (req: AuthenticatedRequest, res: Response) => {
    const { username, password } = req.body;
    const user = await storage.getUserByUsername(username);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Неверные данные для входа" });
    }
    req.session.userId = user.id;
    return res.json({ user });
  });

  // --- РЕГИСТРАЦИЯ НА САЙТЕ (SIGNUP) ---
  app.post("/api/auth/signup", async (req: AuthenticatedRequest, res: Response) => {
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

      req.session.userId = user.id;
      return res.status(201).json({ user });
    } catch (error) {
      return res.status(500).json({ error: "Ошибка регистрации" });
    }
  });

  // --- ПОЛУЧЕНИЕ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ ---
  app.get("/api/auth/me", async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.session?.userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });
    const user = await storage.getUser(userId);
    return res.json({ user });
  });

  // --- ОБНОВЛЕНИЕ АВАТАРКИ (ЗАГРУЗКА ФАЙЛА) ---
  app.patch("/api/user/avatar", upload.single('avatar'), async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Файл аватара не был загружен" });
    }

    // Путь к файлу, который будет сохранен в БД
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    try {
      const updatedUser = await storage.updateUser(userId, { avatarUrl });
      return res.json({ user: updatedUser });
    } catch (e) {
      console.error("Avatar Update Error:", e);
      return res.status(500).json({ error: "Не удалось обновить аватар" });
    }
  });

  // --- ЗАМОРОЗКА / РАЗМОРОЗКА ПОДПИСКИ ---
  app.post("/api/user/freeze", async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.session?.userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });
    const result = await storage.freezeSubscription(userId);
    return res.status(result.success ? 200 : 400).json(result);
  });

  app.post("/api/user/unfreeze", async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.session?.userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });
    const result = await storage.unfreezeSubscription(userId);
    return res.status(result.success ? 200 : 400).json(result);
  });

  // --- ВЫХОД ---
  app.post("/api/auth/logout", (req: AuthenticatedRequest, res: Response) => {
    req.session?.destroy(() => res.json({ message: "Logged out" }));
  });

  return createServer(app);
}
