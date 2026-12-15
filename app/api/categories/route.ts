import { prisma } from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { categorySchema } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    await requireAuth(req);
    const data = await prisma.category.findMany({
      orderBy: { nama: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return ok({ data });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin(req);
    const body = categorySchema.parse(await req.json());
    const category = await prisma.category.create({ data: body });
    return ok(category, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
