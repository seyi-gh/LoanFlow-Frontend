import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BackendWakeDisclaimer from "@/components/ui/BackendWakeDisclaimer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LoanFlow",
  description: "Sistema de solicitudes de crédito",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <BackendWakeDisclaimer />
        {children}
      </body>
    </html>
  );
}