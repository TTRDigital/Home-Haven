"""Builds content/legacy/site.data.ts from a crawl of the live Squarespace site.

Usage: python3 scripts/migrate/import-live.py <crawl-dir>
<crawl-dir> holds html/<md5 of url>.html for every page (see docs/phase-0-live-site-audit.md).
Every word is taken from the live HTML as written. Only the heading levels change (one H1 per page) and the
old picture files are mapped to the local copies in public/images/site.
"""
import hashlib, json, re, sys
from bs4 import BeautifulSoup, NavigableString

SRC = sys.argv[1]
BASE = "https://www.homehavenct.com"
PAGES = [("/", "/home", "Home"), ("/about", "/about", "About Us"), ("/new-page", "/new-page", "Roof Replacements"), ("/siding", "/siding", "Siding"),
         ("/new-page-1", "/new-page-1", "Windows"), ("/decks", "/decks", "Decks"), ("/baths-and-showers", "/baths-and-showers", "Baths and Showers"),
         ("/faq-1", "/faq-1", "FAQ"), ("/contact-5", "/contact-5", "Contact")]
# Squarespace file id -> local picture
IMAGES = {"3cc401d2": "roof-aerial", "4b38a2c1": "roof-aerial", "670b0b1d": "crew-drawing", "b7089008": "roof-shingles", "9d898b32": "siding",
          "30e81651": "windows", "504e7bb0": "deck", "88dcaf50": "shower", "cefaae80": "connecticut-map"}
LIB = {p["src"]: p for p in json.load(open("content/legacy/photo-library.json"))}

n = 0
def key():
    global n; n += 1; return f"k{n:03d}"

def spans(el):
    out, defs = [], []
    def walk(node, marks):
        for c in node.children:
            if isinstance(c, NavigableString):
                t = str(c).replace("‍", "")
                if t: out.append({"_type": "span", "_key": key(), "text": t, "marks": list(marks)})
            elif c.name == "br": out.append({"_type": "span", "_key": key(), "text": "\n", "marks": list(marks)})
            elif c.name in ("strong", "b"): walk(c, marks + ["strong"])
            elif c.name in ("em", "i"): walk(c, marks + ["em"])
            elif c.name == "a" and c.get("href"):
                k = key(); href = c["href"].replace(BASE, "") or "/"
                defs.append({"_type": "link", "_key": k, "href": href}); walk(c, marks + [k])
            else: walk(c, marks)
    walk(el, [])
    # tidy the edges and double spaces, keep the words
    for s in out: s["text"] = re.sub(r"[ \t ]+", " ", s["text"])
    while out and not out[0]["text"].strip(): out.pop(0)
    while out and not out[-1]["text"].strip(): out.pop()
    if out: out[0]["text"] = out[0]["text"].lstrip(); out[-1]["text"] = out[-1]["text"].rstrip()
    return out, defs

def block(el, style="normal"):
    ch, defs = spans(el)
    return {"_type": "block", "_key": key(), "style": style, "markDefs": defs, "children": ch} if ch else None

def text_of(b): return "".join(c["text"] for c in b["children"])

def atoms_of(section):
    atoms = []
    for b in section.select(".sqs-block"):
        cls = b.get("class")
        if "html-block" in cls:
            for el in b.select_one(".sqs-html-content").find_all(["h1", "h2", "h3", "h4", "p", "ul", "ol"], recursive=False):
                if el.name[0] == "h":
                    t = re.sub(r"\s+", " ", el.get_text(" ", strip=True)).replace("T ransform", "T ransform")
                    if t: atoms.append({"_type": "hdg", "_key": key(), "level": int(el.name[1]), "text": t})
                elif el.name == "p":
                    blk = block(el)
                    if blk: atoms.append({"_type": "rt", "_key": key(), "body": [blk]})
                else:
                    items = [{"_key": key(), "body": [x]} for x in (block(li) for li in el.find_all("li", recursive=False)) if x]
                    if items: atoms.append({"_type": "list", "_key": key(), "items": items})
        elif "image-block" in cls:
            img = b.find("img"); src = (img.get("data-src") or img.get("src") or "") if img else ""
            m = re.search(r"/([0-9a-f]{8})-[0-9a-f-]+/", src)
            local = IMAGES.get(m.group(1)) if m else None
            if local: atoms.append({"_type": "img", "_key": key(), "image": LIB[f"/images/site/{local}.webp"]})
        elif "button-block" in cls:
            a = b.find("a")
            if a: atoms.append({"_type": "btn", "_key": key(), "label": a.get_text(strip=True), "href": a.get("href", "").replace(BASE, "")})
        elif "accordion-block" in cls:
            items = []
            for it in b.select(".accordion-item"):
                ans = [x for x in (block(p) for p in it.select(".accordion-item__description p")) if x]
                items.append({"_key": key(), "question": it.select_one(".accordion-item__title").get_text(strip=True), "answer": ans})
            atoms.append({"_type": "faq", "_key": key(), "items": items})
        elif "form-block" in cls:
            atoms.append({"_type": "form", "_key": key(), "formKey": "quote"})
    return atoms

