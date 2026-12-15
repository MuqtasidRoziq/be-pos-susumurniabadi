import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const auth = await requireAuth(req);
    const user = await prisma.user.findUnique({ where: { id: auth.sub } });

    if (!user || !user.isActive) {
      return fail(401, "Unauthorized");
    }

    return ok({
      id: user.id,
      nama: user.nama,
      username: user.username,
      role: user.role,
    });
  } catch (error) {
    return handleError(error);
  }
}
