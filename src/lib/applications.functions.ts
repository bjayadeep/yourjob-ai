import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ensureSchema, getSql } from "./db.server";
import { verifyToken } from "./auth.server";

const appSchema = z.object({
  token: z.string().min(1),
  fullName: z.string().min(2).max(100),
  email: z.string().email().max(255),
  phoneNumber: z.string().min(5).max(30),
  targetedRole: z.string().min(2).max(100),
  resumeName: z.string().min(1).max(255),
  resumeMime: z.string().min(1).max(120),
  resumeDataUrl: z.string().min(20).max(8_000_000),
});

export const submitApplicationFn = createServerFn({ method: "POST" })
  .inputValidator((d) => appSchema.parse(d))
  .handler(async ({ data }) => {
    const payload = verifyToken(data.token);
    if (!payload) return { ok: false as const, error: "Please sign in again." };
    if (!data.phoneNumber.trim()) {
      return { ok: false as const, error: "Phone number is required." };
    }
    if (!data.resumeDataUrl.startsWith("data:")) {
      return { ok: false as const, error: "Invalid resume file." };
    }
    await ensureSchema();
    const sql = getSql();
    await sql`
      INSERT INTO candidates (
        user_id, full_name, email, phone_number, targeted_role,
        resume_url, resume_data, resume_mime
      )
      VALUES (
        ${payload.userId},
        ${data.fullName},
        ${data.email.toLowerCase()},
        ${data.phoneNumber},
        ${data.targetedRole},
        ${data.resumeName},
        ${data.resumeDataUrl},
        ${data.resumeMime}
      )
    `;
    return { ok: true as const };
  });
