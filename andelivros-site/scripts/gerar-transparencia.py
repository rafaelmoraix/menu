"""Gera o índice da Transparência a partir de public/transparencia/.

- Para cada CSV, cria uma cópia .xlsx com o mesmo nome (exportação em planilha).
- Escreve src/lib/transparencia-data.json com arquivos, tamanhos e o conteúdo dos CSVs.
Uso: python3 scripts/gerar-transparencia.py
"""
import csv, io, json, os, sys
from openpyxl import Workbook
from openpyxl.styles import Font

ROOT = os.path.join(os.path.dirname(__file__), "..")
BASE = os.path.join(ROOT, "public", "transparencia")

def read_csv(path):
    raw = open(path, "rb").read().decode("utf-8-sig")
    return [r for r in csv.reader(io.StringIO(raw), delimiter=";")]

files = []
for root, _, names in os.walk(BASE):
    rel = os.path.relpath(root, BASE)
    parts = [] if rel == "." else rel.split(os.sep)
    for n in sorted(names):
        p = os.path.join(root, n)
        ext = n.rsplit(".", 1)[-1].lower()
        if ext == "xlsx":
            continue
        entry = {
            "section": parts[0] if parts else "",
            "partnership": parts[1] if len(parts) > 1 else None,
            "name": n,
            "url": "/transparencia/" + "/".join(parts + [n]),
            "ext": ext,
            "size": os.path.getsize(p),
        }
        if ext == "csv":
            rows = read_csv(p)
            entry["table"] = rows
            wb = Workbook(); ws = wb.active; ws.title = "Dados"
            for r in rows: ws.append(r)
            for c in ws[1]: c.font = Font(bold=True)
            x = p[:-4] + ".xlsx"; wb.save(x)
            entry["xlsx"] = {"url": entry["url"][:-4] + ".xlsx", "size": os.path.getsize(x)}
        files.append(entry)

files.sort(key=lambda f: (f["section"], f["partnership"] or "", f["name"]))
out = os.path.join(ROOT, "src", "lib", "transparencia-data.json")
json.dump({"files": files}, open(out, "w"), ensure_ascii=False, indent=1)
print(len(files), "arquivos ->", out)
