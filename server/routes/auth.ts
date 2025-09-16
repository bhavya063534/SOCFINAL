import { RequestHandler } from "express";

interface TokenPayload {
  username: string;
  name: string;
  role: string;
  exp: number;
}

function createToken(payload: Omit<TokenPayload, 'exp'>, expiresInMs = 1000 * 60 * 60) {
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

export const handleLogin: RequestHandler = (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) {
    return res.status(400).json({ error: "username and password required" });
  }

  // Demo auth: accept any username/password for the starter app
  const name = username.includes("@") ? username.split("@")[0] : username;
  const user = { username, name, role: "analyst" };
  const token = createToken({ username: user.username, name: user.name, role: user.role });

  res.json({ token, user });
};

export const handleLogout: RequestHandler = (_req, res) => {
  // Stateless demo logout - client should remove token locally
  res.json({ ok: true });
};

export const handleMe: RequestHandler = (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : (req.query.token as string | undefined) || (req.body && (req.body.token as string | undefined));

  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: "invalid or expired token" });

  const { username, name, role } = payload;
  res.json({ user: { username, name, role } });
};
