import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";

export type AppRole = "ADMIN" | "KASIR";

export type AuthPayload = {
  sub: string;
  username: string;
  role: AppRole;
};

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET belum diset");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signToken(payload: AuthPayload): Promise<string> {
  return new SignJWT({ username: payload.username, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (!payload.sub || !payload.role) return null;
    return {
      sub: String(payload.sub),
      username: String(payload.username ?? ""),
      role: payload.role as AppRole,
    };
  } catch {
    return null;
  }
}

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function bearerToken(req: Request): string | null {
  const header = req.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}

export async function getAuth(req: Request): Promise<AuthPayload | null> {
  const token = bearerToken(req);
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAuth(req: Request): Promise<AuthPayload> {
  const auth = await getAuth(req);
  if (!auth) throw new HttpError(401, "Unauthorized");
  return auth;
}

export async function requireAdmin(req: Request): Promise<AuthPayload> {
  const auth = await requireAuth(req);
  if (auth.role !== "ADMIN") throw new HttpError(403, "Forbidden");
  return auth;
}
