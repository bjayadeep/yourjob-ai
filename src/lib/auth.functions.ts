import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ensureSchema, getSql } from "./db.server";
import { hashPassword, signToken, verifyPassword, verifyToken } from "./auth.server";

const signupSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email().max(255),
  phoneNumber: z.string().min(5).max(30),
  password: z.string().min(8).max(200),
});

export const signupFn = createServerFn({ method: "POST" })
  .inputValidator((d) => signupSchema.parse(d))
  .handler(async ({ data }) => {
    await ensureSchema();
    const sql = getSql();
    const existing = (await sql`SELECT id FROM users WHERE email=${data.email.toLowerCase()}`) as { id: number }[];
    if (existing.length) {
      return { ok: false as const, error: "An account with this email already exists." };
    }
    const hash = await hashPassword(data.password);
    const rows = (await sql`
      INSERT INTO users (full_name, email, phone_number, password_hash)
      VALUES (${data.fullName}, ${data.email.toLowerCase()}, ${data.phoneNumber}, ${hash})
      RETURNING id, email, full_name, phone_number
    `) as { id: number; email: string; full_name: string; phone_number: string }[];
    const u = rows[0];
    const token = signToken({ userId: u.id, email: u.email });
    return {
      ok: true as const,
      token,
      user: { id: u.id, email: u.email, fullName: u.full_name, phoneNumber: u.phone_number },
    };
  });

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const loginFn = createServerFn({ method: "POST" })
  .inputValidator((d) => loginSchema.parse(d))
  .handler(async ({ data }) => {
    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT id, email, full_name, phone_number, password_hash FROM users WHERE email=${data.email.toLowerCase()}
    `) as { id: number; email: string; full_name: string; phone_number: string; password_hash: string }[];
    if (!rows.length) return { ok: false as const, error: "Invalid email or password." };
    const u = rows[0];
    const ok = await verifyPassword(data.password, u.password_hash);
    if (!ok) return { ok: false as const, error: "Invalid email or password." };
    const token = signToken({ userId: u.id, email: u.email });
    return {
      ok: true as const,
      token,
      user: { id: u.id, email: u.email, fullName: u.full_name, phoneNumber: u.phone_number },
    };
  });

export const meFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token: string }) => d)
  .handler(async ({ data }) => {
    const payload = verifyToken(data.token);
    if (!payload) return { ok: false as const };
    await ensureSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT id, email, full_name, phone_number FROM users WHERE id=${payload.userId}
    `) as { id: number; email: string; full_name: string; phone_number: string }[];
    if (!rows.length) return { ok: false as const };
    const u = rows[0];
    return {
      ok: true as const,
      user: { id: u.id, email: u.email, fullName: u.full_name, phoneNumber: u.phone_number },
    };
  });
