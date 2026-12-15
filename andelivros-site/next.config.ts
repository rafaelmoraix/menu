import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Capas (até 5 MB) e PDFs de documentos (até 10 MB) enviados pelo painel admin.
    serverActions: { bodySizeLimit: "11mb" },
  },
  images: {
    // As fotos já são enviadas otimizadas (webp); assim não depende do serviço pago de imagens da Cloudflare.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }, { protocol: "https", hostname: "i.ytimg.com" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Permite testar com os recursos da Cloudflare durante `npm run dev`.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
