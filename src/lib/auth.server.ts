import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET = () => process.env.JWT_SECRET || "dev-insecure-secret-change-me";

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}
export function signToken(payload: { userId: number; email: string }) {
  return jwt.sign(payload, SECRET(), { expiresIn: "7d" });
}
export function verifyToken(token: string): { userId: number; email: string } | null {
  try {
    return jwt.verify(token, SECRET()) as { userId: number; email: string };
  } catch {
    return null;
  }
}
