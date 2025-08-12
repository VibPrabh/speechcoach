import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  firebaseUid: text("firebase_uid").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const debateSessions = pgTable("debate_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  topic: text("topic").notNull(),
  position: text("position").notNull(), // "affirmative" or "negative"
  sessionType: text("session_type").notNull(), // "constructive", "cross_examination", "rebuttal"
  duration: integer("duration"), // in seconds
  audioUrl: text("audio_url"),
  feedback: jsonb("feedback"), // speech analysis results
  completed: boolean("completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  moduleType: text("module_type").notNull(), // "lincoln_douglas", "public_speaking", "accent_training", "tongue_twisters"
  lessonsCompleted: integer("lessons_completed").default(0),
  totalLessons: integer("total_lessons").default(12),
  weeklyGoal: integer("weekly_goal").default(10),
  weeklyProgress: integer("weekly_progress").default(0),
  clarityScore: integer("clarity_score").default(0),
  improvementPercentage: integer("improvement_percentage").default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const speechSessions = pgTable("speech_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sessionType: text("session_type").notNull(), // "impromptu", "famous_speech", "freestyle"
  prompt: text("prompt"), // For impromptu speeches
  speechTitle: text("speech_title"), // For famous speeches
  duration: integer("duration"), // in seconds
  targetDuration: integer("target_duration"), // in seconds
  audioUrl: text("audio_url"),
  transcript: text("transcript"),
  feedback: jsonb("feedback"), // detailed speech analysis
  metrics: jsonb("metrics"), // pace, clarity, filler words, volume, etc.
  completed: boolean("completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tongueTwisterSessions = pgTable("tongue_twister_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  twisterText: text("twister_text").notNull(),
  difficulty: text("difficulty").notNull(), // "easy", "medium", "hard"
  completionTime: integer("completion_time"), // in milliseconds
  accuracyScore: integer("accuracy_score"), // percentage
  audioUrl: text("audio_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const leaderboard = pgTable("leaderboard", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  category: text("category").notNull(), // "tongue_twisters", "impromptu_speech", etc.
  score: integer("score").notNull(),
  metrics: jsonb("metrics"), // additional scoring data
  sessionId: varchar("session_id"), // reference to related session
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertDebateSessionSchema = createInsertSchema(debateSessions).omit({
  id: true,
  createdAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  updatedAt: true,
});

export const insertSpeechSessionSchema = createInsertSchema(speechSessions).omit({
  id: true,
  createdAt: true,
});

export const insertTongueTwisterSessionSchema = createInsertSchema(tongueTwisterSessions).omit({
  id: true,
  createdAt: true,
});

export const insertLeaderboardSchema = createInsertSchema(leaderboard).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDebateSession = z.infer<typeof insertDebateSessionSchema>;
export type DebateSession = typeof debateSessions.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertSpeechSession = z.infer<typeof insertSpeechSessionSchema>;
export type SpeechSession = typeof speechSessions.$inferSelect;
export type InsertTongueTwisterSession = z.infer<typeof insertTongueTwisterSessionSchema>;
export type TongueTwisterSession = typeof tongueTwisterSessions.$inferSelect;
export type InsertLeaderboard = z.infer<typeof insertLeaderboardSchema>;
export type Leaderboard = typeof leaderboard.$inferSelect;
