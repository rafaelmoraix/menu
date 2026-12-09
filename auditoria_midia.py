#!/usr/bin/env python3
"""
auditoria_midia.py — Levanta as URLs de mídia (.mp4, .webm, .m3u8, ...) e de
vídeos incorporados (iframes do YouTube, Vimeo etc.) de uma página pública e
salva a lista em um arquivo de texto, uma URL por linha.

Boas práticas adotadas para não sobrecarregar o servidor de destino:
  * Consulta o robots.txt antes de acessar e respeita Disallow e Crawl-delay.
  * Identifica-se com um User-Agent honesto (configurável, com contato).
  * Acessa UMA página, com UMA aba, sem requisições em paralelo.
  * NÃO baixa vídeos, áudios, imagens nem fontes: essas requisições são
    bloqueadas no navegador (a URL é registrada, mas o arquivo não é baixado).
  * Pausas aleatórias entre as rolagens e limite máximo de rolagens.
  * Em resposta 429/503, espera o Retry-After (com teto) e tenta só mais uma vez.

Instalação:
    pip install playwright
    playwright install chromium

Uso:
    python auditoria_midia.py https://exemplo.org/acervo -o links.txt \\
        --contato "mailto:voce@exemplo.org"
"""

from __future__ import annotations

import argparse
import asyncio
import random
import re
import sys
import urllib.error
import urllib.request
from urllib.parse import urljoin, urlparse
from urllib.robotparser import RobotFileParser

from playwright.async_api import Request, Route, async_playwright

# Extensões de arquivos de mídia que queremos listar.
EXTENSOES_MIDIA = (
    "mp4", "m4v", "webm", "mov", "mkv", "avi", "ogv", "flv",
    "m3u8", "mpd",            # playlists de streaming (HLS / DASH)
    "mp3", "m4a", "ogg", "wav", "aac", "flac",
)
RE_MIDIA = re.compile(
    r"\.(?:%s)(?:$|[?#])" % "|".join(EXTENSOES_MIDIA), re.IGNORECASE
)

# Padrões de URLs de players incorporados.
RE_EMBED = re.compile(
    r"(youtube\.com/(?:embed|shorts|watch)|youtube-nocookie\.com/embed|youtu\.be/"
    r"|player\.vimeo\.com|vimeo\.com/\d+|dailymotion\.com/(?:embed|video)|dai\.ly/"
    r"|player\.twitch\.tv|clips\.twitch\.tv|facebook\.com/plugins/video"
    r"|tiktok\.com/embed|instagram\.com/(?:p|reel)/[^/]+/embed"
    r"|streamable\.com/(?:e|o)/|wistia\.(?:com|net)|fast\.wistia"
    r"|jwplayer|jwplatform|brightcove|kaltura|archive\.org/embed"
    r"|/embed/|/player/)",
    re.IGNORECASE,
)

# Recursos pesados que não precisamos baixar para encontrar os links.
TIPOS_BLOQUEADOS = {"media", "image", "font"}

USER_AGENT_PADRAO = "AuditoriaMidia/1.0 (verificacao de direitos autorais{contato})"

# JavaScript executado na página para coletar URLs candidatas do DOM.
JS_COLETA = r"""
() => {
  const out = [];
  const add = (url, origem) => {
    if (!url || typeof url !== "string") return;
    url = url.trim();
    if (!url || url.startsWith("data:") || url.startsWith("javascript:")) return;
    try { out.push([new URL(url, document.baseURI).href, origem]); } catch (e) {}
  };

  // <video>, <audio>, <source>, <track>
  document.querySelectorAll("video, audio, source").forEach(el => {
    add(el.getAttribute("src"), el.tagName.toLowerCase());
    add(el.currentSrc, el.tagName.toLowerCase());
    // atributos comuns de lazy-load
    ["data-src", "data-video", "data-video-src", "data-url", "data-mp4"]
      .forEach(a => add(el.getAttribute(a), el.tagName.toLowerCase() + "[" + a + "]"));
  });

  // <iframe>, <embed>, <object>
  document.querySelectorAll("iframe, embed").forEach(el => {
    add(el.getAttribute("src"), el.tagName.toLowerCase());
    add(el.getAttribute("data-src"), el.tagName.toLowerCase() + "[data-src]");
  });
  document.querySelectorAll("object").forEach(el => add(el.getAttribute("data"), "object"));

  // Links <a href>
  document.querySelectorAll("a[href]").forEach(el => add(el.getAttribute("href"), "a"));

  // Qualquer elemento com data-* que pareça apontar para vídeo
  document.querySelectorAll("[data-video-url], [data-embed], [data-embed-url], [data-video-id][data-provider]")
    .forEach(el => {
      add(el.getAttribute("data-video-url"), "data-video-url");
      add(el.getAttribute("data-embed"), "data-embed");
      add(el.getAttribute("data-embed-url"), "data-embed-url");
    });

  // Metadados Open Graph / Twitter
  document.querySelectorAll(
    'meta[property^="og:video"], meta[name^="twitter:player"], meta[property^="twitter:player"]'
  ).forEach(el => add(el.getAttribute("content"), "meta"));
  document.querySelectorAll('link[rel="video_src"]').forEach(el => add(el.getAttribute("href"), "link"));

  // JSON-LD (schema.org VideoObject: contentUrl / embedUrl)
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    for (const [k, v] of Object.entries(node)) {
      if ((k === "contentUrl" || k === "embedUrl") && typeof v === "string") add(v, "json-ld");
      else walk(v);
    }
  };
  document.querySelectorAll('script[type="application/ld+json"]').forEach(s => {
    try { walk(JSON.parse(s.textContent)); } catch (e) {}
  });

  return out;
}
"""


