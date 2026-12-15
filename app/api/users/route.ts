import { prisma } from "@/lib/db";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { userCreateSchema } from "@/lib/validation";

const userSelect = {
  id: true,
  nama: true,
  username: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const data = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: userSelect,
    });
    return ok({ data });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin(req);
    const body = userCreateSchema.parse(await req.json());

    const user = await prisma.user.create({
      data: {
        nama: body.nama,
        username: body.username,
        passwordHash: await hashPassword(body.password),
        role: body.role,
        isActive: body.isActive ?? true,
      },
      select: userSelect,
    });

    return ok(user, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
