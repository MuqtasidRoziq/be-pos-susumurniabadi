import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { productUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: Request, context: RouteContext) {
  try {
    await requireAdmin(req);
    const { id } = await context.params;
    const body = productUpdateSchema.parse(await req.json());
    const product = await prisma.product.update({ where: { id }, data: body });
    return ok(product);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    await requireAdmin(req);
    const { id } = await context.params;
    const product = await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
    return ok(product);
  } catch (error) {
    return handleError(error);
  }
}
