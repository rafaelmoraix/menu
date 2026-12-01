/* =========================================================
   MT Multimarcas — Conector de WhatsApp (roda na VPS)
   - Mantém o WhatsApp da loja conectado (como o WhatsApp Web)
   - Repassa as mensagens para o CRM do site
   - Envia as respostas que os atendentes escrevem no CRM
   Configuração (arquivo .env): CONECTOR_TOKEN, SITE_URL, PORTA
   ========================================================= */
import makeWASocket, { Browsers, DisconnectReason, downloadMediaMessage, fetchLatestBaileysVersion, useMultiFileAuthState } from "@whiskeysockets/baileys"
import QRCode from "qrcode"
import pino from "pino"
import http from "node:http"
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import { readFile, rm, writeFile } from "node:fs/promises"
import { execFile } from "node:child_process"
import { tmpdir } from "node:os"
import { join } from "node:path"

const PORTA = Number(process.env.PORTA || 3000)
const TOKEN = process.env.CONECTOR_TOKEN || ""
const SITE = (process.env.SITE_URL || "").replace(/\/$/, "")
const PASTA = process.env.PASTA_SESSAO || "./sessao"
if (TOKEN.length < 20 || !SITE) {
  console.error("Faltam CONECTOR_TOKEN (20+ caracteres) e SITE_URL no .env")
  process.exit(1)
}

const logger = pino({ level: "warn" })
let sock = null
let estado = { conectado: false, qr: null, numero: null, desde: null, atualizado: new Date().toISOString() }
const mudar = (novo) => { estado = { ...estado, ...novo, atualizado: new Date().toISOString() } }

/* ---------------- Conexão com o WhatsApp ---------------- */
async function iniciar() {
  const { state, saveCreds } = await useMultiFileAuthState(PASTA)
  const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: undefined }))
  sock = makeWASocket({
    auth: state,
    version,
    logger,
    browser: Browsers.ubuntu("MT Multimarcas CRM"),
    markOnlineOnConnect: false, // não deixa o celular "sempre online" para os clientes
    syncFullHistory: false,
  })
  const atual = sock
  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", async (u) => {
    if (atual !== sock) return
    if (u.qr) mudar({ conectado: false, qr: await QRCode.toDataURL(u.qr, { margin: 1, width: 320 }) })
    if (u.connection === "open") {
      const numero = String(sock.user?.id || "").split(":")[0].split("@")[0]
      mudar({ conectado: true, qr: null, numero, desde: new Date().toISOString() })
      console.log(`Conectado: ${numero}`)
    }
    if (u.connection === "close") {
      const codigo = u.lastDisconnect?.error?.output?.statusCode
      const saiu = codigo === DisconnectReason.loggedOut
      mudar({ conectado: false, ...(saiu ? { numero: null, qr: null } : {}) })
      console.log(`Conexão fechada (${codigo})${saiu ? ": aparelho desconectado, gerando novo QR" : ", reconectando"}`)
      if (saiu) await rm(PASTA, { recursive: true, force: true })
      setTimeout(iniciar, saiu ? 1000 : 3000)
    }
  })

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return // ignora histórico antigo
    for (const m of messages) {
      try { await repassar(m) } catch (e) { console.error("Erro ao repassar:", e.message) }
    }
  })
}

/* ---------------- Mensagens ---------------- */
async function telefoneDe(key) {
  let jid = key?.remoteJid || ""
  if (jid.endsWith("@lid")) {
    jid = key.remoteJidAlt || (await sock.signalRepository?.lidMapping?.getPNForLID?.(jid).catch(() => null)) || ""
  }
  if (!jid.endsWith("@s.whatsapp.net")) return null // grupos, status, canais: ignora
  return jid.split("@")[0].split(":")[0]
}

