// src/app/layout.tsx — Layout raíz de la aplicación
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Reemplazo de Geist por Inter (garantiza que funcione siempre)
const geistSans = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Inter({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CanchaYa — Reservá tu cancha de fútbol",
    template: "%s | CanchaYa",
  },
  description:
    "Encontrá y reservá la cancha de fútbol perfecta en tu ciudad. Fácil, rápido y seguro.",
  keywords: ["cancha futbol", "reserva cancha", "futbol 5", "futbol 7"],
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: "CanchaYa",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100`}
      >
        {children}
      </body>
    </html>
  );
}