import type { Config, Context } from "@netlify/functions"
import { autorizado, naoAutorizado } from "../lib/auth.mts"
import { chamarConector, conectorAtivo } from "../lib/atendimento.mts"

/* Aba Tráfego pago: o site só repassa para a VPS, que guarda o token da Meta.
   GET  /api/trafego/status
   GET  /api/trafego/campanhas?periodo=last_7d
   POST /api/trafego/campanha     { id, status?, orcamentoDiario? }  (gerente ou operador)
   POST /api/trafego/conectar     { token, conta }                   (operador)
   POST /api/trafego/desconectar                                      (operador) */

const PERIODOS = ["today", "yesterday", "last_7d", "last_30d", "this_month", "last_month"]

export default async (req: Request, context: Context) => {
  const eu = autorizado(req)
  if (!eu) return naoAutorizado()
  if (!conectorAtivo()) return Response.json({ erro: "O servidor da loja (VPS) não está ligado ao site." }, { status: 409 })
  const acao = context.params.acao
  const podeAlterar = eu.papel === "gerente" || eu.papel === "operador"

  try {
    if (req.method === "GET" && acao === "status") {
      return Response.json({ ...(await chamarConector("/meta/status")), podeAlterar, operador: eu.papel === "operador" })
    }
    if (req.method === "GET" && acao === "campanhas") {
      const p = new URL(req.url).searchParams.get("periodo") || "last_7d"
      return Response.json({ ...(await chamarConector(`/meta/campanhas?periodo=${PERIODOS.includes(p) ? p : "last_7d"}`)), podeAlterar })
    }
    if (req.method !== "POST") return Response.json({ erro: "Rota inválida" }, { status: 404 })
    let corpo: any = {}
    try { corpo = await req.json() } catch { /* vazio */ }

    if (acao === "campanha") {
      if (!podeAlterar) return Response.json({ erro: "Só o gerente pode alterar campanhas." }, { status: 403 })
      return Response.json(await chamarConector("/meta/campanha", {
        id: String(corpo.id || ""),
        ...(corpo.status ? { status: corpo.status } : {}),
        ...(corpo.orcamentoDiario != null ? { orcamentoDiario: Number(corpo.orcamentoDiario) } : {}),
      }))
    }
    if (eu.papel !== "operador") return Response.json({ erro: "Sem permissão." }, { status: 403 })
    if (acao === "conectar") {
      return Response.json(await chamarConector("/meta/conectar", { token: String(corpo.token || ""), conta: String(corpo.conta || "") }))
    }
    if (acao === "desconectar") return Response.json(await chamarConector("/meta/desconectar", {}))
    return Response.json({ erro: "Rota inválida" }, { status: 404 })
  } catch (e: any) {
    return Response.json({ erro: e?.message || "Algo deu errado." }, { status: 502 })
  }
}

export const config: Config = { path: "/api/trafego/:acao", method: ["GET", "POST"] }
