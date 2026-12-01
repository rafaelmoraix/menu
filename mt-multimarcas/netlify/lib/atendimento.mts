import { getStore } from "@netlify/blobs"
import { randomBytes } from "node:crypto"
import { notificar } from "./push.mts"

/* ============================================================
   Atendimento (CRM de WhatsApp)
   - conv/<telefone>          dados da conversa (quem atende, etapa, notas...)
   - msg/<telefone>/<tempo>   cada mensagem (uma chave por mensagem: nunca se perde)
   - wa/<id do WhatsApp>      atalho para atualizar o status (enviada/lida)
   Sem as credenciais da Meta o sistema roda em MODO DEMONSTRAÇÃO, num
   armazenamento separado, para mostrar à equipe sem tocar no WhatsApp real.
   ============================================================ */

export const ETAPAS = ["novo", "atendimento", "proposta", "vendido", "perdido"] as const
export type Etapa = (typeof ETAPAS)[number]

export type Conversa = {
  tel: string
  nome: string
  atendente: string | null
  etapa: Etapa
  notas: string
  naoLidas: number
  ultima: { texto: string; de: "cliente" | "loja"; em: string } | null
  ultimaEntradaEm: string | null // última msg do cliente (regra das 24h do WhatsApp)
  origem?: Origem // de onde o cliente veio (anúncio, site)
  criadoEm: string
  atualizadoEm: string
}

export type Mensagem = {
  id: string
  de: "cliente" | "loja"
  texto: string
  em: string
  atendente?: string | null // id de quem enviou (mensagens da loja)
  status?: "simulada" | "enviada" | "entregue" | "lida" | "falhou" | "celular"
  waId?: string
  // Foto/áudio/vídeo/documento: chave = arquivo privado (recebido); url = foto pública (enviada pela loja)
  midia?: { tipo: string; chave?: string; url?: string; mime?: string; nome?: string; grande?: boolean }
}

export type MidiaEnvio = { url: string }
export type Origem = { tipo: "anuncio" | "site"; titulo?: string; texto?: string; link?: string; id?: string; plataforma?: string; em?: string }

/** Limpa os dados de origem (anúncio) vindos do WhatsApp. */
export function sanitizarOrigem(o: any): Origem | undefined {
  if (!o || o.tipo !== "anuncio") return undefined
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "")
  const link = s(o.link, 500)
  return {
    tipo: "anuncio",
    titulo: s(o.titulo, 200), texto: s(o.texto, 300), id: s(o.id, 100), plataforma: s(o.plataforma, 40),
    link: /^https:\/\//.test(link) ? link : "",
  }
}

/** Avisa os painéis abertos (via VPS) que algo mudou. Nunca lança erro. */
export async function avisarTempoReal(tel?: string) {
  if (modo() !== "qrcode") return
  try { await chamarConector("/aviso", { tel: tel || null }) } catch { /* VPS fora: o painel atualiza sozinho em instantes */ }
}
export const URL_FOTO_ENVIO = /^\/(fotos\/[A-Za-z0-9._-]+|img\/[A-Za-z0-9._\/-]+)$/

export const whatsappAtivo = () => !!(Netlify.env.get("WHATSAPP_TOKEN") && Netlify.env.get("WHATSAPP_PHONE_ID"))
export const conectorAtivo = () => !!(Netlify.env.get("CONECTOR_URL") && (Netlify.env.get("CONECTOR_TOKEN") || "").length >= 20)
/** whatsapp = API oficial da Meta | qrcode = conector na VPS | demo = demonstração */
export const modo = (): "whatsapp" | "qrcode" | "demo" => (whatsappAtivo() ? "whatsapp" : conectorAtivo() ? "qrcode" : "demo")
export const loja = () => getStore({ name: modo() === "demo" ? "atendimento-demo" : "atendimento", consistency: "strong" })

export const limparTel = (t: unknown) => String(t ?? "").replace(/\D/g, "").slice(0, 15)
export const telValido = (t: string) => /^\d{10,15}$/.test(t)
const agora = () => new Date().toISOString()
const chaveMsg = (tel: string, em: string) => `msg/${tel}/${em.replace(/[:.]/g, "-")}-${randomBytes(3).toString("hex")}`

