import { prisma } from "@/lib/db";
import { signToken, verifyPassword } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = loginSchema.parse(await req.json());

    const user = await prisma.user.findUnique({ where: { username: body.username } });
    const valid =
      user && user.isActive && (await verifyPassword(body.password, user.passwordHash));

    if (!valid) {
      return fail(401, "Username atau password salah", "invalid_credentials");
    }

    const token = await signToken({
      sub: user.id,
      username: user.username,
      role: user.role,
    });

    return ok({
      token,
      user: {
        id: user.id,
        nama: user.nama,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