function textoDe(msg) {
  const c = msg?.ephemeralMessage?.message || msg?.viewOnceMessage?.message || msg?.viewOnceMessageV2?.message
    || msg?.documentWithCaptionMessage?.message || msg
  if (!c || c.protocolMessage || c.reactionMessage || c.senderKeyDistributionMessage && Object.keys(c).length === 1) return null
  if (c.conversation) return c.conversation
  if (c.extendedTextMessage?.text) return c.extendedTextMessage.text
  if (c.imageMessage) return `📷 Foto${c.imageMessage.caption ? ": " + c.imageMessage.caption : ""}`
  if (c.videoMessage) return `🎥 Vídeo${c.videoMessage.caption ? ": " + c.videoMessage.caption : ""}`
  if (c.audioMessage) return "🎤 Áudio (ouça no celular)"
  if (c.documentMessage) return `📄 Documento${c.documentMessage.fileName ? ": " + c.documentMessage.fileName : ""}`
  if (c.stickerMessage) return "Figurinha"
  if (c.locationMessage) return `📍 Localização${c.locationMessage.name ? ": " + c.locationMessage.name : ""}`
  if (c.contactMessage) return `👤 Contato: ${c.contactMessage.displayName || ""}`
  if (c.buttonsResponseMessage) return c.buttonsResponseMessage.selectedDisplayText || "Resposta"
  if (c.listResponseMessage) return c.listResponseMessage.title || "Resposta"
  return null
}

/* ---------------- Fotos, áudios, vídeos e documentos ---------------- */
const LIMITE_MIDIA = 4_000_000 // o site aceita até ~4 MB por arquivo
const TIPOS_MIDIA = { imageMessage: "imagem", videoMessage: "video", audioMessage: "audio", documentMessage: "documento", stickerMessage: "figurinha" }

function conteudo(msg) {
  return msg?.ephemeralMessage?.message || msg?.viewOnceMessage?.message || msg?.viewOnceMessageV2?.message
    || msg?.documentWithCaptionMessage?.message || msg
}

// Áudio do WhatsApp (ogg/opus) nem sempre toca no iPhone: converte para MP3
async function paraMp3(dados) {
  const base = join(tmpdir(), `mt-${randomBytes(6).toString("hex")}`)
  try {
    await writeFile(`${base}.ogg`, dados)
    await new Promise((ok, falha) => execFile("ffmpeg", ["-y", "-loglevel", "error", "-i", `${base}.ogg`, "-vn", "-ac", "1", "-b:a", "64k", `${base}.mp3`], { timeout: 60000 }, (e) => (e ? falha(e) : ok())))
    return await readFile(`${base}.mp3`)
  } finally {
    await rm(`${base}.ogg`, { force: true }); await rm(`${base}.mp3`, { force: true })
  }
}

async function baixarMidia(m) {
  const c = conteudo(m.message)
  const campo = c && Object.keys(TIPOS_MIDIA).find((k) => c[k])
  if (!campo) return null
  const info = c[campo]
  const tipo = TIPOS_MIDIA[campo]
  let mime = String(info.mimetype || "application/octet-stream").split(";")[0].trim()
  if (Number(info.fileLength || 0) > 25 * 1024 * 1024) return { tipo, grande: true }
  let dados = await downloadMediaMessage(m, "buffer", {}, { logger, reuploadRequest: sock.updateMediaMessage })
  if (tipo === "audio") {
    try { dados = await paraMp3(dados); mime = "audio/mpeg" } catch (e) { console.error("Conversão de áudio falhou:", e.message) }
  }
  if (dados.length > LIMITE_MIDIA) return { tipo, grande: true }
  const nome = String(info.fileName || "").slice(0, 120)
  const r = await fetch(`${SITE}/api/conector/midia`, {
    method: "POST",
    headers: { authorization: `Bearer ${TOKEN}`, "content-type": mime, "x-tipo": tipo, "x-nome": encodeURIComponent(nome) },
    body: dados,
    signal: AbortSignal.timeout(60000),
  })
  if (!r.ok) throw new Error(`envio da mídia ao site falhou (${r.status})`)
  const { chave } = await r.json()
  return { chave, tipo, mime, nome }
}

