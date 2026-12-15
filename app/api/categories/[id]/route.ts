import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { categorySchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: Request, context: RouteContext) {
  try {
    await requireAdmin(req);
    const { id } = await context.params;
    const body = categorySchema.parse(await req.json());
    const category = await prisma.category.update({ where: { id }, data: body });
    return ok(category);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    await requireAdmin(req);
    const { id } = await context.params;
    await prisma.category.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
