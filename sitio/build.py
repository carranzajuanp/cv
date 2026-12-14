"""
Genera el sitio a partir del contenido:

  - contenido/cv.qmd   -> bio, formación y trayectoria (bloques .lang-es / .lang-en)
  - contenido/*.bib    -> artículos, congresos y divulgación

y lo copia a docs/, que es lo que sirve GitHub Pages (https://carranzajuanp.github.io/cv/).

Uso (desde la raíz del repo):   python sitio/build.py
Solo usa la librería estándar. No escribe fuera de sitio/data/ y docs/.
"""
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "sitio"
OUT = ROOT / "docs"

CONTENT_DIR = ROOT / "contenido"
CV_FILE = CONTENT_DIR / "cv.qmd"

BIBS = [
    ("articulos.bib", "article"),
    ("congresos.bib", "proceedings"),
    ("divulgacion.bib", "outreach"),
]


# ------------------------------------------------------------------ cv.qmd
def lang_blocks(text):
    """Devuelve lista de (lang, contenido) de los bloques ::: {.lang-xx} ... :::"""
    out = []
    for m in re.finditer(r"^::: \{\.lang-(es|en)\}\s*\n(.*?)^:::\s*$", text, re.S | re.M):
        out.append((m.group(1), m.group(2).strip()))
    return out


def md_inline(s):
    s = s.strip()
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    return s


def classify(title):
    t = title.lower()
    if "consult" in t:
        return "consulting"
    if "profes" in t or "académic" in t or "academic" in t:
        return "academia"
    return "lead"


def parse_cv(block):
    """Formación (lista) y experiencia ('(2020 - 2025) **Título** resto')."""
    edu, exp = [], []
    for line in block.splitlines():
        line = line.strip()
        m = re.match(r"^-\s+\*\*(.+?)\*\*[,]?\s*(.*)$", line)
        if m:
            edu.append({"degree": m.group(1), "org": m.group(2).rstrip(".")})
            continue
        # acepta "(2020 - 2025) **...**" y "[2020 – 2025]{.cv-date} **...**"
        m = (re.match(r"^\((\d{4})\s*[-–]\s*([^)]+)\)\s*\*\*(.+?)\*\*(.*)$", line)
             or re.match(r"^\[(\d{4})\s*[-–]\s*([^\]]+)\]\{\.cv-date\}\s*\*\*(.+?)\*\*(.*)$", line))
        if m:
            to = m.group(2).strip()
            rest = m.group(4).strip()
            # "en la UNC, Argentina: descripción" -> contexto + descripción
            ctx, desc = "", rest
            if ":" in rest:
                ctx, desc = rest.split(":", 1)
            ctx = ctx.strip().lstrip(",").strip()
            exp.append({
                "from": int(m.group(1)),
                "to": int(to) if to.isdigit() else None,
                "title": m.group(3).strip(),
                "context": ctx,
                "desc": desc.strip(),
                "type": classify(m.group(3)),
            })
    return edu, exp


def parse_index(path):
    text = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    blocks = lang_blocks(text)
    bio = {b[0]: [md_inline(p) for p in b[1].split("\n\n") if p.strip()] for b in blocks[:2]}
    data = {"bio": bio, "education": {}, "experience": {}}
    for lang, body in blocks[2:]:
        edu, exp = parse_cv(body)
        data["education"][lang] = edu
        data["experience"][lang] = exp
    return data


# ------------------------------------------------------------------ BibTeX
def parse_bib(text):
    entries, i, n = [], 0, len(text)
    while True:
        at = text.find("@", i)
        if at == -1:
            break
        m = re.match(r"@(\w+)\s*\{\s*([^,\s]+)\s*,", text[at:])
        if not m:
            i = at + 1
            continue
        etype, key = m.group(1).lower(), m.group(2)
        j, fields = at + m.end(), {}
        while j < n:
            while j < n and text[j] in " \t\r\n,":
                j += 1
            if j >= n or text[j] == "@":
                break
            if text[j] == "}":
                j += 1
                break
            fm = re.match(r"([\w-]+)\s*=\s*", text[j:])
            if not fm:
                j += 1
                continue
            name = fm.group(1).lower()
            j += fm.end()
            if text[j] == "{":
                depth, start = 0, j
                while j < n:
                    depth += {"{": 1, "}": -1}.get(text[j], 0)
                    if depth == 0:
                        break
                    j += 1
                value, j = text[start + 1 : j], j + 1
            elif text[j] == '"':
                end = text.find('"', j + 1)
                value, j = text[j + 1 : end], end + 1
            else:
                vm = re.match(r"[^,}\n]+", text[j:])
                value = vm.group(0) if vm else ""
                j += len(value)
            fields[name] = value
        entries.append((etype, key, fields))
        i = j
    return entries


