import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Capas (até 5 MB) e PDFs de documentos (até 10 MB) enviados pelo painel admin.
    serverActions: { bodySizeLimit: "11mb" },
  },
  images: {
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
