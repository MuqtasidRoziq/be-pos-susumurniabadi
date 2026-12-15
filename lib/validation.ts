import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const productSchema = z.object({
  nama: z.string().min(1, "Nama wajib diisi"),
  sku: z.string().min(1, "SKU wajib diisi"),
  barcode: z.string().nullish(),
  categoryId: z.string().uuid().nullish(),
  hargaJual: z.number().int().nonnegative("Harga jual tidak boleh negatif"),
  hargaModal: z.number().int().nonnegative().default(0),
  stok: z.number().int().default(0),
  isActive: z.boolean().optional(),
});

export const productUpdateSchema = productSchema.partial();

export const categorySchema = z.object({
  nama: z.string().min(1, "Nama kategori wajib diisi"),
});

export const userCreateSchema = z.object({
  nama: z.string().min(1, "Nama wajib diisi"),
  username: z.string().min(3, "Username minimal 3 karakter"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  role: z.enum(["ADMIN", "KASIR"]).default("KASIR"),
  isActive: z.boolean().optional(),
});

export const userUpdateSchema = z.object({
  nama: z.string().min(1).optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["ADMIN", "KASIR"]).optional(),
  isActive: z.boolean().optional(),
});

export const transactionItemSchema = z.object({
  productId: z.string().uuid().nullish(),
  namaSnapshot: z.string().min(1),
  hargaSnapshot: z.number().int().nonnegative(),
  qty: z.number().int().positive("Qty minimal 1"),
  subtotal: z.number().int().nonnegative(),
});

export const transactionSchema = z.object({
  id: z.string().uuid("ID transaksi harus UUID"),
  subtotal: z.number().int().nonnegative(),
  diskon: z.number().int().nonnegative().default(0),
  total: z.number().int().nonnegative(),
  metodeBayar: z.string().min(1).default("cash"),
  createdAt: z.string().datetime().optional(),
  items: z.array(transactionItemSchema).min(1, "Minimal 1 item"),
});

export const settingsSchema = z.object({
  namaToko: z.string().min(1, "Nama toko wajib diisi"),
  alamat: z.string().nullish(),
  telepon: z.string().nullish(),
  footerStruk: z.string().nullish(),
});
