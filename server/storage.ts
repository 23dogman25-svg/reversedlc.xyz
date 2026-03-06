import { 
  type User, 
  type InsertUser, 
  type Config, 
  type InsertConfig, 
  type Plan, 
  type PromoCode, 
  type SystemLog, 
  type LicenseKey, 
  users, 
  configs, 
  plans, 
  promoCodes, 
  systemLogs, 
  keys 
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  deleteUser(id: string): Promise<boolean>;

  // Plans
  getAllPlans(): Promise<Plan[]>;
  getPlan(id: string): Promise<Plan | undefined>;
  createPlan(plan: any): Promise<Plan>;
  updatePlan(id: string, updates: Partial<Plan>): Promise<Plan | undefined>;
  deletePlan(id: string): Promise<boolean>;

  // Promo Codes
  getPromoCode(id: string): Promise<PromoCode | undefined>;
  getPromoByCode(code: string): Promise<PromoCode | undefined>; // Поиск по строке кода
  getPromoByOwner(ownerId: string): Promise<PromoCode | undefined>;
  getAllPromos(): Promise<PromoCode[]>;
  createPromo(promo: any): Promise<PromoCode>;
  updatePromoCode(id: string, updates: any): Promise<PromoCode | undefined>;
  updatePromoStats(id: string, stats: { activations?: number, successfulPurchases?: number, totalSavings?: number }): Promise<PromoCode | undefined>; // Обновление статистики
  deletePromo(id: string, ownerId: string): Promise<boolean>;

  // License Keys
  getKey(key: string): Promise<LicenseKey | undefined>;
  getAllKeys(): Promise<LicenseKey[]>;
  createKey(keyData: any): Promise<LicenseKey>;
  updateKey(id: string, updates: Partial<LicenseKey>): Promise<LicenseKey | undefined>;

  // Logs
  createLog(log: any): Promise<SystemLog>;
  getLogs(filters: any): Promise<SystemLog[]>;

  // Sub Management
  freezeSubscription(userId: string): Promise<{ success: boolean, message: string }>;
  unfreezeSubscription(userId: string): Promise<{ success: boolean, message: string }>;

  getConfigsByUserId(userId: string): Promise<Config[]>;
  createConfig(userId: string, config: InsertConfig): Promise<Config>;
  deleteConfig(id: string, userId: string): Promise<boolean>;
}

