import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Demo Factory",
  description: "Genera demo di siti per attività locali",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
