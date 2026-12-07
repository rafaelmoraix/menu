import type { Config, Context } from "@netlify/functions"
import { getStore } from "@netlify/blobs"
import { randomBytes } from "node:crypto"
import { autorizado, naoAutorizado } from "../lib/auth.mts"
import { lojaStore } from "../lib/motos.mts"
import { notificar } from "../lib/push.mts"

/* Aba OLX: a equipe "direciona" motos do estoque para a OLX (5 por semana, a loja toda).
   Quem publica de fato é o Operador (acesso escondido), que marca o anúncio como ativo.
   Anúncio ativo vale 30 dias.
   GET  /api/olx                      -> pedidos + cota da semana
   POST /api/olx/direcionar           -> { motoId }
   POST /api/olx/cancelar             -> { id }  pedido ainda aguardando (devolve a cota)
   POST /api/olx/ativar               -> { id, link }   (operador)
   POST /api/olx/recusar              -> { id, motivo } (operador) */

const LIMITE_SEMANA = 5
const DURACAO_MS = 30 * 24 * 3600 * 1000
const FUSO_MS = -3 * 3600 * 1000 // horário de Brasília (sem horário de verão)

type Status = "aguardando" | "ativo" | "recusado" | "cancelado"
type Pedido = {
  id: string; motoId: string; status: Status; pedidoPor: string; pedidoEm: string
  ativadoEm?: string; expiraEm?: string; link?: string; motivo?: string
  moto: { marca: string; modelo: string; ano: number; km: number; preco: number; cor: string; cilindrada: number; categoria: string; condicao: string; descricao: string; opcionais: string[]; fotos: string[] }
}

const store = () => getStore({ name: "olx", consistency: "strong" })
const erro = (msg: string, status = 400) => Response.json({ erro: msg }, { status })

/** Segunda-feira 00:00 (Brasília) da semana atual, em ms UTC. */
function inicioSemana(agora = Date.now()) {
  const local = new Date(agora + FUSO_MS)
  const diasDesdeSegunda = (local.getUTCDay() + 6) % 7
  const meiaNoite = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - diasDesdeSegunda * 86400000
  return meiaNoite - FUSO_MS
}

const situacao = (p: Pedido) =>
  p.status === "ativo" && p.expiraEm && Date.parse(p.expiraEm) < Date.now() ? "expirado" : p.status

async function ler(): Promise<{ pedidos: Pedido[]; etag?: string; existe: boolean }> {
  const r = await store().getWithMetadata("pedidos", { type: "json" })
  return r ? { pedidos: (r.data as Pedido[]) || [], etag: r.etag, existe: true } : { pedidos: [], existe: false }
}
async function alterar(fn: (lista: Pedido[]) => Pedido[]) {
  for (let i = 0; i < 6; i++) {
    const { pedidos, etag, existe } = await ler()
    const nova = fn(structuredClone(pedidos))
    // Só grava se ninguém mudou a lista no meio tempo (etag). Sem etag, grava direto.
    const r = etag ? await store().setJSON("pedidos", nova, { onlyIfMatch: etag })
      : existe ? await store().setJSON("pedidos", nova)
      : await store().setJSON("pedidos", nova, { onlyIfNew: true })
    if (r.modified !== false) return nova
  }
  throw new Error("Muita gente mexendo ao mesmo tempo. Tente de novo.")
}

function resposta(pedidos: Pedido[], operador: boolean) {
  const inicio = inicioSemana()
  const usados = pedidos.filter((p) => Date.parse(p.pedidoEm) >= inicio && p.status !== "recusado" && p.status !== "cancelado").length
  return Response.json({
    limite: LIMITE_SEMANA, usados, restantes: Math.max(0, LIMITE_SEMANA - usados),
    renovaEm: new Date(inicio + 7 * 86400000).toISOString(),
    operador,
    pedidos: pedidos.slice().sort((a, b) => b.pedidoEm.localeCompare(a.pedidoEm)).slice(0, 200)
      .map((p) => ({ ...p, situacao: situacao(p) })),
  })
}