export async function lerConversa(tel: string) {
  return (await loja().getWithMetadata(`conv/${tel}`, { type: "json" })) as { data: Conversa; etag: string } | null
}

/**
 * Altera a conversa só se ninguém mexeu nela no meio tempo (evita, por exemplo,
 * dois atendentes assumirem a mesma conversa ao mesmo tempo).
 * `fn` devolve a conversa nova, ou lança Error para recusar.
 */
export async function atualizarConversa(tel: string, fn: (c: Conversa | null) => Conversa): Promise<Conversa> {
  const store = loja()
  for (let tentativa = 0; tentativa < 6; tentativa++) {
    const atual = await lerConversa(tel)
    const nova = { ...fn(atual ? structuredClone(atual.data) : null), atualizadoEm: agora() }
    const r = atual
      ? await store.setJSON(`conv/${tel}`, nova, { onlyIfMatch: atual.etag })
      : await store.setJSON(`conv/${tel}`, nova, { onlyIfNew: true })
    if (r.modified) return nova
  }
  throw new Error("A conversa mudou ao mesmo tempo. Tente de novo.")
}

export async function salvarMensagem(tel: string, m: Omit<Mensagem, "id">): Promise<Mensagem> {
  const id = chaveMsg(tel, m.em)
  const msg = { ...m, id }
  await loja().setJSON(id, msg)
  if (m.waId) await loja().setJSON(`wa/${m.waId}`, { chave: id })
  return msg
}

export async function listarConversas(): Promise<Conversa[]> {
  const store = loja()
  const { blobs } = await store.list({ prefix: "conv/" })
  const lista = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }) as Promise<Conversa | null>))
  return lista.filter((c): c is Conversa => !!c).sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm))
}

export async function listarMensagens(tel: string): Promise<Mensagem[]> {
  const store = loja()
  const { blobs } = await store.list({ prefix: `msg/${tel}/` })
  const lista = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }) as Promise<Mensagem | null>))
  return lista.filter((m): m is Mensagem => !!m).sort((a, b) => a.em.localeCompare(b.em))
}

/** Mensagem que chegou do cliente (WhatsApp real ou simulada). */
export async function registrarEntrada(tel: string, nome: string, texto: string, em = agora(), waId?: string, midia?: Mensagem["midia"], origem?: Origem) {
  await salvarMensagem(tel, { de: "cliente", texto, em, waId, ...(midia ? { midia } : {}) })
  const conversa = await atualizarConversa(tel, (c) => ({
    tel,
    nome: (nome || c?.nome || "").slice(0, 60) || `+${tel}`,
    atendente: c?.atendente ?? null,
    // Cliente que volta depois de vendido/perdido reabre como novo
    etapa: !c || c.etapa === "vendido" || c.etapa === "perdido" ? "novo" : c.etapa,
    notas: c?.notas ?? "",
    naoLidas: (c?.naoLidas ?? 0) + 1,
    ultima: { texto: texto.slice(0, 140), de: "cliente", em },
    ultimaEntradaEm: em,
    criadoEm: c?.criadoEm ?? em,
    atualizadoEm: em,
    // Origem: anúncio (vem do WhatsApp) ou o botão "Tenho interesse" do site
    origem: origem ? { ...origem, em }
      : c?.origem ?? (/site da MT Multimarcas/i.test(texto) ? { tipo: "site" as const, em } : undefined),
  }))
  // Avisa no celular: conversa sem dono -> equipe toda; com dono -> só quem está atendendo
  await notificar(conversa.atendente ? [conversa.atendente] : "todos", {
    title: conversa.atendente ? conversa.nome : `Novo cliente: ${conversa.nome}`,
    body: texto,
    tag: `conv-${tel}`,
    url: `/admin/#conversa=${tel}`,
  })
  return conversa
}

