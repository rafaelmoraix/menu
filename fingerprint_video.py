#!/usr/bin/env python3
"""
fingerprint_video.py — Gera "impressões digitais" perceptuais de vídeos para
verificar se dois vídeos são visualmente iguais, mesmo em resoluções
diferentes.

Como funciona:
  1. Lê as URLs (ou caminhos locais) de um arquivo .txt, uma por linha.
  2. Abre cada vídeo com o OpenCV e pula direto para alguns pontos do vídeo
     (por padrão 10%, 50% e 90% da duração). O vídeo não é baixado inteiro:
     com servidores que aceitam requisições parciais (Range), o OpenCV/FFmpeg
     lê apenas os trechos necessários. Se o servidor não aceitar Range, o
     arquivo é baixado uma vez para um temporário (com limite de tamanho).
  3. Remove as faixas pretas (letterbox) e calcula o pHash de cada frame com o
     ImageHash. Como o pHash reduz a imagem a 32x32 em tons de cinza antes da
     DCT, o resultado praticamente não depende da resolução.
  4. Junta os hashes na ordem em uma assinatura ("hash1:hash2:hash3") e salva
     no CSV com a URL original.

Dependências:
    pip install opencv-python-headless imagehash

Uso:
    python fingerprint_video.py gerar links.txt -o assinaturas.csv
    python fingerprint_video.py comparar <assinatura_a> <assinatura_b>

Observação: só funciona com links diretos para arquivos de vídeo (.mp4,
.webm, .m3u8...). Páginas de player incorporado (YouTube, Vimeo etc.) não
são arquivos de vídeo e são ignoradas, marcadas como erro no CSV.
"""

from __future__ import annotations

import argparse
import csv
import logging
import os
import sys
import tempfile
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable, Sequence
from urllib.parse import urlparse

# Silencia os avisos internos do FFmpeg (precisa vir antes de importar o cv2).
os.environ.setdefault("OPENCV_FFMPEG_LOGLEVEL", "-8")
os.environ.setdefault("OPENCV_LOG_LEVEL", "ERROR")

import cv2
import imagehash
import numpy as np
from PIL import Image

log = logging.getLogger("fingerprint")

POSICOES_PADRAO = (0.10, 0.50, 0.90)  # evita o 0% e o 100%, que costumam ser telas pretas
SEPARADOR = ":"
USER_AGENT = "VideoFingerprint/1.0 (verificacao de similaridade)"
CAMPOS_CSV = ["url", "assinatura", "frames", "duracao_s", "largura", "altura", "status", "erro"]


# --------------------------------------------------------------------------- #
# Estruturas de dados
# --------------------------------------------------------------------------- #
@dataclass
class ResultadoVideo:
    url: str
    hashes: list[imagehash.ImageHash] = field(default_factory=list)
    duracao_s: float = 0.0
    largura: int = 0
    altura: int = 0
    erro: str = ""

    @property
    def assinatura(self) -> str:
        return SEPARADOR.join(str(h) for h in self.hashes)

    def linha_csv(self) -> dict:
        return {
            "url": self.url,
            "assinatura": self.assinatura,
            "frames": len(self.hashes),
            "duracao_s": f"{self.duracao_s:.2f}",
            "largura": self.largura,
            "altura": self.altura,
            "status": "ok" if not self.erro else "erro",
            "erro": self.erro,
        }


# --------------------------------------------------------------------------- #
# 1. Entrada
# --------------------------------------------------------------------------- #
def ler_urls(caminho: str | Path) -> list[str]:
    """Lê URLs de um .txt (uma por linha), ignorando linhas vazias, comentários
    (#) e repetições, preservando a ordem."""
    vistas: dict[str, None] = {}
    with open(caminho, encoding="utf-8") as f:
        for linha in f:
            url = linha.strip()
            if url and not url.startswith("#"):
                vistas.setdefault(url, None)
    return list(vistas)


