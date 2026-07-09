#!/usr/bin/env python3
"""Merge-Schritt (Welle 36): wiktionary-ku.json → react/lexikon/kurmanci.json.

ADDITIV + duplikatsicher:
- Neue Lemmata (mit DE-Übersetzung) werden angehängt (q: ["wikiferheng"]).
- Bestehende Einträge OHNE niveau erben das Niveau aus der Wiktionary-
  Rang-Karte (Lemma-Match, Kleinschreibung) — kuratierte Niveaus bleiben.
- meta.anzahl/quellen + manifest.json werden aktualisiert.

Aufruf: python3 tools/lexikon/merge-wiktionary.py <wiktionary-ku.json>
"""
import json, sys, unicodedata
from collections import Counter

QUELLE = sys.argv[1]
ZIEL = "app/public/lexikon/kurmanci.json"  # Quelle! react/lexikon ist Build-Output
MANIFEST = "app/public/lexikon/manifest.json"

wik = json.load(open(QUELLE, encoding="utf-8"))
basis = json.load(open(ZIEL, encoding="utf-8"))

norm = lambda s: unicodedata.normalize("NFC", s).strip().lower()
karte = {norm(k): v for k, v in wik["niveauKarte"].items()}
vorhanden = {norm(e["w"]) for e in basis["eintraege"]}

geerbt = 0
for e in basis["eintraege"]:
    if not e.get("niveau") and norm(e["w"]) in karte:
        e["niveau"] = karte[norm(e["w"])]
        geerbt += 1

neu = [e for e in wik["eintraege"] if norm(e["w"]) not in vorhanden]
basis["eintraege"].extend(neu)
# End-Dedupe (Groß/Klein + Whitespace): reicheren Eintrag behalten, ue vereinen —
# Wiktionary führt z. B. „Incîl" UND „incîl" als getrennte Seiten.
gesehen = {}
for e in basis["eintraege"]:
    e["w"] = e["w"].strip()
    k = norm(e["w"])
    if k in gesehen:
        alt = gesehen[k]
        besser, schwaecher = (e, alt) if len(json.dumps(e)) > len(json.dumps(alt)) else (alt, e)
        for u in schwaecher.get("ue", []):
            if u not in besser.setdefault("ue", []):
                besser["ue"].append(u)
        gesehen[k] = besser
    else:
        gesehen[k] = e
basis["eintraege"] = list(gesehen.values())
basis["eintraege"].sort(key=lambda e: norm(e["w"]))
basis["meta"]["anzahl"] = len(basis["eintraege"])
basis["meta"]["quellen"] = (
    "FreeDict kur-deu/deu-kur/kur-eng (Ferheng.org, GPL-2.0-or-later) + "
    "ku.wiktionary.org (CC BY-SA 4.0) + RED-Starter-Kuratierung — siehe LICENSE.md"
)
basis["meta"]["niveauRegel"] = wik["meta"]["niveauRegel"]
json.dump(basis, open(ZIEL, "w", encoding="utf-8"), ensure_ascii=False)

mani = json.load(open(MANIFEST, encoding="utf-8"))
mani["kurmanci"] = {**mani.get("kurmanci", {}), "anzahl": basis["meta"]["anzahl"],
                    "wiktionaryNeu": len(neu), "niveauGeerbt": geerbt,
                    "niveauKlassifiziert": sum(1 for e in basis["eintraege"] if e.get("niveau"))}
json.dump(mani, open(MANIFEST, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

nv = Counter(e.get("niveau") for e in basis["eintraege"] if e.get("niveau"))
print(f"Basis vorher {len(vorhanden)} → nachher {basis['meta']['anzahl']} (+{len(neu)} neu aus Wiktionary)")
print(f"Niveau geerbt auf Bestand: {geerbt} · klassifiziert gesamt: {sum(nv.values())}")
print("Verteilung:", dict(sorted(nv.items())))
