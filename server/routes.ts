import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertDebateSessionSchema, insertUserProgressSchema, insertSpeechSessionSchema, insertTongueTwisterSessionSchema, insertLeaderboardSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  app.get("/api/users/firebase/:firebaseUid", async (req, res) => {
    try {
      const user = await storage.getUserByFirebaseUid(req.params.firebaseUid);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Debate session routes
  app.post("/api/debate-sessions", async (req, res) => {
    try {
      const sessionData = insertDebateSessionSchema.parse(req.body);
      const session = await storage.createDebateSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ error: "Invalid session data" });
    }
  });

  app.get("/api/debate-sessions/user/:userId", async (req, res) => {
    try {
      const sessions = await storage.getDebateSessionsByUser(req.params.userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to get sessions" });
    }
  });

  app.patch("/api/debate-sessions/:id", async (req, res) => {
    try {
      const session = await storage.updateDebateSession(req.params.id, req.body);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to update session" });
    }
  });

  // User progress routes
  app.get("/api/progress/:userId/:moduleType", async (req, res) => {
    try {
      const progress = await storage.getUserProgress(req.params.userId, req.params.moduleType);
      if (!progress) {
        return res.status(404).json({ error: "Progress not found" });
      }
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to get progress" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      const progressData = insertUserProgressSchema.parse(req.body);
      const progress = await storage.createUserProgress(progressData);
      res.json(progress);
    } catch (error) {
      res.status(400).json({ error: "Invalid progress data" });
    }
  });

  app.patch("/api/progress/:userId/:moduleType", async (req, res) => {
    try {
      const progress = await storage.updateUserProgress(
        req.params.userId,
        req.params.moduleType,
        req.body
      );
      if (!progress) {
        return res.status(404).json({ error: "Progress not found" });
      }
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to update progress" });
    }
  });

  // Speech session routes
  app.post("/api/speech-sessions", async (req, res) => {
    try {
      const sessionData = insertSpeechSessionSchema.parse(req.body);
      const session = await storage.createSpeechSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ error: "Invalid speech session data" });
    }
  });

  app.get("/api/speech-sessions/user/:userId", async (req, res) => {
    try {
      const sessions = await storage.getSpeechSessionsByUser(req.params.userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to get speech sessions" });
    }
  });

  app.patch("/api/speech-sessions/:id", async (req, res) => {
    try {
      const session = await storage.updateSpeechSession(req.params.id, req.body);
      if (!session) {
        return res.status(404).json({ error: "Speech session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to update speech session" });
    }
  });

  // Tongue twister routes
  app.post("/api/tongue-twister-sessions", async (req, res) => {
    try {
      const sessionData = insertTongueTwisterSessionSchema.parse(req.body);
      const session = await storage.createTongueTwisterSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ error: "Invalid tongue twister session data" });
    }
  });

  app.get("/api/tongue-twister-sessions/user/:userId", async (req, res) => {
    try {
      const sessions = await storage.getTongueTwisterSessionsByUser(req.params.userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to get tongue twister sessions" });
    }
  });

  app.get("/api/tongue-twister-leaderboard", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const leaderboard = await storage.getTongueTwisterLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ error: "Failed to get tongue twister leaderboard" });
    }
  });

  // General leaderboard routes
  app.post("/api/leaderboard", async (req, res) => {
    try {
      const entryData = insertLeaderboardSchema.parse(req.body);
      const entry = await storage.createLeaderboardEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: "Invalid leaderboard entry data" });
    }
  });

  app.get("/api/leaderboard/:category", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const leaderboard = await storage.getLeaderboard(req.params.category, limit);
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ error: "Failed to get leaderboard" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