def classificar(url: str) -> str | None:
    """Retorna 'arquivo', 'embed' ou None (não é mídia)."""
    if urlparse(url).scheme not in ("http", "https"):
        return None
    if RE_MIDIA.search(url):
        return "arquivo"
    if RE_EMBED.search(url):
        return "embed"
    return None


def verificar_robots(url: str, user_agent: str, timeout: float) -> tuple[bool, float | None]:
    """Consulta o robots.txt do site. Retorna (permitido, crawl_delay)."""
    partes = urlparse(url)
    robots_url = f"{partes.scheme}://{partes.netloc}/robots.txt"
    rp = RobotFileParser()
    try:
        req = urllib.request.Request(robots_url, headers={"User-Agent": user_agent})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            rp.parse(resp.read().decode("utf-8", errors="replace").splitlines())
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            # Convenção: acesso ao robots.txt negado => tratar como "não permitido".
            return False, None
        return True, None  # 404 etc.: sem restrições declaradas
    except (urllib.error.URLError, TimeoutError, OSError):
        print(f"[aviso] não foi possível ler {robots_url}; prosseguindo com cautela.")
        return True, None
    return rp.can_fetch(user_agent, url), rp.crawl_delay(user_agent)


async def pausa(minimo: float, maximo: float) -> None:
    await asyncio.sleep(random.uniform(minimo, maximo))


async def rolar_pagina(page, max_rolagens: int, dmin: float, dmax: float) -> int:
    """Rola a página aos poucos, como uma pessoa, até o fim ou até o limite."""
    altura_anterior = await page.evaluate("document.body.scrollHeight")
    sem_mudanca = 0
    feitas = 0
    for feitas in range(1, max_rolagens + 1):
        viewport = page.viewport_size or {"height": 800}
        passo = int(viewport["height"] * random.uniform(0.6, 0.95))
        await page.mouse.wheel(0, passo)
        await pausa(dmin, dmax)

        # Aguarda requisições dinâmicas acalmarem (sem travar se nunca acalmarem).
        try:
            await page.wait_for_load_state("networkidle", timeout=5_000)
        except Exception:
            pass

        no_fim = await page.evaluate(
            "window.innerHeight + window.scrollY >= document.body.scrollHeight - 2"
        )
        altura = await page.evaluate("document.body.scrollHeight")
        if no_fim:
            sem_mudanca = sem_mudanca + 1 if altura == altura_anterior else 0
            if sem_mudanca >= 2:  # chegou ao fim e nada novo carregou
                break
        altura_anterior = altura
    return feitas


async def abrir_navegador(p, args):
    """Abre o Chromium. Se não houver um instalado pelo Playwright (caso do
    executável), usa o Edge ou o Chrome que já estão no computador."""
    base = {"headless": not args.visivel}
    if args.browser_path:
        return await p.chromium.launch(executable_path=args.browser_path, **base)
    tentativas = [{}, {"channel": "msedge"}, {"channel": "chrome"}]
    ultimo_erro = None
    for extra in tentativas:
        try:
            return await p.chromium.launch(**base, **extra)
        except Exception as e:  # navegador ausente: tenta o próximo
            ultimo_erro = e
    raise RuntimeError(
        "nenhum navegador encontrado. Instale o Google Chrome ou o Microsoft Edge, "
        "ou indique um com --browser-path."
    ) from ultimo_erro


