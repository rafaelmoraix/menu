import type { Config, Context } from "@netlify/functions"
import { CHAVE_MIDIA, linkValido, midiaStore } from "../lib/midia.mts"

// GET /midia/:chave?t=...  -> arquivo de mídia de uma conversa (link assinado, vale 24h)
export default async (req: Request, context: Context) => {
  const chave = context.params.chave
  if (!chave || !CHAVE_MIDIA.test(chave) || !linkValido(chave, new URL(req.url).searchParams.get("t"))) {
    return new Response("Link expirado ou inválido. Abra a conversa de novo no painel.", { status: 403 })
  }
  const item = await midiaStore().getWithMetadata(chave, { type: "arrayBuffer" })
  if (item === null) return new Response("Arquivo não encontrado", { status: 404 })
  const mimeOriginal = String(item.metadata?.mime || "").toLowerCase()
  const nome = String(item.metadata?.nome || "arquivo").replace(/[^\w.\- ]/g, "_")
  // Só abre no navegador o que é seguro (foto, áudio, vídeo, PDF). Qualquer outro
  // arquivo (ex.: .html, .svg) vira download, para não rodar código dentro do painel.
  const seguro = /^(image\/(jpeg|png|webp|gif)|audio\/[\w.+-]+|video\/[\w.+-]+|application\/pdf)$/.test(mimeOriginal)
  return new Response(item.data, {
    headers: {
      "content-type": seguro ? mimeOriginal : "application/octet-stream",
      "content-disposition": `${seguro ? "inline" : "attachment"}; filename="${nome}"`,
      "content-security-policy": "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox",
      "cache-control": "private, max-age=86400",
      "x-content-type-options": "nosniff",
    },
  })
}

export const config: Config = { path: "/midia/:chave", method: "GET" }
