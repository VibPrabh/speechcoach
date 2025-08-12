import { users, debateSessions, userProgress, speechSessions, tongueTwisterSessions, leaderboard, type User, type InsertUser, type DebateSession, type InsertDebateSession, type UserProgress, type InsertUserProgress, type SpeechSession, type InsertSpeechSession, type TongueTwisterSession, type InsertTongueTwisterSession, type Leaderboard, type InsertLeaderboard } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Debate session operations
  createDebateSession(session: InsertDebateSession): Promise<DebateSession>;
  getDebateSessionsByUser(userId: string): Promise<DebateSession[]>;
  updateDebateSession(id: string, updates: Partial<DebateSession>): Promise<DebateSession | undefined>;

  // Speech session operations
  createSpeechSession(session: InsertSpeechSession): Promise<SpeechSession>;
  getSpeechSessionsByUser(userId: string): Promise<SpeechSession[]>;
  updateSpeechSession(id: string, updates: Partial<SpeechSession>): Promise<SpeechSession | undefined>;

  // Tongue twister session operations
  createTongueTwisterSession(session: InsertTongueTwisterSession): Promise<TongueTwisterSession>;
  getTongueTwisterSessionsByUser(userId: string): Promise<TongueTwisterSession[]>;
  getTongueTwisterLeaderboard(limit?: number): Promise<(TongueTwisterSession & { user: User })[]>;

  // Leaderboard operations
  createLeaderboardEntry(entry: InsertLeaderboard): Promise<Leaderboard>;
  getLeaderboard(category: string, limit?: number): Promise<(Leaderboard & { user: User })[]>;

  // User progress operations
  getUserProgress(userId: string, moduleType: string): Promise<UserProgress | undefined>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  updateUserProgress(userId: string, moduleType: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.firebaseUid, firebaseUid));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createDebateSession(insertSession: InsertDebateSession): Promise<DebateSession> {
    const [session] = await db
      .insert(debateSessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getDebateSessionsByUser(userId: string): Promise<DebateSession[]> {
    return await db.select().from(debateSessions).where(eq(debateSessions.userId, userId));
  }

  async updateDebateSession(id: string, updates: Partial<DebateSession>): Promise<DebateSession | undefined> {
    const [session] = await db
      .update(debateSessions)
      .set(updates)
      .where(eq(debateSessions.id, id))
      .returning();
    return session || undefined;
  }

  async getUserProgress(userId: string, moduleType: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.moduleType, moduleType)));
    return progress || undefined;
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgress)
      .values(insertProgress)
      .returning();
    return progress;
  }

  async updateUserProgress(userId: string, moduleType: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined> {
    const [progress] = await db
      .update(userProgress)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(userProgress.userId, userId), eq(userProgress.moduleType, moduleType)))
      .returning();
    return progress || undefined;
  }

  // Speech session implementations
  async createSpeechSession(insertSession: InsertSpeechSession): Promise<SpeechSession> {
    const [session] = await db
      .insert(speechSessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getSpeechSessionsByUser(userId: string): Promise<SpeechSession[]> {
    return await db.select().from(speechSessions).where(eq(speechSessions.userId, userId));
  }

  async updateSpeechSession(id: string, updates: Partial<SpeechSession>): Promise<SpeechSession | undefined> {
    const [session] = await db
      .update(speechSessions)
      .set(updates)
      .where(eq(speechSessions.id, id))
      .returning();
    return session || undefined;
  }

  // Tongue twister session implementations
  async createTongueTwisterSession(insertSession: InsertTongueTwisterSession): Promise<TongueTwisterSession> {
    const [session] = await db
      .insert(tongueTwisterSessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getTongueTwisterSessionsByUser(userId: string): Promise<TongueTwisterSession[]> {
    return await db.select().from(tongueTwisterSessions).where(eq(tongueTwisterSessions.userId, userId));
  }

  async getTongueTwisterLeaderboard(limit: number = 10): Promise<(TongueTwisterSession & { user: User })[]> {
    return await db
      .select()
      .from(tongueTwisterSessions)
      .innerJoin(users, eq(tongueTwisterSessions.userId, users.id))
      .orderBy(tongueTwisterSessions.accuracyScore, tongueTwisterSessions.completionTime)
      .limit(limit) as any;
  }

  // Leaderboard implementations
  async createLeaderboardEntry(insertEntry: InsertLeaderboard): Promise<Leaderboard> {
    const [entry] = await db
      .insert(leaderboard)
      .values(insertEntry)
      .returning();
    return entry;
  }

  async getLeaderboard(category: string, limit: number = 10): Promise<(Leaderboard & { user: User })[]> {
    return await db
      .select()
      .from(leaderboard)
      .innerJoin(users, eq(leaderboard.userId, users.id))
      .where(eq(leaderboard.category, category))
      .orderBy(leaderboard.score)
      .limit(limit) as any;
  }
}

export const storage = new DatabaseStorage();