def steps(atoms):
    """Numbered process paragraphs ("1. Title" + text) become step boxes; the words stay as written."""
    out = []
    for a in atoms:
        t = text_of(a["body"][0]) if a["_type"] == "rt" else ""
        m = re.match(r"^\d+\.\s*", t)
        ch = a["body"][0]["children"] if a["_type"] == "rt" else []
        bold = "".join(c["text"] for c in ch if "strong" in c["marks"]).strip()
        if m and bold:
            rest = "".join(c["text"] for c in ch if "strong" not in c["marks"]).strip()
            out.append({"_type": "box", "_key": key(), "title": re.sub(r"^\d+\.\s*", "", bold).strip(), "text": re.sub(r"\s+", " ", rest)})
        else: out.append(a)
    return out

def sect(atoms): return {"_type": "section", "_key": key(), "atoms": atoms}

def build(path, file_path, title):
    html = open(f"{SRC}/html/{hashlib.md5((BASE + file_path).encode()).hexdigest()}.html", encoding="utf-8").read()
    s = BeautifulSoup(html, "html.parser")
    meta = lambda n: (s.find("meta", attrs={"name": n}) or {}).get("content")
    raw = [atoms_of(x) for x in s.select("section.page-section")[:-1]]  # the last one is the footer
    flat = [a for sec in raw for a in sec]
    hero = next((a["image"] for a in flat if a["_type"] == "img" and "map" not in a["image"]["src"] and "drawing" not in a["image"]["src"]), None)
    sections = []
    if path == "/contact-5":
        # "Email Us" and "Call Us" with their values become two contact boxes (same words)
        out = []; i = 0
        while i < len(flat):
            a = flat[i]; nxt = flat[i + 1] if i + 1 < len(flat) else None
            if a["_type"] == "rt" and nxt and nxt["_type"] == "hdg" and nxt["text"] in ("Email Us", "Call Us"):
                v = text_of(a["body"][0]).strip()
                out.append({"_type": "box", "_key": key(), "title": nxt["text"], "text": v, "href": ("mailto:" + v) if "@" in v else "tel:+1" + re.sub(r"\D", "", v)})
                i += 2; continue
            out.append(a); i += 1
        flat = out
    if path == "/":
        flat = [a for a in flat if not (a["_type"] == "img" and a["image"] == hero)]
        cur = []
        for a in flat:
            if a["_type"] == "hdg" and cur: sections.append(sect(cur)); cur = []
            cur.append(a)
        sections.append(sect(cur))
        for i, sec in enumerate(sections):
            for a in sec["atoms"]:
                if a["_type"] == "hdg": a["level"] = 1 if i == 0 else 2
    else:
        flat = [a for a in flat if not (a["_type"] == "img" and a["image"] == hero)]
        heads = [a for a in flat if a["_type"] == "hdg"]
        heads[0]["level"] = 1
        subtitle = len(heads) > 1 and flat.index(heads[1]) == flat.index(heads[0]) + 1  # "Durable Siding That Protects…" under the title
        cur = []
        for a in flat:
            if a["_type"] == "hdg" and a is not heads[0] and not (subtitle and a is heads[1]):
                if cur: sections.append(sect(cur))
                cur = []; a["level"] = 2
            elif a["_type"] == "hdg" and a is not heads[0]: a["level"] = 2
            cur.append(a)
        sections.append(sect(cur))
        for sec in sections:
            h = next((a for a in sec["atoms"] if a["_type"] == "hdg"), None)
            if h and re.search(r"process", h["text"], re.I): sec["atoms"] = steps(sec["atoms"])
    canonical = BASE + ("" if path == "/" else path)
    full_title = s.title.get_text(strip=True)
    return {"_id": "page-" + (path.strip("/") or "home"), "kind": "page", "title": title, "path": path,
            "seo": {"title": full_title, "description": meta("description"), "canonical": canonical, "ogTitle": full_title, "ogDescription": meta("description"), "ogType": "website"},
            "heroImage": hero, "sections": sections}

pages = [build(*p) for p in PAGES]
open("content/legacy/site.data.ts", "w").write("/** Generated by scripts/migrate/import-live.py from the live site. Do not edit by hand. */\nexport const legacyPages = " + json.dumps(pages, indent=1, ensure_ascii=False) + ";\n")
for p in pages:
    print(p["path"], "| hero:", (p["heroImage"] or {}).get("src"), "|", [[(a["_type"] + (str(a.get("level", "")))) for a in s["atoms"]] for s in p["sections"]])