async def auditar(args) -> int:
    contato = f"; {args.contato}" if args.contato else ""
    user_agent = args.user_agent or USER_AGENT_PADRAO.format(contato=contato)

    if not args.ignorar_robots:
        permitido, crawl_delay = verificar_robots(args.url, user_agent, args.timeout)
        if not permitido:
            print("[erro] o robots.txt do site não permite acessar esta URL. Abortando.")
            return 2
        if crawl_delay:
            # Usa o Crawl-delay como intervalo mínimo entre ações.
            args.min_delay = max(args.min_delay, float(crawl_delay))
            args.max_delay = max(args.max_delay, args.min_delay + 1)
            print(f"[info] Crawl-delay = {crawl_delay}s respeitado.")

    encontrados: dict[str, set[str]] = {}  # url -> origens

    def registrar(url: str, origem: str) -> None:
        url = url.split("#", 1)[0]
        if classificar(url):
            encontrados.setdefault(url, set()).add(origem)

    async with async_playwright() as p:
        browser = await abrir_navegador(p, args)
        context = await browser.new_context(
            user_agent=user_agent,
            viewport={"width": 1366, "height": 850},
            locale="pt-BR",
        )
        page = await context.new_page()
        page.set_default_timeout(args.timeout * 1000)

        # Bloqueia downloads pesados, mas registra as URLs de mídia requisitadas
        # pelos players (útil para vídeos cujo src é montado via JavaScript).
        async def interceptar(route: Route, request: Request) -> None:
            if request.resource_type == "media" or RE_MIDIA.search(request.url):
                registrar(request.url, "rede")
                await route.abort()
            elif request.resource_type in TIPOS_BLOQUEADOS:
                await route.abort()
            else:
                await route.continue_()

        await page.route("**/*", interceptar)

        # Abre a página (com uma única nova tentativa em 429/503).
        resposta = None
        for tentativa in range(2):
            resposta = await page.goto(args.url, wait_until="domcontentloaded")
            if resposta is None or resposta.status not in (429, 503):
                break
            retry_after = resposta.headers.get("retry-after", "")
            espera = min(float(retry_after), 120.0) if retry_after.isdigit() else 30.0
            print(f"[aviso] HTTP {resposta.status}; aguardando {espera:.0f}s antes de tentar de novo.")
            await asyncio.sleep(espera)

        if resposta is not None and resposta.status >= 400:
            print(f"[erro] o servidor respondeu HTTP {resposta.status}. Abortando.")
            await browser.close()
            return 3

        await pausa(args.min_delay, args.max_delay)  # "leitura" inicial
        rolagens = await rolar_pagina(page, args.max_rolagens, args.min_delay, args.max_delay)

        # Coleta no documento principal e em iframes da mesma página.
        for frame in page.frames:
            try:
                for url, origem in await frame.evaluate(JS_COLETA):
                    registrar(url, origem)
            except Exception:
                pass  # iframes de outra origem podem recusar a avaliação
        for frame in page.frames[1:]:
            registrar(frame.url, "iframe")

        await browser.close()

    arquivos = sorted(u for u in encontrados if classificar(u) == "arquivo")
    embeds = sorted(u for u in encontrados if classificar(u) == "embed")

    with open(args.saida, "w", encoding="utf-8") as f:
        for url in arquivos + embeds:
            f.write(url + "\n")

    print(f"[ok] {rolagens} rolagens; {len(arquivos)} arquivos de mídia e "
          f"{len(embeds)} vídeos incorporados salvos em {args.saida}")
    if args.verbose:
        for url in arquivos + embeds:
            print(f"  {classificar(url):8} {','.join(sorted(encontrados[url])):20} {url}")
    return 0


def main() -> None:
    ap = argparse.ArgumentParser(description="Lista URLs de mídia e vídeos incorporados de uma página.")
    ap.add_argument("url", help="URL da página do acervo")
    ap.add_argument("-o", "--saida", default="links_midia.txt", help="arquivo de saída (padrão: links_midia.txt)")
    ap.add_argument("--contato", default="", help="e-mail ou URL de contato incluído no User-Agent")
    ap.add_argument("--user-agent", default="", help="User-Agent completo (substitui o padrão)")
    ap.add_argument("--max-rolagens", type=int, default=30, help="limite de rolagens (padrão: 30)")
    ap.add_argument("--min-delay", type=float, default=1.5, help="pausa mínima entre ações, em s (padrão: 1.5)")
    ap.add_argument("--max-delay", type=float, default=4.0, help="pausa máxima entre ações, em s (padrão: 4.0)")
    ap.add_argument("--timeout", type=float, default=30, help="tempo limite de carregamento, em s (padrão: 30)")
    ap.add_argument("--browser-path", default="", help="caminho de um Chromium já instalado (opcional)")
    ap.add_argument("--ignorar-robots", action="store_true",
                    help="não consultar o robots.txt (use só em sites seus ou com autorização)")
    ap.add_argument("--visivel", action="store_true", help="abre o navegador com janela")
    ap.add_argument("-v", "--verbose", action="store_true", help="mostra cada URL com sua origem")
    args = ap.parse_args()

    if urlparse(args.url).scheme not in ("http", "https"):
        ap.error("a URL deve começar com http:// ou https://")
    if args.min_delay > args.max_delay:
        ap.error("--min-delay não pode ser maior que --max-delay")

    sys.exit(asyncio.run(auditar(args)))


if __name__ == "__main__":
    main()