const fila = [] // eventos que não chegaram no site (sem internet, site fora): tenta de novo
async function enviarAoSite(evento) {
  const r = await fetch(`${SITE}/api/conector/evento`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(evento),
    signal: AbortSignal.timeout(15000),
  })
  if (!r.ok) throw new Error(`site respondeu ${r.status}`)
}

/* De qual anúncio o cliente veio (anúncios "clique para o WhatsApp" do Facebook/Instagram) */
function origemDe(msg) {
  const c = conteudo(msg)
  if (!c) return null
  const ctx = c.extendedTextMessage?.contextInfo || c.imageMessage?.contextInfo || c.videoMessage?.contextInfo
    || c.messageContextInfo || Object.values(c).find((v) => v && typeof v === "object" && v.contextInfo)?.contextInfo
  const ad = ctx?.externalAdReply
  if (!ad && !ctx?.conversionSource && !ctx?.entryPointConversionSource) return null
  return {
    tipo: "anuncio",
    titulo: String(ad?.title || "").slice(0, 200),
    texto: String(ad?.body || "").slice(0, 300),
    link: String(ad?.sourceUrl || "").slice(0, 500),
    id: String(ad?.sourceId || "").slice(0, 100),
    plataforma: String(ctx?.entryPointConversionApp || ad?.sourceType || ctx?.conversionSource || "").slice(0, 40),
  }
}

async function repassar(m) {
  const tel = await telefoneDe(m.key)
  const texto = textoDe(m.message)
  if (!tel || !texto || !m.key?.id) return
  const evento = {
    tipo: "mensagem",
    id: m.key.id,
    tel,
    nome: m.key.fromMe ? "" : (m.pushName || ""),
    texto: texto.slice(0, 4000),
    em: new Date(Number(m.messageTimestamp || Date.now() / 1000) * 1000).toISOString(),
    deMim: !!m.key.fromMe, // mensagem enviada pelo celular da loja
    midia: await baixarMidia(m).catch((e) => { console.error("Mídia:", e.message); return null }),
    origem: m.key.fromMe ? null : origemDe(m.message),
  }
  try { await enviarAoSite(evento); avisarPainel(tel) } catch (e) {
    console.error("Site indisponível, guardando para tentar de novo:", e.message)
    fila.push(evento)
  }
}
setInterval(async () => {
  while (fila.length) {
    try { await enviarAoSite(fila[0]); avisarPainel(fila[0].tel); fila.shift() } catch { break }
  }
}, 30000)

async function enviar(tel, texto, midia) {
  if (!estado.conectado || !sock) throw Object.assign(new Error("WhatsApp desconectado. Leia o QR code no painel."), { status: 503 })
  const [r] = await sock.onWhatsApp(tel)
  if (!r?.exists) throw Object.assign(new Error("Esse número não tem WhatsApp."), { status: 404 })
  let conteudoEnvio = { text: texto }
  if (midia?.url) {
    // Só fotos do próprio site (estoque ou enviadas pelo painel)
    if (!/^\/(fotos\/[A-Za-z0-9._-]+|img\/[A-Za-z0-9._\/-]+)$/.test(midia.url)) throw Object.assign(new Error("Foto inválida."), { status: 400 })
    const f = await fetch(SITE + midia.url, { signal: AbortSignal.timeout(30000) })
    if (!f.ok) throw Object.assign(new Error("Não foi possível baixar a foto do site."), { status: 502 })
    conteudoEnvio = { image: Buffer.from(await f.arrayBuffer()), ...(texto ? { caption: texto } : {}) }
  }
  const enviada = await sock.sendMessage(r.jid, conteudoEnvio)
  return enviada?.key?.id || ""
}

/* ---------------- Tempo real: avisa os painéis abertos na hora ----------------
   O painel abre uma conexão aqui (EventSource) com um "ticket" que o site assina
   com o mesmo token. Quando algo muda, o painel busca os dados no site. */
