#!/usr/bin/env python3
"""🌐 ku.wiktionary → Basis-Lexikon (Welle 36).

Liest den offiziellen Wikimedia-Dump (pages-articles-multistream.xml.bz2),
extrahiert Kurmancî-Lemmata MIT deutscher Übersetzung (Werger-Block
`{{Z|de}}: {{W-|de|…}}`) und leitet ein CEFR-Niveau A1–C2 aus der
VERLINKUNGSHÄUFIGKEIT im Wiktionary ab (Proxy für Gebrauchsfrequenz —
ehrlich als Schätzung gelabelt, Verteilung siehe RAENGE unten).

Ausgabe: wiktionary-ku.json (Zwischenformat) — der Merge in
react/lexikon/kurmanci.json passiert in merge-wiktionary.py.

Reproduzierbar: python3 tools/lexikon/wiktionary-ku.py <dump.xml.bz2>
Lizenz der Inhalte: CC BY-SA 4.0 (ku.wiktionary.org) — siehe LICENSE.md.
"""
import bz2, json, re, sys, unicodedata
from collections import Counter

DUMP = sys.argv[1] if len(sys.argv) > 1 else "kuwikt.xml.bz2"
ZIEL = sys.argv[2] if len(sys.argv) > 2 else "wiktionary-ku.json"
MAX_WOERTER = 10_000
# Rang → Niveau (kumulativ): 500 A1 · 1500 A2 · 3000 B1 · 5000 B2 · 7500 C1 · Rest C2
RAENGE = [(500, "A1"), (1500, "A2"), (3000, "B1"), (5000, "B2"), (7500, "C1"), (10**9, "C2")]

ART_MAP = {
    "Navdêr": "substantiv", "Lêker": "verb", "Rengdêr": "adjektiv", "Hoker": "adverb",
    "Cînav": "pronomen", "Hejmar": "zahl", "Biwêj": "phrase", "Gotineke pêşiyan": "phrase",
    "Daçek": "partikel", "Gîhanek": "partikel", "Baneşan": "partikel", "Pirtik": "partikel",
}

RE_PAGE = re.compile(r"<page>(.*?)</page>", re.S)
RE_TITLE = re.compile(r"<title>([^<]+)</title>")
RE_NS = re.compile(r"<ns>(\d+)</ns>")
RE_TEXT = re.compile(r"<text[^>]*>(.*?)</text>", re.S)
RE_KU_START = re.compile(r"==\s*\{\{ziman\|ku\}\}\s*==")
RE_NEXT_LANG = re.compile(r"\n==\s*\{\{ziman\|", re.S)
RE_DE_ZEILE = re.compile(r"\{\{Z\|de\}\}:(.*)")
RE_W = re.compile(r"\{\{W-?\|de\|([^|}]+)")
RE_ART = re.compile(r"\n===\s*([^=]+?)\s*===")
RE_LINK = re.compile(r"\[\[([^\]|#:]+)(?:\|[^\]]*)?\]\]")
# Deutsche Übersetzungen dürfen nur deutsches Alphabet enthalten — filtert
# Editier-Fehler im Wiki (z. B. sorbische Wörter unter {{Z|de}}).
RE_DEUTSCH_OK = re.compile(r"^[A-Za-zÄÖÜäöüß0-9 .,'()/\-;!?]+$")

def entesc(s):
    return s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"').replace("&amp;", "&")

def ku_abschnitt(text):
    m = RE_KU_START.search(text)
    if not m:
        return None
    rest = text[m.end():]
    n = RE_NEXT_LANG.search(rest)
    return rest[: n.start()] if n else rest

kandidaten = {}   # lemma -> {"ue": [...], "art": str|None}
ku_lemmata = set()  # ALLE Kurmancî-Lemmata (auch ohne DE-Werger) → Niveau-Karte
linkzahl = Counter()
seiten = 0

