import type { Config, Context } from "@netlify/functions"
import { randomBytes } from "node:crypto"
import { autorizado, naoAutorizado } from "../lib/auth.mts"
import { limparTel, loja, telValido } from "../lib/atendimento.mts"
import { CHAVE_MIDIA, linkMidia, midiaStore, novaChaveMidia } from "../lib/midia.mts"

/* Documentos do cliente (RG, CNH, comprovante, proposta...). Ficam só no sistema:
   o cliente não recebe nada. Arquivos privados, abertos por link assinado.
   GET    /api/documentos/:tel            -> lista
   POST   /api/documentos/:tel            -> envia arquivo (corpo = bytes; x-nome, x-categoria)
                                             ou JSON { chave, nome, mime } para salvar algo que o cliente mandou
   DELETE /api/documentos/:tel/:id        -> remove */

const CATEGORIAS = ["RG / CNH", "CPF", "Comprovante de residência", "Comprovante de renda", "Proposta", "Contrato", "Documento da moto", "Outro"]
const MIMES = /^(application\/pdf|image\/(jpeg|png|webp))$/
const LIMITE = 4_200_000

type Documento = { id: string; chave: string; nome: string; mime: string; categoria: string; tamanho: number; por: string; em: string; origem: "upload" | "conversa" }

const erro = (msg: string, status = 400) => Response.json({ erro: msg }, { status })
const txt = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "")

async function listar(tel: string) {
  const store = loja()
  const { blobs } = await store.list({ prefix: `doc/${tel}/` })
  const docs = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }) as Promise<Documento | null>))
  return docs.filter((d): d is Documento => !!d).sort((a, b) => b.em.localeCompare(a.em))
    .map((d) => ({ ...d, url: linkMidia(d.chave) }))
}

export default async (req: Request, context: Context) => {
  const eu = autorizado(req)
  if (!eu) return naoAutorizado()
  const tel = limparTel(context.params.tel)
  if (!telValido(tel)) return erro("Conversa inválida.", 404)
  const store = loja()

  try {
    if (req.method === "GET") return Response.json({ documentos: await listar(tel), categorias: CATEGORIAS })

    if (req.method === "DELETE") {
      const id = String(context.params.id || "").replace(/[^a-z0-9-]/g, "")
      const doc = (await store.get(`doc/${tel}/${id}`, { type: "json" })) as Documento | null
      if (!doc) return erro("Documento não encontrado.", 404)
      await store.delete(`doc/${tel}/${id}`)
      if (doc.origem === "upload") await midiaStore().delete(doc.chave) // arquivo que veio da conversa continua na conversa
      return Response.json({ ok: true, documentos: await listar(tel) })
    }

    if (req.method !== "POST") return erro("Rota inválida.", 404)
    if (!(await store.get(`conv/${tel}`))) return erro("Conversa não encontrada.", 404)

    let doc: Documento
    const id = `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`
    const tipo = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase()

    if (tipo === "application/json") {
      // Salvar nos documentos um arquivo que o cliente mandou na conversa
      const c: any = await req.json().catch(() => ({}))
      if (typeof c.chave !== "string" || !CHAVE_MIDIA.test(c.chave)) return erro("Arquivo inválido.")
      const meta = await midiaStore().getMetadata(c.chave)
      if (!meta) return erro("Arquivo não encontrado.", 404)
      const mime = String(meta.metadata?.mime || "")
      doc = {
        id, chave: c.chave, mime, origem: "conversa", tamanho: 0, por: eu.nome, em: new Date().toISOString(),
        nome: txt(c.nome, 120) || String(meta.metadata?.nome || "") || (mime.startsWith("image/") ? "Foto do cliente" : "Documento do cliente"),
        categoria: CATEGORIAS.includes(c.categoria) ? c.categoria : "Outro",
      }
    } else {
      if (!MIMES.test(tipo)) return erro("Envie PDF ou foto (JPG, PNG).", 415)
      const dados = await req.arrayBuffer()
      if (!dados.byteLength) return erro("Arquivo vazio.")
      if (dados.byteLength > LIMITE) return erro("Arquivo grande demais (máximo 4 MB).", 413)
      let nome = ""
      try { nome = decodeURIComponent(req.headers.get("x-nome") || "") } catch { /* nome inválido */ }
      let categoria = ""
      try { categoria = decodeURIComponent(req.headers.get("x-categoria") || "") } catch { /* inválida */ }
      const chave = novaChaveMidia()
      await midiaStore().set(chave, dados, { metadata: { mime: tipo, tipo: tipo === "application/pdf" ? "documento" : "imagem", nome: txt(nome, 120) } })
      doc = {
        id, chave, mime: tipo, origem: "upload", tamanho: dados.byteLength, por: eu.nome, em: new Date().toISOString(),
        nome: txt(nome, 120) || "Documento", categoria: CATEGORIAS.includes(categoria) ? categoria : "Outro",
      }
    }
    await store.setJSON(`doc/${tel}/${id}`, doc)
    return Response.json({ ok: true, documentos: await listar(tel) })
  } catch (e: any) {
    return erro(e?.message || "Algo deu errado.", 500)
  }
}

export const config: Config = { path: ["/api/documentos/:tel", "/api/documentos/:tel/:id"], method: ["GET", "POST", "DELETE"] }
