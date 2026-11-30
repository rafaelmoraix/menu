import { getStore } from "@netlify/blobs"
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"

/* Fotos, áudios, vídeos e documentos que os clientes mandam.
   Podem conter dados pessoais (ex.: foto de documento), então NÃO são públicos:
   o painel recebe um link assinado que vale por 24 horas. */

export const midiaStore = () => getStore({ name: "midia", consistency: "strong" })
export const TIPOS_MIDIA = ["imagem", "video", "audio", "documento", "figurinha"] as const
export const CHAVE_MIDIA = /^[a-z0-9]+-[a-f0-9]{12}$/
export const LIMITE_MIDIA = 4_200_000

const VALIDADE_MS = 24 * 60 * 60 * 1000
const segredo = () => `midia:${Netlify.env.get("ADMIN_PASSWORD") || ""}:${Netlify.env.get("CONECTOR_TOKEN") || ""}`
const assinar = (chave: string, exp: string) => createHmac("sha256", segredo()).update(`${chave}:${exp}`).digest("base64url")

export const novaChaveMidia = () => `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}`

/** Link de acesso temporário para o painel. */
export function linkMidia(chave: string): string {
  const exp = String(Date.now() + VALIDADE_MS)
  return `/midia/${chave}?t=${exp}.${assinar(chave, exp)}`
}

export function linkValido(chave: string, t: string | null): boolean {
  const [exp, sig] = String(t || "").split(".")
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false
  const a = Buffer.from(assinar(chave, exp)), b = Buffer.from(sig)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Limpa os dados de mídia que chegam do conector. */
export function sanitizarMidia(m: any) {
  if (!m || typeof m !== "object" || !TIPOS_MIDIA.includes(m.tipo)) return undefined
  if (m.grande) return { tipo: m.tipo, grande: true }
  if (typeof m.chave !== "string" || !CHAVE_MIDIA.test(m.chave)) return undefined
  return {
    tipo: m.tipo as string,
    chave: m.chave as string,
    mime: String(m.mime || "").slice(0, 80),
    nome: String(m.nome || "").slice(0, 120),
  }
}
