import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const jakarta = localFont({
  src: "./fonts/jakarta-normal.woff2",
  weight: "400 800",
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces-normal.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

const anton = localFont({
  src: "./fonts/anton-normal.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Andelivros — Associação do Nordeste das Distribuidoras e Editoras de Livros",
    template: "%s · Andelivros",
  },
  description:
    "Desde 1995 promovendo o livro e a leitura no Nordeste. Feiras, festivais literários e cursos gratuitos.",
};

export const viewport: Viewport = {
  themeColor: "#0b1f33",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} ${fraunces.variable} ${anton.variable}`}>
      <body>{children}</body>
    </html>
  );
}
