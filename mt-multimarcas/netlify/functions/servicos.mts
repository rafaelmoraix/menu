import type { Config, Context } from "@netlify/functions"
import { getStore } from "@netlify/blobs"
import { randomBytes } from "node:crypto"
import { autorizado, naoAutorizado } from "../lib/auth.mts"
import { lojaStore } from "../lib/motos.mts"
import { notificar } from "../lib/push.mts"

/* Pedidos de serviços que a equipe faz pelo painel e o Operador executa:
   - video:   vídeo da moto no Recife Ordinário (2 por mês para a loja toda)
   - anuncio: anúncio pago (impulsionamento) de uma moto
   GET  /api/servicos/:tipo                 -> pedidos + cota
   POST /api/servicos/:tipo/pedir           -> { motoId, obs, valorDia?, dias?, regiao? }
   POST /api/servicos/:tipo/cancelar        -> { id }  (pedido ainda aguardando)
   POST /api/servicos/:tipo/<acao>          -> { id, ... }  ações do Operador */

const FUSO_MS = -3 * 3600 * 1000 // Brasília
type Tipo = "video" | "anuncio"
const REGRAS: Record<Tipo, { limiteMes: number | null; acoesOperador: Record<string, { de: string[]; para: string }>; titulo: string }> = {
  video: {
    limiteMes: 2,
    titulo: "Vídeo no Recife Ordinário",
    acoesOperador: {
      agendar: { de: ["aguardando", "agendado"], para: "agendado" },
      publicar: { de: ["aguardando", "agendado"], para: "publicado" },
      recusar: { de: ["aguardando", "agendado"], para: "recusado" },
    },
  },
  anuncio: {
    limiteMes: null,
    titulo: "Anúncio pago",
    acoesOperador: {
      ativar: { de: ["aguardando"], para: "ativo" },
      concluir: { de: ["ativo"], para: "concluido" },
      recusar: { de: ["aguardando"], para: "recusado" },
    },
  },
}

type Pedido = {
  id: string; tipo: Tipo; motoId: string; status: string; pedidoPor: string; pedidoEm: string; obs: string
  valorDia?: number; dias?: number; regiao?: string
  agendadoPara?: string; link?: string; motivo?: string; atualizadoEm?: string
  moto: { marca: string; modelo: string; ano: number; km: number; preco: number; fotos: string[] }
}

const store = () => getStore({ name: "servicos", consistency: "strong" })
const erro = (msg: string, status = 400) => Response.json({ erro: msg }, { status })
const txt = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "")

/** Dia 1 do mês atual, 00:00 de Brasília, em ms UTC. */
function inicioMes(agora = Date.now()) {
  const l = new Date(agora + FUSO_MS)
  return Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), 1) - FUSO_MS
}
function inicioProximoMes(agora = Date.now()) {
  const l = new Date(agora + FUSO_MS)
  return Date.UTC(l.getUTCFullYear(), l.getUTCMonth() + 1, 1) - FUSO_MS
}
const contaNaCota = (p: Pedido) => p.status !== "recusado" && p.status !== "cancelado" && Date.parse(p.pedidoEm) >= inicioMes()

async function ler(tipo: Tipo) {
  const r = await store().getWithMetadata(`pedidos-${tipo}`, { type: "json" })
  return r ? { pedidos: (r.data as Pedido[]) || [], etag: r.etag, existe: true } : { pedidos: [] as Pedido[], existe: false }
}
async function alterar(tipo: Tipo, fn: (l: Pedido[]) => Pedido[]) {
  for (let i = 0; i < 6; i++) {
    const { pedidos, etag, existe } = await ler(tipo)
    const nova = fn(structuredClone(pedidos))
    const r = etag ? await store().setJSON(`pedidos-${tipo}`, nova, { onlyIfMatch: etag })
      : existe ? await store().setJSON(`pedidos-${tipo}`, nova)
      : await store().setJSON(`pedidos-${tipo}`, nova, { onlyIfNew: true })
    if (r.modified !== false) return nova
  }
  throw new Error("Muita gente mexendo ao mesmo tempo. Tente de novo.")
}

function resposta(tipo: Tipo, pedidos: Pedido[], operador: boolean) {
  const limite = REGRAS[tipo].limiteMes
  const usados = pedidos.filter(contaNaCota).length
  return Response.json({
    tipo, operador, limite, usados,
    restantes: limite == null ? null : Math.max(0, limite - usados),
    renovaEm: new Date(inicioProximoMes()).toISOString(),
    pedidos: pedidos.slice().sort((a, b) => b.pedidoEm.localeCompare(a.pedidoEm)).slice(0, 200),
  })
}

