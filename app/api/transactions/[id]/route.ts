import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, context: RouteContext) {
  try {
    await requireAuth(req);
    const { id } = await context.params;

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        items: true,
        kasir: { select: { id: true, nama: true } },
      },
    });

    if (!transaction) return fail(404, "Transaksi tidak ditemukan", "not_found");
    return ok(transaction);
  } catch (error) {
    return handleError(error);
  }
}
