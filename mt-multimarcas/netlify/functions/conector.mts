import type { Config, Context } from "@netlify/functions"
import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { autorizado, naoAutorizado } from "../lib/auth.mts"
import { LIMITE_MIDIA, TIPOS_MIDIA, midiaStore, novaChaveMidia, sanitizarMidia } from "../lib/midia.mts"
import {
  chamarConector, conectorAtivo, limparTel, loja, modo, registrarEntrada, registrarSaidaCelular, sanitizarOrigem, telValido,
} from "../lib/atendimento.mts"

// Ligação com o conector de WhatsApp da VPS (modo QR code)
// POST /api/conector/evento       <- a VPS avisa mensagem nova (token do conector)
// GET  /api/conector/status       -> painel: conectado? QR code? (usuário logado)
// POST /api/conector/parear       -> painel: código de 8 dígitos no lugar do QR (só gerente)
// POST /api/conector/desconectar  -> painel: desconecta o aparelho (só gerente)

const hash = (s: string) => createHash("sha256").update(s).digest()
function tokenDoConector(req: Request): boolean {
  const esperado = Netlify.env.get("CONECTOR_TOKEN") || ""
  const recebido = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")
  return esperado.length >= 20 && timingSafeEqual(hash(recebido), hash(esperado))
}

export default async (req: Request, context: Context) => {
  const acao = context.params.acao

  /* ---------- Arquivo de mídia vindo da VPS (foto, áudio...) ---------- */
  if (acao === "midia" && req.method === "POST") {
    if (!tokenDoConector(req)) return Response.json({ erro: "Não autorizado" }, { status: 401 })
    const tipo = req.headers.get("x-tipo") || ""
    if (!(TIPOS_MIDIA as readonly string[]).includes(tipo)) return Response.json({ erro: "Tipo inválido" }, { status: 400 })
    const dados = await req.arrayBuffer()
    if (!dados.byteLength || dados.byteLength > LIMITE_MIDIA) return Response.json({ erro: "Arquivo vazio ou grande demais" }, { status: 413 })
    let nome = ""
    try { nome = decodeURIComponent(req.headers.get("x-nome") || "").slice(0, 120) } catch { /* nome inválido */ }
    const chave = novaChaveMidia()
    await midiaStore().set(chave, dados, {
      metadata: { mime: (req.headers.get("content-type") || "application/octet-stream").split(";")[0].slice(0, 80), tipo, nome },
    })
    return Response.json({ chave })
  }

  /* ---------- Evento vindo da VPS ---------- */
  if (acao === "evento" && req.method === "POST") {
    if (!tokenDoConector(req)) return Response.json({ erro: "Não autorizado" }, { status: 401 })
    if (modo() !== "qrcode") return Response.json({ ok: true, ignorado: "modo " + modo() })
    let e: any
    try { e = await req.json() } catch { return Response.json({ erro: "JSON inválido" }, { status: 400 }) }
    const tel = limparTel(e?.tel)
    const texto = String(e?.texto || "").slice(0, 4000)
    const id = String(e?.id || "").slice(0, 200)
    if (e?.tipo !== "mensagem" || !telValido(tel) || !texto || !id) return Response.json({ erro: "Evento inválido" }, { status: 400 })
    if (await loja().get(`wa/${id}`)) return Response.json({ ok: true, repetida: true }) // já registrada (ex.: enviada pelo CRM)
    const em = !isNaN(Date.parse(e.em)) ? new Date(e.em).toISOString() : new Date().toISOString()
    const midia = sanitizarMidia(e.midia)
    if (e.deMim) await registrarSaidaCelular(tel, texto, em, id, midia)
    else await registrarEntrada(tel, String(e.nome || "").slice(0, 60), texto, em, id, midia, sanitizarOrigem(e.origem))
    return Response.json({ ok: true })
  }

  /* ---------- Painel ---------- */
  const eu = autorizado(req)
  if (!eu) return naoAutorizado()
  if (!conectorAtivo()) return Response.json({ configurado: false })

  try {
    if (acao === "ticket" && req.method === "GET") {
      // Ticket para o painel receber avisos em tempo real direto da VPS (vale 12h)
      const exp = String(Date.now() + 12 * 3600 * 1000)
      const sig = createHmac("sha256", Netlify.env.get("CONECTOR_TOKEN") || "").update(`tempo-real:${eu.id}:${exp}`).digest("base64url")
      const base = (Netlify.env.get("CONECTOR_URL") || "").replace(/\/$/, "")
      return Response.json({ url: `${base}/tempo-real?ticket=${encodeURIComponent(`${eu.id}.${exp}.${sig}`)}` })
    }
    if (acao === "status" && req.method === "GET") {
      const s = await chamarConector("/status")
      return Response.json({ configurado: true, conectado: !!s.conectado, numero: s.numero || null, qr: s.qr || null, desde: s.desde || null })
    }
    if (acao === "parear" && req.method === "POST") {
      if (eu.papel !== "gerente") return Response.json({ erro: "Só o gerente pode conectar o WhatsApp." }, { status: 403 })
      let corpo: any = {}
      try { corpo = await req.json() } catch { /* vazio */ }
      const tel = limparTel(corpo?.tel)
      if (!telValido(tel)) return Response.json({ erro: "Informe o número com DDD." }, { status: 400 })
      const r = await chamarConector("/parear", { tel })
      return Response.json({ codigo: String(r.codigo || "") })
    }
    if (acao === "desconectar" && req.method === "POST") {
      if (eu.papel !== "gerente") return Response.json({ erro: "Só o gerente pode desconectar o WhatsApp." }, { status: 403 })
      await chamarConector("/desconectar", {})
      return Response.json({ ok: true })
    }
  } catch (err: any) {
    return Response.json({ configurado: true, conectado: false, erro: err.message }, { status: 502 })
  }
  return Response.json({ erro: "Rota inválida" }, { status: 404 })
}

export const config: Config = { path: "/api/conector/:acao", method: ["GET", "POST"] }