def clean(s):
    return re.sub(r"\s+", " ", re.sub(r"[{}]", "", s or "")).strip()


def authors(s):
    out = []
    for p in re.split(r"(?:\s+and)+\s+", clean(s)):
        out += [q.strip() for q in p.split(",") if q.strip() and q.strip().lower() != "and"]
    return out


def outreach_kind(etype, f):
    org, url = clean(f.get("organization", "")).lower(), clean(f.get("url", "")).lower()
    if "radio" in org or org.startswith("fm ") or "radiocut" in url:
        return "media"
    if "youtube" in url:
        return "video"
    return "talk" if etype == "conference" else "blog"


def parse_pubs():
    items = []
    for rel, cat in BIBS:
        for etype, key, f in parse_bib((CONTENT_DIR / rel).read_text(encoding="utf-8")):
            it = {
                "id": f"{cat}-{key}",
                "cat": cat,
                "title": clean(f.get("title")).rstrip("."),
                "authors": authors(f.get("author", "")),
                "year": int(re.sub(r"\D", "", f.get("year", "0")) or 0),
                "venue": clean(f.get("journal") or f.get("booktitle") or f.get("organization")),
                "volume": clean(f.get("volume")),
                "number": clean(f.get("number")),
                "pages": clean(f.get("pages")).replace("–", "-"),
                "place": clean(f.get("address")),
                "doi": re.sub(r"^https?://(dx\.)?doi\.org/", "", clean(f.get("doi"))),
                "url": clean(f.get("url")),
            }
            if it["number"] == it["volume"]:
                it["number"] = ""
            if cat == "outreach":
                it["kind"] = outreach_kind(etype, f)
            items.append(it)
    items.sort(key=lambda x: (-x["year"], x["title"]))
    return items


# ------------------------------------------------------------------ main
def main():
    content = parse_index(CV_FILE)
    pubs = parse_pubs()
    js = ("// GENERADO por sitio/build.py desde contenido/ — no editar a mano.\n"
          "window.SOURCE = " + json.dumps({"content": content, "pubs": pubs}, ensure_ascii=False, indent=1) + ";\n")
    (SITE / "data").mkdir(exist_ok=True)
    (SITE / "data" / "source.js").write_text(js, encoding="utf-8")

    n = {c: sum(p["cat"] == c for p in pubs) for _, c in BIBS}
    print(f"experiencia ES/EN: {len(content['experience'].get('es', []))}/{len(content['experience'].get('en', []))}"
          f" · formación: {len(content['education'].get('es', []))} · publicaciones: {n}")

    OUT.mkdir(parents=True, exist_ok=True)
    shutil.copytree(SITE, OUT, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("build.py", "__pycache__"))
    bust_cache()
    write_redirects()
    print(f"copiado a {OUT.relative_to(ROOT)}")


def bust_cache():
    """Agrega ?v=<hash del archivo> a CSS/JS/foto en docs/index.html, para que el
    navegador baje la versión nueva cada vez que cambian (y no use una vieja en caché)."""
    import hashlib
    page = OUT / "index.html"
    html = page.read_text(encoding="utf-8")
    for asset in ["styles.css", "app.js", "data/source.js", "assets/foto.jpg"]:
        h = hashlib.sha1((OUT / asset).read_bytes()).hexdigest()[:8]
        html = re.sub(rf'(["(]){re.escape(asset)}(?:\?v=\w+)?([")])', rf"\g<1>{asset}?v={h}\g<2>", html)
    page.write_text(html, encoding="utf-8")


# Direcciones del sitio anterior que siguen funcionando (links compartidos, buscadores).
REDIRECTS = {
    "v2/index.html": "../",
    "publicaciones/index.html": "../#produccion",
    "congresos/index.html": "../#produccion",
    "divulgacion/index.html": "../#produccion",
    "recursos/index.html": "../#produccion",
    "projects/index.html": "../",
    "about.html": "./",
}


def write_redirects():
    for rel, target in REDIRECTS.items():
        f = OUT / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(
            '<!doctype html><html lang="es"><head><meta charset="utf-8">'
            f'<meta http-equiv="refresh" content="0; url={target}">'
            f'<link rel="canonical" href="{target}"><title>Juan Pablo Carranza</title></head>'
            f'<body><a href="{target}">Juan Pablo Carranza</a></body></html>\n',
            encoding="utf-8",
        )


if __name__ == "__main__":
    main()
