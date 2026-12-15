import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { productSchema } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    const auth = await requireAuth(req);
    const { searchParams } = new URL(req.url);

    const q = (searchParams.get("q") ?? "").trim();
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 50)));
    const includeInactive =
      searchParams.get("includeInactive") === "1" && auth.role === "ADMIN";

    const where: Prisma.ProductWhereInput = {
      ...(includeInactive ? {} : { isActive: true }),
      ...(q
        ? {
            OR: [
              { nama: { contains: q, mode: "insensitive" } },
              { sku: { contains: q, mode: "insensitive" } },
              { barcode: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [total, data] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy: { nama: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        include: { category: true },
      }),
    ]);

    return ok({ data, page, limit, total });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin(req);
    const body = productSchema.parse(await req.json());
    const product = await prisma.product.create({ data: body });
    return ok(product, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