with bz2.open(DUMP, "rt", encoding="utf-8", errors="replace") as f:
    puffer = ""
    for chunk in iter(lambda: f.read(1 << 20), ""):
        puffer += chunk
        letzte = 0
        for m in RE_PAGE.finditer(puffer):
            letzte = m.end()
            seite = m.group(1)
            ns = RE_NS.search(seite)
            if not ns or ns.group(1) != "0":
                continue
            t = RE_TITLE.search(seite)
            body = RE_TEXT.search(seite)
            if not t or not body:
                continue
            titel = entesc(t.group(1)).strip()
            seiten += 1
            ku = ku_abschnitt(entesc(body.group(1)))
            if ku is None:
                continue
            # Frequenz-Proxy: [[Links]] NUR in Definitions-/Beispielzeilen (#…)
            # — Ableitungslisten (kol3) und Dialekt-Blöcke würden das Ranking
            # sonst mit Meta-/Grammatik-Vokabular fluten.
            for zeile in ku.split("\n"):
                if not zeile.startswith("#"):
                    continue
                for l in RE_LINK.finditer(zeile):
                    ziel = l.group(1).strip().lower()
                    if 0 < len(ziel) <= 30:
                        linkzahl[ziel] += 1
            # Kandidat: braucht ≥1 deutsche Übersetzung im Werger-Block
            if not (0 < len(titel) <= 30) or titel.startswith("-") or titel.endswith("-"):
                continue
            ku_lemmata.add(titel)
            uebers = []
            for zeile in RE_DE_ZEILE.finditer(ku):
                for w in RE_W.finditer(zeile.group(1)):
                    u = w.group(1).strip()
                    if u and u not in uebers and len(u) <= 60 and RE_DEUTSCH_OK.match(u):
                        uebers.append(u)
            if not uebers:
                continue
            am = RE_ART.search(ku)
            art = ART_MAP.get(am.group(1).strip()) if am else None
            kandidaten[titel] = {"ue": uebers[:5], **({"art": art} if art else {})}
        puffer = puffer[letzte:] if letzte else puffer[-(1 << 22):]

# NFC-Normalisierung + Rang nach Verlinkungshäufigkeit (Ties: alphabetisch → deterministisch)
norm = lambda s: unicodedata.normalize("NFC", s)
geordnet = sorted(kandidaten.items(), key=lambda kv: (-linkzahl.get(kv[0].lower(), 0), kv[0]))[:MAX_WOERTER]

def niveau(rang):
    for grenze, n in RAENGE:
        if rang < grenze:
            return n
    return "C2"

eintraege = [
    {"w": norm(w), "ue": [norm(u) for u in d["ue"]], **({"art": d["art"]} if d.get("art") else {}),
     "niveau": niveau(i), "q": ["wikiferheng"]}
    for i, (w, d) in enumerate(geordnet)
]
# Niveau-Karte über ALLE Kurmancî-Lemmata (Top 20k nach Rang) — damit erben
# auch bestehende Basis-Einträge (FreeDict) ohne eigenen Werger ein Niveau.
alle_geordnet = sorted(ku_lemmata, key=lambda w: (-linkzahl.get(w.lower(), 0), w))[:20_000]
niveau_karte = {norm(w): niveau(i) for i, w in enumerate(alle_geordnet)}

json.dump({"meta": {"quelle": "ku.wiktionary.org (CC BY-SA 4.0)", "seiten": seiten,
                    "kandidaten": len(kandidaten), "uebernommen": len(eintraege),
                    "lemmataGesamt": len(ku_lemmata),
                    "niveauRegel": "Rang nach Wiktionary-Verlinkungshäufigkeit (nur Definitions-/Beispielzeilen): <500 A1 · <1500 A2 · <3000 B1 · <5000 B2 · <7500 C1 · Rest C2 (Schätzung!)"},
           "eintraege": eintraege, "niveauKarte": niveau_karte},
          open(ZIEL, "w", encoding="utf-8"), ensure_ascii=False)
print(f"Seiten {seiten} · KU-Lemmata {len(ku_lemmata)} · mit DE {len(kandidaten)} · Niveau-Karte {len(niveau_karte)}")
print("Beispiele:", [(e['w'], e['ue'][0], e['niveau']) for e in eintraege[:5]])