export class PostgresStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values({
      ...insertUser,
      role: 'user',
      subscription: 'none',
      isBlocked: false,
      createdAt: new Date().toISOString()
    }).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.username);
  }

  async updateUserRole(userId: string, role: string): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async getConfigsByUserId(userId: string): Promise<Config[]> {
    return await db.select().from(configs).where(eq(configs.userId, userId));
  }

  async createConfig(userId: string, config: InsertConfig): Promise<Config> {
    const result = await db.insert(configs).values({
      ...config,
      userId,
    }).returning();
    return result[0];
  }

  async deleteConfig(id: string, userId: string): Promise<boolean> {
    const result = await db.delete(configs).where(and(eq(configs.id, id), eq(configs.userId, userId))).returning();
    return result.length > 0;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result.length > 0;
  }

  // Plans
  async getAllPlans(): Promise<Plan[]> {
    return await db.select().from(plans).orderBy(plans.order);
  }

  async getPlan(id: string): Promise<Plan | undefined> {
    const result = await db.select().from(plans).where(eq(plans.id, id)).limit(1);
    return result[0];
  }

  async createPlan(plan: any): Promise<Plan> {
    const result = await db.insert(plans).values(plan).returning();
    return result[0];
  }

  async updatePlan(id: string, updates: Partial<Plan>): Promise<Plan | undefined> {
    const result = await db.update(plans).set(updates).where(eq(plans.id, id)).returning();
    return result[0];
  }

  async deletePlan(id: string): Promise<boolean> {
    const result = await db.delete(plans).where(eq(plans.id, id)).returning();
    return result.length > 0;
  }

  // Promo Codes (С новыми методами)
  async getPromoCode(id: string): Promise<PromoCode | undefined> {
    const result = await db.select().from(promoCodes).where(eq(promoCodes.id, id)).limit(1);
    return result[0];
  }

  async getPromoByCode(code: string): Promise<PromoCode | undefined> {
    const result = await db.select().from(promoCodes).where(eq(promoCodes.code, code.toUpperCase())).limit(1);
    return result[0];
  }

  async getPromoByOwner(ownerId: string): Promise<PromoCode | undefined> {
    const result = await db.select().from(promoCodes).where(eq(promoCodes.ownerId, ownerId)).limit(1);
    return result[0];
  }

  async getAllPromos(): Promise<PromoCode[]> {
    return await db.select().from(promoCodes);
  }

  async createPromo(promo: any): Promise<PromoCode> {
    const result = await db.insert(promoCodes).values({
      ...promo,
      activations: 0,
      totalSavings: 0,
      successfulPurchases: 0
    }).returning();
    return result[0];
  }

  async updatePromoCode(id: string, updates: any): Promise<PromoCode | undefined> {
    const result = await db.update(promoCodes).set(updates).where(eq(promoCodes.id, id)).returning();
    return result[0];
  }

  // Обновление только статистики (для трекинга покупок)
  async updatePromoStats(id: string, stats: { activations?: number, successfulPurchases?: number, totalSavings?: number }): Promise<PromoCode | undefined> {
    const result = await db.update(promoCodes)
      .set(stats)
      .where(eq(promoCodes.id, id))
      .returning();
    return result[0];
  }

  async deletePromo(id: string, ownerId: string): Promise<boolean> {
    const result = await db.delete(promoCodes).where(and(eq(promoCodes.id, id), eq(promoCodes.ownerId, ownerId))).returning();
    return result.length > 0;
  }

  // License Keys
  async getKey(key: string): Promise<LicenseKey | undefined> {
    const result = await db.select().from(keys).where(eq(keys.key, key)).limit(1);
    return result[0];
  }

  async getAllKeys(): Promise<LicenseKey[]> {
    return await db.select().from(keys).orderBy(desc(keys.createdAt));
  }

  async createKey(keyData: any): Promise<LicenseKey> {
    const result = await db.insert(keys).values({
      ...keyData,
      createdAt: new Date().toISOString()
    }).returning();
    return result[0];
  }

  async updateKey(id: string, updates: Partial<LicenseKey>): Promise<LicenseKey | undefined> {
    const result = await db.update(keys).set(updates).where(eq(keys.id, id)).returning();
    return result[0];
  }

  // Logs
  async createLog(log: any): Promise<SystemLog> {
    const result = await db.insert(systemLogs).values(log).returning();
    return result[0];
  }

  async getLogs(filters: any): Promise<SystemLog[]> {
    let query = db.select().from(systemLogs);
    if (filters.type && filters.type !== 'all') {
      // @ts-ignore
      query = query.where(eq(systemLogs.type, filters.type));
    }
    return await query.orderBy(desc(systemLogs.timestamp));
  }

  async freezeSubscription(userId: string): Promise<{ success: boolean, message: string }> {
    const user = await this.getUser(userId);
    if (!user || !user.subscriptionEnd || user.subscription === 'none') {
      return { success: false, message: "Нет активной подписки" };
    }
    if (user.isFrozen) return { success: false, message: "Подписка уже заморожена" };

    const now = new Date();
    if (user.lastFreezeDate) {
      const lastFreeze = new Date(user.lastFreezeDate);
      const diffDays = Math.ceil((now.getTime() - lastFreeze.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 30) return { success: false, message: `Заморозка доступна через ${30 - diffDays} дн.` };
    }

    await db.update(users).set({ isFrozen: true, lastFreezeDate: now.toISOString() }).where(eq(users.id, userId));
    return { success: true, message: "Подписка заморожена" };
  }

  async unfreezeSubscription(userId: string): Promise<{ success: boolean, message: string }> {
    const user = await this.getUser(userId);
    if (!user || !user.isFrozen) return { success: false, message: "Подписка не заморожена" };
    await db.update(users).set({ isFrozen: false }).where(eq(users.id, userId));
    return { success: true, message: "Подписка разморожена" };
  }
}

export const storage = new PostgresStorage();