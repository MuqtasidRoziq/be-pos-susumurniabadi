import { ZodError } from "zod";
import { HttpError } from "./auth";

export function ok(data: unknown, init?: ResponseInit): Response {
  return Response.json(data, init);
}

export function fail(status: number, message: string, code = "error"): Response {
  return Response.json({ error: { code, message } }, { status });
}

type PrismaLikeError = { code?: string };

export function handleError(error: unknown): Response {
  if (error instanceof HttpError) {
    return fail(error.status, error.message);
  }

  if (error instanceof ZodError) {
    const message = error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
    return fail(422, message, "validation_error");
  }

  const prismaError = error as PrismaLikeError;
  if (prismaError && typeof prismaError.code === "string") {
    if (prismaError.code === "P2025") return fail(404, "Data tidak ditemukan", "not_found");
    if (prismaError.code === "P2002") return fail(409, "Data duplikat (nilai unik sudah dipakai)", "conflict");
    if (prismaError.code === "P2003") return fail(400, "Referensi data tidak valid", "invalid_reference");
  }

  console.error(error);
  return fail(500, "Internal server error");
}