export default async (req: Request, context: Context) => {
  const eu = autorizado(req)
  if (!eu) return naoAutorizado()
  const tipo = context.params.tipo as Tipo
  if (!REGRAS[tipo]) return erro("Serviço inválido.", 404)
  const operador = eu.papel === "operador"
  const acao = context.params.acao

  try {
    if (req.method === "GET") return resposta(tipo, (await ler(tipo)).pedidos, operador)
    let c: any = {}
    try { c = await req.json() } catch { /* vazio */ }

    if (acao === "pedir") {
      const motos: any[] = (await lojaStore().get("motos", { type: "json" })) || []
      const m = motos.find((x) => x.id === c.motoId)
      if (!m) return erro("Moto não encontrada no estoque.")
      if (m.status === "vendida") return erro("Essa moto está marcada como vendida.")
      let extra: Partial<Pedido> = {}
      if (tipo === "anuncio") {
        const valorDia = Math.round(Number(c.valorDia) * 100) / 100
        const dias = Math.round(Number(c.dias))
        if (!(valorDia >= 5 && valorDia <= 2000)) return erro("Informe um valor por dia entre R$ 5 e R$ 2.000.")
        if (!(dias >= 1 && dias <= 60)) return erro("Informe a duração entre 1 e 60 dias.")
        extra = { valorDia, dias, regiao: txt(c.regiao, 120) }
      }
      const site = (Netlify.env.get("URL") || "https://mtmultimarcasmotos.site").replace(/\/$/, "")
      const lista = await alterar(tipo, (pedidos) => {
        const aberto = pedidos.find((p) => p.motoId === m.id && ["aguardando", "agendado", "ativo"].includes(p.status))
        if (aberto) throw new Error("Já existe um pedido em andamento para essa moto.")
        const limite = REGRAS[tipo].limiteMes
        if (limite != null && pedidos.filter(contaNaCota).length >= limite) {
          throw new Error(`Limite de ${limite} por mês atingido. Renova no dia 1.`)
        }
        pedidos.push({
          id: `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`, tipo, motoId: m.id, status: "aguardando",
          pedidoPor: eu.nome, pedidoEm: new Date().toISOString(), obs: txt(c.obs, 500), ...extra,
          moto: {
            marca: m.marca, modelo: m.modelo, ano: m.ano, km: m.km, preco: m.preco,
            fotos: (m.fotos || []).map((f: string) => (f.startsWith("/") ? site + f : `${site}/${f}`)),
          },
        })
        return pedidos
      })
      await notificar(["operador"], {
        title: `Novo pedido: ${REGRAS[tipo].titulo}`,
        body: `${m.marca} ${m.modelo} ${m.ano} — pedido por ${eu.nome}`,
        tag: `servico-${tipo}`, url: `/admin/#${tipo === "video" ? "videos" : "trafego"}`,
      })
      return resposta(tipo, lista, operador)
    }

    const id = typeof c.id === "string" ? c.id : ""
    if (!id) return erro("Pedido inválido.")

    if (acao === "cancelar") {
      const lista = await alterar(tipo, (pedidos) => {
        const p = pedidos.find((x) => x.id === id)
        if (!p) throw new Error("Pedido não encontrado.")
        if (p.status !== "aguardando") throw new Error("Só dá para cancelar pedido que ainda está aguardando.")
        p.status = "cancelado"; p.atualizadoEm = new Date().toISOString()
        return pedidos
      })
      return resposta(tipo, lista, operador)
    }

    const regra = REGRAS[tipo].acoesOperador[acao]
    if (!regra) return erro("Ação inválida.", 404)
    if (!operador) return erro("Sem permissão.", 403)
    const link = txt(c.link, 500)
    if (link && !/^https:\/\//i.test(link)) return erro("O link precisa começar com https://")
    const lista = await alterar(tipo, (pedidos) => {
      const p = pedidos.find((x) => x.id === id)
      if (!p) throw new Error("Pedido não encontrado.")
      if (!regra.de.includes(p.status)) throw new Error("Esse pedido não está numa etapa que permite essa ação.")
      p.status = regra.para
      p.atualizadoEm = new Date().toISOString()
      if (link) p.link = link
      if (acao === "agendar") p.agendadoPara = txt(c.data, 40)
      if (acao === "recusar") p.motivo = txt(c.motivo, 300)
      return pedidos
    })
    return resposta(tipo, lista, operador)
  } catch (e: any) {
    return erro(e?.message || "Algo deu errado.", 409)
  }
}

export const config: Config = { path: ["/api/servicos/:tipo", "/api/servicos/:tipo/:acao"], method: ["GET", "POST"] }
