import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get("date");

    const base = dateParam ? new Date(`${dateParam}T00:00:00`) : new Date();
    if (Number.isNaN(base.getTime())) {
      return fail(400, "Format tanggal tidak valid (gunakan YYYY-MM-DD)", "invalid_date");
    }

    const start = new Date(base);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const agg = await prisma.transaction.aggregate({
      where: { createdAt: { gte: start, lt: end } },
      _sum: { subtotal: true, diskon: true, total: true },
      _count: true,
    });

    return ok({
      date: start.toISOString().slice(0, 10),
      total: agg._sum.total ?? 0,
      subtotal: agg._sum.subtotal ?? 0,
      diskon: agg._sum.diskon ?? 0,
      jumlahTransaksi: agg._count,
    });
  } catch (error) {
    return handleError(error);
  }
}
