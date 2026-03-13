import { db } from './db/index';
import * as schema from './db/schema';
import { eq } from 'drizzle-orm';
import type { InsertUser, User, LicenseKey } from './db/schema';

export const storage = {
  // --- Функции для пользователей ---
  async getUserByUsername(username: string) {
    return db.query.users.findFirst({
      where: eq(schema.users.username, username),
    });
  },

  async getUser(id: string) {
    return db.query.users.findFirst({
      where: eq(schema.users.id, id),
    });
  },

  async createUser(data: InsertUser & { password: string }): Promise<User> {
    const [newUser] = await db.insert(schema.users).values(data).returning();
    return newUser;
  },

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const [updatedUser] = await db.update(schema.users).set(data).where(eq(schema.users.id, id)).returning();
    return updatedUser;
  },

  // --- Функции для ключей ---
  async getKey(key: string) {
    return db.query.keys.findFirst({
      where: eq(schema.keys.key, key),
    });
  },

  async updateKey(id: string, data: Partial<LicenseKey>): Promise<LicenseKey> {
    const [updatedKey] = await db.update(schema.keys).set(data).where(eq(schema.keys.id, id)).returning();
    return updatedKey;
  },

  // --- Функции для админ-панели ---
  async getAllUsers() {
    return db.query.users.findMany();
  },

  async getAllKeys() {
    return db.query.keys.findMany({
        orderBy: (keys, { desc }) => [desc(keys.createdAt)],
    });
  },

  async getAllPromos() {
    return db.query.promoCodes.findMany();
  },
};