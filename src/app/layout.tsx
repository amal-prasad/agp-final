import type { Metadata, Viewport } from "next";
import { Archivo, Newsreader } from "next/font/google";
import { LogoSprite } from "@/components/agp/Logo";
import "./globals.css";
import "./agp.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader", display: "swap" });

const title = "AGP Enterprises: AI assistants, CRMs and websites, Indore";
const description =
  "AGP Enterprises builds WhatsApp AI assistants, custom CRMs, workflow automation and websites for hospitals, schools, offices, travel companies and shops.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_IN", images: ["/agp/og.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/agp/og.jpg"] },
};

export const viewport: Viewport = { themeColor: "#ffdade", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${newsreader.variable} antialiased`}>
      <body>
        <LogoSprite />
        {children}
      </body>
    </html>
  );
}
