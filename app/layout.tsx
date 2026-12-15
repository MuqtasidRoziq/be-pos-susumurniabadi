import type { ReactNode } from "react";

export const metadata = {
  title: "POS-SMA API",
  description: "Backend API untuk aplikasi kasir POS-SMA",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
