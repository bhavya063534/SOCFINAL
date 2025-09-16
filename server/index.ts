import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Utility: data folder
  const dataDir = path.join(process.cwd(), "server", "data");
  const usersFile = path.join(dataDir, "users.json");
  const captchasFile = path.join(dataDir, "captchas.json");

  async function ensureDataFiles() {
    try {
      await fs.mkdir(dataDir, { recursive: true });
      try {
        await fs.access(usersFile);
      } catch {
        await fs.writeFile(usersFile, JSON.stringify({}), "utf8");
      }
      try {
        await fs.access(captchasFile);
      } catch {
        await fs.writeFile(captchasFile, JSON.stringify({}), "utf8");
      }
    } catch (e) {
      console.error("Failed to ensure data files", e);
    }
  }

  function hashPassword(password: string, salt: string) {
    return crypto.createHash("sha256").update(password + salt).digest("hex");
  }

  async function readUsers() {
    try {
      const raw = await fs.readFile(usersFile, "utf8");
      return JSON.parse(raw as string) as Record<string, any>;
    } catch {
      return {};
    }
  }

  async function writeUsers(users: Record<string, any>) {
    await fs.writeFile(usersFile, JSON.stringify(users, null, 2), "utf8");
  }

  async function readCaptchas() {
    try {
      const raw = await fs.readFile(captchasFile, "utf8");
      return JSON.parse(raw as string) as Record<string, any>;
    } catch {
      return {};
    }
  }

  async function writeCaptchas(captchas: Record<string, any>) {
    await fs.writeFile(captchasFile, JSON.stringify(captchas, null, 2), "utf8");
  }

  // Basic token system
  interface TokenPayload {
    username: string;
    name: string;
    role: string;
    exp: number;
  }

  function createToken(payload: Omit<TokenPayload, "exp">, expiresInMs = 1000 * 60 * 60) {
    const tokenPayload: TokenPayload = {
      ...payload,
      exp: Date.now() + expiresInMs,
    };
    return Buffer.from(JSON.stringify(tokenPayload)).toString("base64");
  }

  function verifyToken(token: string | undefined) {
    if (!token) return null;
    try {
      const decoded = Buffer.from(token, "base64").toString();
      const parsed = JSON.parse(decoded) as TokenPayload;
      if (parsed.exp && parsed.exp > Date.now()) return parsed;
      return null;
    } catch (e) {
      return null;
    }
  }

  // Routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  // Captcha generation: simple math captcha
  app.get("/api/captcha", async (_req, res) => {
    await ensureDataFiles();
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const question = `${a} + ${b}`;
    const answer = a + b;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const captchas = await readCaptchas();
    captchas[id] = { answer, exp: Date.now() + 2 * 60 * 1000 }; // 2 minutes
    await writeCaptchas(captchas);
    res.json({ id, question });
  });

  // Registration
  app.post("/api/register", async (req, res) => {
    await ensureDataFiles();
    const { username, password, name } = req.body as { username?: string; password?: string; name?: string };
    if (!username || !password || !name) return res.status(400).json({ error: "username, name and password are required" });
    const users = await readUsers();
    if (users[username]) return res.status(409).json({ error: "user already exists" });
    const salt = Math.random().toString(36).slice(2);
    const hash = hashPassword(password, salt);
    users[username] = { username, name, role: "analyst", salt, hash };
    await writeUsers(users);
    res.json({ ok: true, user: { username, name, role: "analyst" } });
  });

  // Login with dataset validation (no captcha required)
  app.post("/api/login", async (req, res) => {
    await ensureDataFiles();
    const { username, password } = req.body as { username?: string; password?: string };
    if (!username || !password) return res.status(400).json({ error: "username and password required" });

    const users = await readUsers();
    const userRec = users[username];
    if (!userRec) return res.status(401).json({ error: "user not registered" });
    const hash = hashPassword(password, userRec.salt);
    if (hash !== userRec.hash) return res.status(401).json({ error: "invalid credentials" });

    const user = { username: userRec.username, name: userRec.name, role: userRec.role };
    const token = createToken({ username: user.username, name: user.name, role: user.role });
    res.json({ token, user });
  });

  app.post("/api/logout", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/me", async (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : (req.query.token as string | undefined) || (req.body && (req.body.token as string | undefined));

    const payload = verifyToken(token);
    if (!payload) return res.status(401).json({ error: "invalid or expired token" });

    const { username, name, role } = payload;
    res.json({ user: { username, name, role } });
  });

  // DLP Routes
  const { handleDLPIncidents, handleAlertDetail, handleOllamaHealth, handleAIStatistics } = require("./routes/dlp");
  app.get("/api/dlp-incidents", handleDLPIncidents);
  app.get("/api/alerts/:id", handleAlertDetail);
  app.get("/api/ollama/health", handleOllamaHealth);
  app.get("/api/ai-statistics", handleAIStatistics);

  // AI Agents work silently in background - no user-facing endpoints

  return app;
}
