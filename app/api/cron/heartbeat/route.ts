import { prisma } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/api";

/**
 * Endpoint heartbeat harian (Plan A) untuk mencegah Supabase pause.
 * Dipanggil oleh Vercel Cron. Vercel otomatis mengirim
 * `Authorization: Bearer <CRON_SECRET>` bila env CRON_SECRET diset.
 */
export async function GET(req: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (secret) {
      const auth = req.headers.get("authorization");
      if (auth !== `Bearer ${secret}`) {
        return fail(401, "Unauthorized", "invalid_cron_secret");
      }
    }

    const heartbeat = await prisma.heartbeat.create({ data: {} });
    return ok({ ok: true, pingedAt: heartbeat.pingedAt });
  } catch (error) {
    return handleError(error);
  }
}
