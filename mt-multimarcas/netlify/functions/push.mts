import type { Config, Context } from "@netlify/functions"
import { autorizado, naoAutorizado } from "../lib/auth.mts"
import { inscricaoValida, notificar, pushAtivo, removerInscricao, salvarInscricao } from "../lib/push.mts"

// GET  /api/push/chave      -> chave pública para o aparelho se inscrever
// POST /api/push/inscrever  -> { inscricao } guarda o aparelho de quem está logado
// POST /api/push/remover    -> { endpoint }
// POST /api/push/teste      -> manda uma notificação de teste para quem está logado
export default async (req: Request, context: Context) => {
  const eu = autorizado(req)
  if (!eu) return naoAutorizado()
  const acao = context.params.acao

  if (acao === "chave" && req.method === "GET") {
    return Response.json({ ativo: pushAtivo(), chave: Netlify.env.get("VAPID_PUBLIC") || null })
  }
  if (req.method !== "POST") return Response.json({ erro: "Rota inválida" }, { status: 404 })
  if (!pushAtivo()) return Response.json({ erro: "Notificações ainda não configuradas no servidor." }, { status: 501 })

  let corpo: any = {}
  try { corpo = await req.json() } catch { /* vazio */ }

  if (acao === "inscrever") {
    if (!inscricaoValida(corpo?.inscricao)) return Response.json({ erro: "Inscrição inválida." }, { status: 400 })
    await salvarInscricao(eu.id, corpo.inscricao)
    return Response.json({ ok: true })
  }
  if (acao === "remover") {
    if (typeof corpo?.endpoint === "string") await removerInscricao(eu.id, corpo.endpoint)
    return Response.json({ ok: true })
  }
  if (acao === "teste") {
    await notificar([eu.id], { title: "MT Multimarcas", body: `Tudo certo, ${eu.nome}! As notificações estão funcionando. 🏍️`, tag: "teste", url: "/admin/" })
    return Response.json({ ok: true })
  }
  return Response.json({ erro: "Rota inválida" }, { status: 404 })
}

export const config: Config = { path: "/api/push/:acao", method: ["GET", "POST"] }