/** Chama o conector da VPS (modo QR code). */
export async function chamarConector(caminho: string, corpo?: object) {
  const base = (Netlify.env.get("CONECTOR_URL") || "").replace(/\/$/, "")
  let r: Response
  try {
    r = await fetch(base + caminho, {
      method: corpo ? "POST" : "GET",
      headers: { authorization: `Bearer ${Netlify.env.get("CONECTOR_TOKEN")}`, "content-type": "application/json" },
      body: corpo ? JSON.stringify(corpo) : undefined,
      signal: AbortSignal.timeout(20000),
    })
  } catch {
    throw new Error("Não foi possível falar com o servidor do WhatsApp (VPS). Ele está ligado?")
  }
  const dados: any = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(dados?.erro || `O servidor do WhatsApp respondeu ${r.status}.`)
  return dados
}

/** Envia pelo canal ativo e devolve o id da mensagem no WhatsApp. */
export async function enviarMensagem(tel: string, texto: string, midia?: MidiaEnvio): Promise<string | undefined> {
  if (modo() === "whatsapp") return enviarWhatsApp(tel, texto, midia)
  if (modo() === "qrcode") return (await chamarConector("/enviar", { tel, texto, ...(midia ? { midia } : {}) }))?.id || undefined
  return undefined
}

/** Mensagem que alguém da loja mandou direto pelo celular. */
export async function registrarSaidaCelular(tel: string, texto: string, em: string, waId?: string, midia?: Mensagem["midia"]) {
  await salvarMensagem(tel, { de: "loja", texto, em, atendente: null, status: "celular", waId, ...(midia ? { midia } : {}) })
  return atualizarConversa(tel, (c) => ({
    tel, nome: c?.nome || `+${tel}`, atendente: c?.atendente ?? null, etapa: c?.etapa ?? "atendimento",
    notas: c?.notas ?? "", naoLidas: 0, ultima: { texto: texto.slice(0, 140), de: "loja", em },
    ultimaEntradaEm: c?.ultimaEntradaEm ?? null, criadoEm: c?.criadoEm ?? em, atualizadoEm: em,
  }))
}

/** Envia texto pelo WhatsApp oficial (Cloud API da Meta). */
export async function enviarWhatsApp(tel: string, texto: string, midia?: MidiaEnvio): Promise<string> {
  const site = (Netlify.env.get("URL") || "https://mt-multimarcas-catalogo.netlify.app").replace(/\/$/, "")
  const corpo = midia
    ? { messaging_product: "whatsapp", to: tel, type: "image", image: { link: site + midia.url, ...(texto ? { caption: texto } : {}) } }
    : { messaging_product: "whatsapp", to: tel, type: "text", text: { body: texto, preview_url: true } }
  const versao = Netlify.env.get("WHATSAPP_API_VERSION") || "v27.0"
  const r = await fetch(`https://graph.facebook.com/${versao}/${Netlify.env.get("WHATSAPP_PHONE_ID")}/messages`, {
    method: "POST",
    headers: { authorization: `Bearer ${Netlify.env.get("WHATSAPP_TOKEN")}`, "content-type": "application/json" },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(15000),
  })
  const dados: any = await r.json().catch(() => ({}))
  if (!r.ok) {
    const e = dados?.error
    if (e?.code === 131047) throw new Error("Passaram 24h desde a última mensagem do cliente. O WhatsApp só deixa responder depois que ele mandar uma mensagem nova.")
    throw new Error(`O WhatsApp recusou o envio: ${e?.message || r.status}`)
  }
  return dados?.messages?.[0]?.id || ""
}

/* ---------------- Conversas de demonstração ---------------- */
function haMin(min: number) { return new Date(Date.now() - min * 60_000).toISOString() }