const paineis = new Set()
function avisarPainel(tel) {
  const linha = `data: ${JSON.stringify({ tel: tel || null, em: Date.now() })}\n\n`
  for (const r of paineis) r.write(linha)
}
setInterval(() => { for (const r of paineis) r.write(": ping\n\n") }, 25000)

function ticketValido(ticket) {
  const [usuario, exp, sig] = String(ticket || "").split(".")
  if (!usuario || !exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false
  const certo = createHmac("sha256", TOKEN).update(`tempo-real:${usuario}:${exp}`).digest("base64url")
  const a = Buffer.from(certo), b = Buffer.from(sig)
  return a.length === b.length && timingSafeEqual(a, b)
}

function abrirTempoReal(req, res) {
  const ticket = new URL(req.url, "http://x").searchParams.get("ticket")
  const cors = { "access-control-allow-origin": SITE }
  if (!ticketValido(ticket)) { res.writeHead(401, cors); return res.end() }
  res.writeHead(200, { ...cors, "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive", "x-accel-buffering": "no" })
  res.write("retry: 3000\n: conectado\n\n")
  paineis.add(res)
  req.on("close", () => paineis.delete(res))
}

/* ---------------- API para o site (protegida por token) ---------------- */
const hash = (s) => createHash("sha256").update(String(s)).digest()
const autorizado = (req) => timingSafeEqual(hash((req.headers.authorization || "").replace(/^Bearer\s+/i, "")), hash(TOKEN))
const json = (res, status, dados) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(dados)) }

function lerCorpo(req) {
  return new Promise((ok, falha) => {
    let dados = ""
    req.on("data", (p) => { dados += p; if (dados.length > 64 * 1024) { req.destroy(); falha(new Error("Corpo grande demais")) } })
    req.on("end", () => { try { ok(dados ? JSON.parse(dados) : {}) } catch { falha(new Error("JSON inválido")) } })
  })
}

http.createServer(async (req, res) => {
  try {
    if (req.url === "/saude") return json(res, 200, { ok: true })
    if (req.method === "GET" && req.url.startsWith("/tempo-real?")) return abrirTempoReal(req, res)
    if (!autorizado(req)) return json(res, 401, { erro: "Não autorizado" })

    if (req.method === "GET" && req.url === "/status") return json(res, 200, estado)

    if (req.method === "POST" && req.url === "/enviar") {
      const { tel, texto, midia } = await lerCorpo(req)
      const numero = String(tel || "").replace(/\D/g, "")
      if (!/^\d{10,15}$/.test(numero) || (!texto && !midia?.url)) return json(res, 400, { erro: "Telefone ou texto inválido" })
      return json(res, 200, { id: await enviar(numero, String(texto || "").slice(0, 4000), midia) })
    }

    if (req.method === "POST" && req.url === "/aviso") {
      const { tel } = await lerCorpo(req)
      avisarPainel(String(tel || "").replace(/\D/g, "") || null)
      return json(res, 200, { ok: true, paineis: paineis.size })
    }

    if (req.method === "POST" && req.url === "/parear") {
      // Alternativa ao QR code: código de 8 letras/números para digitar no celular
      const { tel } = await lerCorpo(req)
      const numero = String(tel || "").replace(/\D/g, "")
      if (!/^\d{10,15}$/.test(numero)) return json(res, 400, { erro: "Telefone inválido" })
      if (estado.conectado) return json(res, 409, { erro: "O WhatsApp já está conectado." })
      if (!sock) return json(res, 503, { erro: "Conector iniciando, tente em alguns segundos." })
      const codigo = await sock.requestPairingCode(numero)
      return json(res, 200, { codigo })
    }

    if (req.method === "POST" && req.url === "/desconectar") {
      await sock?.logout().catch(() => {})
      return json(res, 200, { ok: true })
    }
    json(res, 404, { erro: "Rota inválida" })
  } catch (e) {
    json(res, e.status || 500, { erro: e.message || "Erro" })
  }
}).listen(PORTA, "127.0.0.1", () => console.log(`Conector ouvindo em 127.0.0.1:${PORTA}`))

iniciar()
