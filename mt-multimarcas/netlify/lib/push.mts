import { getStore } from "@netlify/blobs"
import webpush from "web-push"
import { createHash } from "node:crypto"
import { equipe } from "./auth.mts"

/* Notificações no celular (Web Push). No iPhone funciona com o painel
   adicionado à Tela de Início (iOS 16.4+). Chaves VAPID: VAPID_PUBLIC e VAPID_PRIVATE. */

export const pushStore = () => getStore({ name: "push", consistency: "strong" })
export const pushAtivo = () => !!(Netlify.env.get("VAPID_PUBLIC") && Netlify.env.get("VAPID_PRIVATE"))
const chave = (usuario: string, endpoint: string) =>
  `sub/${usuario}/${createHash("sha256").update(endpoint).digest("hex").slice(0, 32)}`

type Inscricao = { endpoint: string; keys: { p256dh: string; auth: string } }

export function inscricaoValida(s: any): s is Inscricao {
  return !!s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000
    && typeof s.keys?.p256dh === "string" && typeof s.keys?.auth === "string"
}

export async function salvarInscricao(usuario: string, s: Inscricao) {
  await pushStore().setJSON(chave(usuario, s.endpoint), { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth }, em: new Date().toISOString() })
}

export async function removerInscricao(usuario: string, endpoint: string) {
  await pushStore().delete(chave(usuario, endpoint))
}

/** Manda notificação para pessoas da equipe ("todos" = equipe inteira). Nunca lança erro. */
export async function notificar(destinos: string[] | "todos", msg: { title: string; body: string; tag?: string; url?: string }) {
  if (!pushAtivo()) return
  try {
    webpush.setVapidDetails(
      Netlify.env.get("URL") || "https://mt-multimarcas-catalogo.netlify.app",
      Netlify.env.get("VAPID_PUBLIC")!,
      Netlify.env.get("VAPID_PRIVATE")!,
    )
    const store = pushStore()
    const pessoas = destinos === "todos" ? equipe().map((u) => u.id) : destinos
    const listas = await Promise.all(pessoas.map((u) => store.list({ prefix: `sub/${u}/` })))
    const chaves = listas.flatMap((l) => l.blobs.map((b) => b.key))
    const corpo = JSON.stringify({ ...msg, body: msg.body.slice(0, 160) })
    await Promise.allSettled(chaves.map(async (k) => {
      const s: any = await store.get(k, { type: "json" })
      if (!s) return
      try {
        await webpush.sendNotification(s, corpo, { TTL: 3600, urgency: "high", timeout: 5000 })
      } catch (e: any) {
        if (e?.statusCode === 404 || e?.statusCode === 410) await store.delete(k) // aparelho desinstalou ou bloqueou
      }
    }))
  } catch (e: any) {
    console.error("Falha ao notificar:", e?.message)
  }
}
