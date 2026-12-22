import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexus FX | Market Intelligence",
  description:
    "Forex market analysis, transparent signal context, and paper trading tools. Market data availability is clearly labeled.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
