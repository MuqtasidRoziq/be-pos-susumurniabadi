import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const { searchParams } = new URL(req.url);

    const days = Math.min(365, Math.max(1, Number(searchParams.get("days") ?? 30)));
    const from = new Date();
    from.setDate(from.getDate() - days);
    from.setHours(0, 0, 0, 0);

    // Agregasi di database agar tidak menarik semua item ke serverless function.
    const grouped = await prisma.transactionItem.groupBy({
      by: ["productId", "namaSnapshot"],
      where: { transaction: { createdAt: { gte: from } } },
      _sum: { qty: true, subtotal: true },
      orderBy: { _sum: { qty: "desc" } },
      take: 10,
    });

    const data = grouped.map((g) => ({
      productId: g.productId,
      nama: g.namaSnapshot,
      qty: g._sum.qty ?? 0,
      total: g._sum.subtotal ?? 0,
    }));

    return ok({ days, data });
  } catch (error) {
    return handleError(error);
  }
}
