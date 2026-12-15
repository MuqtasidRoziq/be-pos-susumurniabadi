import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const kasirPassword = await bcrypt.hash("kasir123", 10);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      nama: "Administrator",
      username: "admin",
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { username: "kasir" },
    update: {},
    create: {
      nama: "Kasir",
      username: "kasir",
      passwordHash: kasirPassword,
      role: Role.KASIR,
    },
  });

  await prisma.category.upsert({
    where: { id: "cat-makanan" },
    update: {},
    create: { id: "cat-makanan", nama: "Makanan" },
  });
  await prisma.category.upsert({
    where: { id: "cat-minuman" },
    update: {},
    create: { id: "cat-minuman", nama: "Minuman" },
  });
  await prisma.category.upsert({
    where: { id: "cat-snack" },
    update: {},
    create: { id: "cat-snack", nama: "Snack" },
  });

  const products = [
    { sku: "MKN-001", nama: "Nasi Goreng", categoryId: "cat-makanan", hargaJual: 15000, hargaModal: 9000, stok: 50 },
    { sku: "MKN-002", nama: "Mie Ayam", categoryId: "cat-makanan", hargaJual: 12000, hargaModal: 7000, stok: 40 },
    { sku: "MNM-001", nama: "Es Teh Manis", categoryId: "cat-minuman", hargaJual: 5000, hargaModal: 1500, stok: 100 },
    { sku: "MNM-002", nama: "Air Mineral", categoryId: "cat-minuman", hargaJual: 4000, hargaModal: 2000, stok: 100 },
    { sku: "SNK-001", nama: "Keripik Singkong", categoryId: "cat-snack", hargaJual: 8000, hargaModal: 5000, stok: 60 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: p,
    });
  }

  await prisma.setting.upsert({
    where: { id: "store" },
    update: {},
    create: {
      id: "store",
      namaToko: "Kantin POS-SMA",
      alamat: "Jl. Pendidikan No. 1",
      telepon: "0800-0000-0000",
      footerStruk: "Terima kasih telah berbelanja",
    },
  });

  console.log("Seed selesai: admin/admin123, kasir/kasir123, 3 kategori, 5 produk.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
