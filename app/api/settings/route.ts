import { prisma } from "@/lib/db";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { settingsSchema } from "@/lib/validation";

const DEFAULT_SETTINGS = {
  id: "store",
  namaToko: "Kantin POS-SMA",
  alamat: null,
  telepon: null,
  footerStruk: "Terima kasih telah berbelanja",
};

export async function GET(req: Request) {
  try {
    await requireAuth(req);
    const settings = await prisma.setting.findUnique({ where: { id: "store" } });
    return ok(settings ?? DEFAULT_SETTINGS);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin(req);
    const body = settingsSchema.parse(await req.json());

    const settings = await prisma.setting.upsert({
      where: { id: "store" },
      update: body,
      create: { id: "store", ...body },
    });

    return ok(settings);
  } catch (error) {
    return handleError(error);
  }
}
