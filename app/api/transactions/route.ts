import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { transactionSchema } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    const auth = await requireAuth(req);
    const { searchParams } = new URL(req.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const where: Prisma.TransactionWhereInput = {};
    // Kasir hanya boleh melihat riwayat transaksinya sendiri.
    if (auth.role !== "ADMIN") {
      where.kasirId = auth.sub;
    }
    if (from || to) {
      where.createdAt = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      };
    }

    const data = await prisma.transaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        items: true,
        kasir: { select: { id: true, nama: true } },
      },
    });

    return ok({ data });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAuth(req);
    const body = transactionSchema.parse(await req.json());

    // Idempotent: UUID dari client. Jika sudah ada, kembalikan yang lama.
    const existing = await prisma.transaction.findUnique({
      where: { id: body.id },
      include: { items: true },
    });
    if (existing) {
      return ok(existing, { status: 200 });
    }

    const created = await prisma.$transaction(async (tx) => {
      const trx = await tx.transaction.create({
        data: {
          id: body.id,
          kasirId: auth.sub,
          subtotal: body.subtotal,
          diskon: body.diskon,
          total: body.total,
          metodeBayar: body.metodeBayar,
          ...(body.createdAt ? { createdAt: new Date(body.createdAt) } : {}),
          items: {
            create: body.items.map((item) => ({
              productId: item.productId ?? null,
              namaSnapshot: item.namaSnapshot,
              hargaSnapshot: item.hargaSnapshot,
              qty: item.qty,
              subtotal: item.subtotal,
            })),
          },
        },
        include: { items: true },
      });

      // Kurangi stok; boleh minus, tidak memblokir penjualan.
      // Grup per productId agar jumlah query tidak membesar per item (penting saat latency DB tinggi).
      const qtyByProduct = new Map<string, number>();
      for (const item of body.items) {
        if (!item.productId) continue;
        qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.qty);
      }
      for (const [productId, qty] of qtyByProduct) {
        await tx.product.updateMany({
          where: { id: productId },
          data: { stok: { decrement: qty } },
        });
      }

      return trx;
    });

    return ok(created, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