export default async (req: Request, context: Context) => {
  const eu = autorizado(req)
  if (!eu) return naoAutorizado()
  const operador = eu.papel === "operador"
  const acao = context.params.acao

  try {
    if (req.method === "GET") return resposta((await ler()).pedidos, operador)
    let corpo: any = {}
    try { corpo = await req.json() } catch { /* vazio */ }
    const id = typeof corpo.id === "string" ? corpo.id : ""

    /* ---------- Direcionar uma moto do estoque ---------- */
    if (acao === "direcionar") {
      const motos: any[] = (await lojaStore().get("motos", { type: "json" })) || []
      const m = motos.find((x) => x.id === corpo.motoId)
      if (!m) return erro("Moto não encontrada no estoque.")
      if (m.status === "vendida") return erro("Essa moto está marcada como vendida.")
      const site = (Netlify.env.get("URL") || "https://mt-multimarcas-catalogo.netlify.app").replace(/\/$/, "")
      const lista = await alterar((pedidos) => {
        const aberto = pedidos.find((p) => p.motoId === m.id && (situacao(p) === "aguardando" || situacao(p) === "ativo"))
        if (aberto) throw new Error(situacao(aberto) === "ativo" ? "Essa moto já está com anúncio ativo na OLX." : "Essa moto já foi direcionada e está aguardando ativação.")
        const inicio = inicioSemana()
        const usados = pedidos.filter((p) => Date.parse(p.pedidoEm) >= inicio && p.status !== "recusado" && p.status !== "cancelado").length
        if (usados >= LIMITE_SEMANA) throw new Error(`Limite de ${LIMITE_SEMANA} anúncios por semana atingido. Renova na segunda-feira.`)
        pedidos.push({
          id: `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`, motoId: m.id, status: "aguardando",
          pedidoPor: eu.nome, pedidoEm: new Date().toISOString(),
          moto: {
            marca: m.marca, modelo: m.modelo, ano: m.ano, km: m.km, preco: m.preco, cor: m.cor || "", cilindrada: m.cilindrada || 0,
            categoria: m.categoria || "", condicao: m.condicao || "", descricao: m.descricao || "", opcionais: m.opcionais || [],
            fotos: (m.fotos || []).map((f: string) => (f.startsWith("/") ? site + f : `${site}/${f}`)),
          },
        })
        return pedidos
      })
      await notificar(["operador"], { title: "Novo anúncio para a OLX", body: `${m.marca} ${m.modelo} ${m.ano} — pedido por ${eu.nome}`, tag: "olx", url: "/admin/#olx" })
      return resposta(lista, operador)
    }

    /* ---------- Ações num pedido ---------- */
    if (!id || !["cancelar", "ativar", "recusar"].includes(acao)) return erro("Rota inválida.", 404)
    if ((acao === "ativar" || acao === "recusar") && !operador) return erro("Sem permissão.", 403)
    const link = String(corpo.link || "").trim().slice(0, 500)
    if (acao === "ativar" && link && !/^https:\/\/([a-z0-9-]+\.)*olx\.com\.br\//i.test(link)) return erro("O link precisa ser de um anúncio da OLX (olx.com.br).")
    const lista = await alterar((pedidos) => {
      const p = pedidos.find((x) => x.id === id)
      if (!p) throw new Error("Pedido não encontrado.")
      if (acao === "cancelar") {
        if (p.status !== "aguardando") throw new Error("Só dá para cancelar pedido que ainda está aguardando.")
        p.status = "cancelado"
      } else if (acao === "ativar") {
        p.status = "ativo"
        p.ativadoEm = new Date().toISOString()
        p.expiraEm = new Date(Date.now() + DURACAO_MS).toISOString()
        if (link) p.link = link
      } else {
        p.status = "recusado"
        p.motivo = String(corpo.motivo || "").trim().slice(0, 300)
      }
      return pedidos
    })
    return resposta(lista, operador)
  } catch (e: any) {
    return erro(e?.message || "Algo deu errado.", 409)
  }
}

export const config: Config = { path: ["/api/olx", "/api/olx/:acao"], method: ["GET", "POST"] }
