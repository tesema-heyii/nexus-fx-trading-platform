import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexus FX Intelligence",
  description:
    "A transparent forex market analysis and risk intelligence platform.",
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
