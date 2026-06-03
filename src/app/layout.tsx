import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: {
    default: "Chasquilla — Encuentra al profesional que necesitas",
    template: "%s | Chasquilla",
  },
  description:
    "Conectamos clientes con plomeros, electricistas, fotógrafos, animadores y cientos de profesionales cerca de ti. Lee reseñas reales y contrata con confianza.",
  keywords: ["servicios a domicilio", "profesionales", "plomero", "electricista", "fotógrafo", "Chile"],
  openGraph: {
    type: "website",
    locale: "es_CL",
    siteName: "Chasquilla",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <SessionProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
