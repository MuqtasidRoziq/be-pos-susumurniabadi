import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { userUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

const userSelect = {
  id: true,
  nama: true,
  username: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

export async function PUT(req: Request, context: RouteContext) {
  try {
    await requireAdmin(req);
    const { id } = await context.params;
    const body = userUpdateSchema.parse(await req.json());

    const data: Prisma.UserUpdateInput = {};
    if (body.nama !== undefined) data.nama = body.nama;
    if (body.role !== undefined) data.role = body.role;
    if (body.isActive !== undefined) data.isActive = body.isActive;
    if (body.password !== undefined) data.passwordHash = await hashPassword(body.password);

    const user = await prisma.user.update({ where: { id }, data, select: userSelect });
    return ok(user);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    await requireAdmin(req);
    const { id } = await context.params;
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: false },
      select: userSelect,
    });
    return ok(user);
  } catch (error) {
    return handleError(error);
  }
}
