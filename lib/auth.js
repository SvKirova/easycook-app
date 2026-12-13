import crypto from "node:crypto";

const SECRET = process.env.AUTH_SECRET || "easycook-warm-kitchen-secret-key-2026";
const COOKIE_NAME = "ec_session";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, key] = storedHash.split(":");
  const keyBuffer = Buffer.from(key, "hex");
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

export function createSessionToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expectedSig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  if (sig !== expectedSig) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.uid || (data.exp && Date.now() > data.exp)) return null;
    return Number(data.uid);
  } catch {
    return null;
  }
}

export function getUserIdFromRequest(req) {
  const authHeader = req.headers?.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const uid = verifySessionToken(authHeader.slice(7).trim());
    if (uid) return uid;
  }
  const cookieHeader = req.headers?.cookie || "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_NAME}=`));
  if (match) {
    return verifySessionToken(decodeURIComponent(match.split("=")[1] || ""));
  }
  return null;
}

export function buildSessionCookie(token) {
  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${60 * 60 * 24 * 30}`
  ];
  if (isProd) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

// Rules for a new password. The same rules are shown to the person while they type.
export function passwordProblems(password) {
  const text = String(password || "");
  const problems = [];
  if (text.length < 8) problems.push("at least 8 characters");
  if (!/[A-Z]/.test(text)) problems.push("one capital letter");
  if (!/[a-z]/.test(text)) problems.push("one small letter");
  if (!/[0-9]/.test(text)) problems.push("one number");
  return problems;
}
