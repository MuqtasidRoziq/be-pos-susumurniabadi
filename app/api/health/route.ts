import { prisma } from "@/lib/db";
import { handleError, ok } from "@/lib/api";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return ok({ ok: true, time: new Date().toISOString() });
  } catch (error) {
    return handleError(error);
  }
}