# --------------------------------------------------------------------------- #
# 2. Extração de frames
# --------------------------------------------------------------------------- #
def abrir_video(url: str, timeout_ms: int) -> cv2.VideoCapture:
    """Abre o vídeo com tempo limite de conexão e de leitura."""
    params = [
        cv2.CAP_PROP_OPEN_TIMEOUT_MSEC, timeout_ms,
        cv2.CAP_PROP_READ_TIMEOUT_MSEC, timeout_ms,
    ]
    cap = cv2.VideoCapture(url, cv2.CAP_FFMPEG, params)
    if not cap.isOpened():
        cap.release()
        raise IOError("não foi possível abrir o vídeo (link não é um arquivo de vídeo ou está inacessível)")
    return cap


def ler_frame_em(cap: cv2.VideoCapture, indice: int, total: int,
                 limiar_escuro: float = 12.0, tentativas: int = 5) -> np.ndarray | None:
    """Lê o frame no índice dado. Se ele for quase todo preto (transição,
    fade), avança um pouco e tenta de novo, para não gerar hashes inúteis."""
    passo = max(1, total // 100)  # avança ~1% do vídeo por tentativa
    frame_escuro = None
    for i in range(tentativas):
        alvo = min(indice + i * passo, total - 1)
        cap.set(cv2.CAP_PROP_POS_FRAMES, alvo)
        ok, frame = cap.read()
        if not ok or frame is None:
            continue
        if frame.mean() >= limiar_escuro:
            return frame
        frame_escuro = frame
    return frame_escuro  # se tudo for escuro, usa o que tiver


def _indices_alvo(total: int, posicoes: Sequence[float]) -> list[int]:
    return [min(int(total * pos), total - 1) for pos in posicoes]


def extrair_frames(cap: cv2.VideoCapture, total: int,
                             posicoes: Sequence[float]) -> list[np.ndarray]:
    """Pula direto para cada posição. Em URLs, isso exige que o servidor
    aceite requisições parciais (Range), o que é o caso da maioria."""
    frames = []
    for pos, indice in zip(posicoes, _indices_alvo(total, posicoes)):
        frame = ler_frame_em(cap, indice, total)
        if frame is None:
            raise ValueError(f"falha ao ler o frame na posição {pos:.0%}")
        frames.append(frame)
    return frames


def baixar_temporario(url: str, limite_mb: float, timeout_s: float) -> str:
    """Plano B para servidores sem suporte a Range: baixa o vídeo para um
    arquivo temporário (em blocos, com limite de tamanho) e devolve o caminho.
    Quem chama deve apagar o arquivo."""
    limite = int(limite_mb * 1024 * 1024)
    sufixo = Path(urlparse(url).path).suffix or ".mp4"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    fd, caminho = tempfile.mkstemp(suffix=sufixo, prefix="fp_")
    try:
        with urllib.request.urlopen(req, timeout=timeout_s) as resp, os.fdopen(fd, "wb") as f:
            tamanho = int(resp.headers.get("Content-Length") or 0)
            if tamanho > limite:
                raise ValueError(f"arquivo de {tamanho / 2**20:.0f} MB excede o limite de {limite_mb:.0f} MB")
            lido = 0
            while bloco := resp.read(1024 * 1024):
                lido += len(bloco)
                if lido > limite:
                    raise ValueError(f"download excedeu o limite de {limite_mb:.0f} MB")
                f.write(bloco)
    except BaseException:
        os.unlink(caminho)
        raise
    return caminho


# --------------------------------------------------------------------------- #
# 3. Hash perceptual
# --------------------------------------------------------------------------- #
def remover_bordas(frame: np.ndarray, limiar: int = 16) -> np.ndarray:
    """Corta faixas pretas (letterbox/pillarbox), para que a mesma cena com e
    sem barras gere o mesmo hash."""
    cinza = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    linhas = np.where(cinza.max(axis=1) > limiar)[0]
    colunas = np.where(cinza.max(axis=0) > limiar)[0]
    if linhas.size == 0 or colunas.size == 0:
        return frame  # frame todo escuro: mantém como está
    recorte = frame[linhas[0]:linhas[-1] + 1, colunas[0]:colunas[-1] + 1]
    # Ignora cortes exagerados (ex.: cena escura com pouco conteúdo claro).
    if recorte.shape[0] < frame.shape[0] * 0.5 or recorte.shape[1] < frame.shape[1] * 0.5:
        return frame
    return recorte


def phash_frame(frame: np.ndarray, hash_size: int = 8) -> imagehash.ImageHash:
    """Calcula o pHash de um frame BGR do OpenCV."""
    rgb = cv2.cvtColor(remover_bordas(frame), cv2.COLOR_BGR2RGB)
    return imagehash.phash(Image.fromarray(rgb), hash_size=hash_size)


# --------------------------------------------------------------------------- #
# Orquestração por vídeo
# --------------------------------------------------------------------------- #
def _processar(cap: cv2.VideoCapture, resultado: ResultadoVideo,
               posicoes: Sequence[float], hash_size: int) -> None:
    fps = cap.get(cv2.CAP_PROP_FPS) or 0
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    if total <= 0:
        raise ValueError("não foi possível determinar o número de frames (transmissão ao vivo?)")
    resultado.duracao_s = total / fps if fps > 0 else 0.0
    frames = extrair_frames(cap, total, posicoes)
    resultado.altura, resultado.largura = frames[0].shape[:2]
    resultado.hashes = [phash_frame(f, hash_size) for f in frames]


def gerar_fingerprint(url: str, posicoes: Sequence[float] = POSICOES_PADRAO,
                      hash_size: int = 8, timeout_s: float = 30,
                      limite_download_mb: float = 500) -> ResultadoVideo:
    """Gera a impressão digital de um vídeo. Nunca lança exceção: erros ficam
    registrados no resultado, para que um link ruim não interrompa o lote.

    Tenta primeiro ler direto da URL (só os trechos necessários). Se o
    servidor não permitir saltos, baixa o arquivo uma vez, respeitando
    limite_download_mb (0 desativa esse plano B)."""
    resultado = ResultadoVideo(url=url)
    timeout_ms = int(timeout_s * 1000)
    temporario = None
    try:
        cap = abrir_video(url, timeout_ms)
        try:
            _processar(cap, resultado, posicoes, hash_size)
        except ValueError as e:
            remoto = urlparse(url).scheme in ("http", "https")
            if not remoto or limite_download_mb <= 0:
                raise
            log.info("aviso %s — leitura direta falhou (%s); baixando o arquivo", url, e)
            cap.release()
            temporario = baixar_temporario(url, limite_download_mb, timeout_s)
            cap = abrir_video(temporario, timeout_ms)
            _processar(cap, resultado, posicoes, hash_size)
        finally:
            cap.release()
        log.info("ok    %s", url)
    except Exception as e:  # noqa: BLE001 — queremos registrar qualquer falha
        resultado.erro = str(e)
        resultado.hashes = []
        log.warning("erro  %s — %s", url, e)
    finally:
        if temporario:
            os.unlink(temporario)
    return resultado


def gerar_lote(urls: Iterable[str], workers: int = 2, **kwargs) -> list[ResultadoVideo]:
    """Processa vários vídeos. O OpenCV libera o GIL durante a decodificação,
    então threads dão ganho real; mantenha poucas para não sobrecarregar os
    servidores de origem."""
    urls = list(urls)
    if workers <= 1:
        return [gerar_fingerprint(u, **kwargs) for u in urls]
    with ThreadPoolExecutor(max_workers=workers) as ex:
        return list(ex.map(lambda u: gerar_fingerprint(u, **kwargs), urls))


# --------------------------------------------------------------------------- #
# 4. Saída
# --------------------------------------------------------------------------- #
def salvar_csv(resultados: Iterable[ResultadoVideo], caminho: str | Path) -> None:
    with open(caminho, "w", newline="", encoding="utf-8") as f:
        escritor = csv.DictWriter(f, fieldnames=CAMPOS_CSV)
        escritor.writeheader()
        for r in resultados:
            escritor.writerow(r.linha_csv())


# --------------------------------------------------------------------------- #
# Comparação
# --------------------------------------------------------------------------- #
def comparar(assinatura_a: str, assinatura_b: str) -> dict:
    """Compara duas assinaturas frame a frame pela distância de Hamming.

    Retorna as distâncias por frame, a média e a similaridade (0 a 1).
    Com hashes de 64 bits, distância média <= 10 costuma indicar o mesmo
    conteúdo visual (ajuste o limiar com seus próprios dados)."""
    ha = [imagehash.hex_to_hash(h) for h in assinatura_a.split(SEPARADOR)]
    hb = [imagehash.hex_to_hash(h) for h in assinatura_b.split(SEPARADOR)]
    if len(ha) != len(hb) or not ha:
        raise ValueError("as assinaturas precisam ter o mesmo número de frames")
    bits = ha[0].hash.size
    distancias = [int(a - b) for a, b in zip(ha, hb)]
    media = sum(distancias) / len(distancias)
    return {
        "distancias": distancias,
        "distancia_media": media,
        "similaridade": 1 - media / bits,
    }


def sao_iguais(assinatura_a: str, assinatura_b: str, limiar: float = 10) -> bool:
    return comparar(assinatura_a, assinatura_b)["distancia_media"] <= limiar


# --------------------------------------------------------------------------- #
# CLI
# --------------------------------------------------------------------------- #
def _posicoes(texto: str) -> tuple[float, ...]:
    valores = tuple(float(v) for v in texto.split(","))
    if not all(0 <= v <= 1 for v in valores):
        raise argparse.ArgumentTypeError("as posições devem estar entre 0 e 1")
    return valores


def main(argv: Sequence[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Impressões digitais perceptuais de vídeos (pHash).")
    sub = ap.add_subparsers(dest="comando", required=True)

    g = sub.add_parser("gerar", help="gera o CSV de assinaturas a partir de um .txt de URLs")
    g.add_argument("entrada", help="arquivo .txt com uma URL por linha")
    g.add_argument("-o", "--saida", default="assinaturas.csv")
    g.add_argument("--posicoes", type=_posicoes, default=POSICOES_PADRAO,
                   help="posições relativas dos frames, ex.: 0.1,0.5,0.9 (padrão)")
    g.add_argument("--hash-size", type=int, default=8, help="lado do hash; 8 = 64 bits (padrão)")
    g.add_argument("--workers", type=int, default=2, help="vídeos processados em paralelo (padrão: 2)")
    g.add_argument("--timeout", type=float, default=30, help="tempo limite por conexão/leitura, em s")
    g.add_argument("--limite-download", type=float, default=500,
                   help="MB máximos baixados quando o servidor não aceita Range (0 = nunca baixar)")

    c = sub.add_parser("comparar", help="compara duas assinaturas")
    c.add_argument("a")
    c.add_argument("b")
    c.add_argument("--limiar", type=float, default=10, help="distância média máxima para 'iguais'")

    args = ap.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(message)s")

    if args.comando == "gerar":
        urls = ler_urls(args.entrada)
        log.info("%d URLs lidas de %s", len(urls), args.entrada)
        resultados = gerar_lote(urls, workers=args.workers, posicoes=args.posicoes,
                                hash_size=args.hash_size, timeout_s=args.timeout,
                                limite_download_mb=args.limite_download)
        salvar_csv(resultados, args.saida)
        ok = sum(1 for r in resultados if not r.erro)
        log.info("%d de %d vídeos processados; resultado em %s", ok, len(resultados), args.saida)
        return 0 if ok else 1

    r = comparar(args.a, args.b)
    iguais = r["distancia_media"] <= args.limiar
    print(f"distâncias por frame: {r['distancias']}")
    print(f"distância média: {r['distancia_media']:.1f} | similaridade: {r['similaridade']:.1%}")
    print("=> visualmente IGUAIS" if iguais else "=> visualmente DIFERENTES")
    return 0


if __name__ == "__main__":
    sys.exit(main())
