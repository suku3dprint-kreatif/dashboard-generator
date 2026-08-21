import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Papan Data Unit",
  description: "Dashboard ringan untuk unit kerja universitas — tanpa backend, tanpa database.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