export async function semearDemo(ids: string[]) {
  const [a1, a2, a3] = [ids[0] ?? null, ids[1] ?? null, ids[2] ?? null]
  const roteiro: Array<{ tel: string; nome: string; atendente: string | null; etapa: Etapa; notas?: string; naoLidas: number; msgs: Array<[number, "cliente" | "loja", string, (string | null)?]> }> = [
    {
      tel: "5511987654321", nome: "Carlos Henrique", atendente: null, etapa: "novo", naoLidas: 2,
      msgs: [
        [6, "cliente", "Boa tarde! Vocês têm Fazer 250 2019?"],
        [5, "cliente", "Se tiver, aceita minha Titan 2016 na troca?"],
      ],
    },
    {
      tel: "5511976543210", nome: "Juliana Martins", atendente: null, etapa: "novo", naoLidas: 1,
      msgs: [[2, "cliente", "Oi, vi a PCX 160 no site. Ainda está disponível? Qual a menor entrada?"]],
    },
    {
      tel: "5511965432109", nome: "Rafael Souza", atendente: a1, etapa: "atendimento", naoLidas: 0,
      notas: "Quer XRE 300. Tem entrada de R$ 8 mil. Prefere cor branca.",
      msgs: [
        [95, "cliente", "Olá, a XRE 300 2023 ainda tá aí?"],
        [93, "loja", "Olá Rafael! Tá sim, branca, 11.200 km, revisada. Quer que eu mande mais fotos?", a1],
        [90, "cliente", "Quero sim! E dá pra financiar em 36x?"],
        [88, "loja", "Dá sim! Com R$ 8 mil de entrada fica em torno de R$ 820 por mês. Vou te mandar a simulação certinha.", a1],
      ],
    },
    {
      tel: "5511954321098", nome: "Patrícia Lima", atendente: a2, etapa: "proposta", naoLidas: 1,
      notas: "Proposta: Ninja 400 por R$ 35.500 à vista. Aguardando resposta.",
      msgs: [
        [300, "cliente", "Boa noite, qual o menor valor à vista na Ninja 400?"],
        [290, "loja", "Boa noite Patrícia! À vista consigo fazer por R$ 35.500, com transferência inclusa.", a2],
        [20, "cliente", "Vou conversar com meu marido e te falo amanhã cedo 😊"],
      ],
    },
    {
      tel: "5511943210987", nome: "Marcos Vinícius", atendente: a3, etapa: "vendido", naoLidas: 0,
      notas: "Vendida CG 160 Titan 0 km. Entrega feita.",
      msgs: [
        [1500, "cliente", "Fechado então, passo aí amanhã pra assinar."],
        [1490, "loja", "Perfeito Marcos! Te espero às 10h. Traz RG, CPF e comprovante de residência.", a3],
        [200, "cliente", "Moto chegou certinha, muito obrigado pela atenção!"],
        [195, "loja", "Nós que agradecemos! Boas viagens e qualquer coisa estamos aqui 🏍️", a3],
      ],
    },
    {
      tel: "5511932109876", nome: "Fernanda Rocha", atendente: a1, etapa: "perdido", naoLidas: 0,
      notas: "Comprou em outra loja (preço).",
      msgs: [
        [3000, "cliente", "Vocês têm Biz 125?"],
        [2990, "loja", "Oi Fernanda! No momento não, mas posso procurar pra você. Até quanto quer investir?", a1],
        [2900, "cliente", "Ah, já achei em outro lugar, obrigada!"],
      ],
    },
  ]

  for (const r of roteiro) {
    for (const [min, de, texto, atendente] of r.msgs) {
      await salvarMensagem(r.tel, { de, texto, em: haMin(min), ...(de === "loja" ? { atendente: atendente ?? null, status: "simulada" as const } : {}) })
    }
    const ultima = r.msgs[r.msgs.length - 1]
    const entrada = [...r.msgs].reverse().find((m) => m[1] === "cliente")
    const c: Conversa = {
      tel: r.tel, nome: r.nome, atendente: r.atendente, etapa: r.etapa, notas: r.notas || "", naoLidas: r.naoLidas,
      ultima: { texto: ultima[2], de: ultima[1], em: haMin(ultima[0]) },
      ultimaEntradaEm: entrada ? haMin(entrada[0]) : null,
      criadoEm: haMin(r.msgs[0][0]), atualizadoEm: haMin(ultima[0]),
    }
    await loja().setJSON(`conv/${r.tel}`, c)
  }
  await loja().setJSON("demo-semeada", { em: agora() })
}

export async function apagarDemo() {
  const store = getStore({ name: "atendimento-demo", consistency: "strong" })
  const { blobs } = await store.list()
  await Promise.all(blobs.map((b) => store.delete(b.key)))
}
