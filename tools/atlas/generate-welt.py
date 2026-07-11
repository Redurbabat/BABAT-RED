#!/usr/bin/env python3
"""RED Atlas — Welt-Länder-Generator (reproduzierbar).

Quelle: Natural Earth 110m (nvkelso/natural-earth-vector) — PUBLIC DOMAIN.
  - ne_110m_admin_0_countries.geojson  (Polygone + Fakten)
  - ne_110m_populated_places.geojson   (Hauptstädte)
Erzeugt ADDITIV, kein externer Runtime-Call:
  app/src/apps/home/atlas/data/geo/welt-laender.json  (Geometrie-Chunk, lazy)
  app/src/apps/home/atlas/data/weltLaenderData.ts      (Fakten, typisiert)
Aufruf:  python3 tools/atlas/generate-welt.py <ne_countries.json> <ne_places.json>
"""
import json, sys, os

SRC_C = sys.argv[1] if len(sys.argv) > 1 else "ne_countries.json"
SRC_P = sys.argv[2] if len(sys.argv) > 2 else "ne_places.json"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GEO_OUT = os.path.join(ROOT, "app/src/apps/home/atlas/data/geo/welt-laender.json")
TS_OUT  = os.path.join(ROOT, "app/src/apps/home/atlas/data/weltLaenderData.ts")

KONT = {"Africa":"Afrika","Asia":"Asien","Europe":"Europa","North America":"Nordamerika",
        "South America":"Südamerika","Oceania":"Ozeanien","Antarctica":"Antarktis"}
# ISO_A2-Patches für Natural-Earth "-99" (disputed/fehlend)
ISO2_PATCH = {"Norway":"NO","France":"FR","Kosovo":"XK","N. Cyprus":"CY","Somaliland":"SO"}

def r(x): return round(x, 2)
def simplify(g):
    t = g["type"]
    if t == "Polygon":
        g["coordinates"] = [[[r(a),r(b)] for a,b in ring] for ring in g["coordinates"]]
    elif t == "MultiPolygon":
        g["coordinates"] = [[[[r(a),r(b)] for a,b in ring] for ring in poly] for poly in g["coordinates"]]
    return g

def bbox_center(g):
    xs=[]; ys=[]
    def collect(coords, depth):
        if depth==1:
            for a,b in coords: xs.append(a); ys.append(b)
        else:
            for c in coords: collect(c, depth-1)
    if g["type"]=="Polygon": collect(g["coordinates"],2)
    elif g["type"]=="MultiPolygon": collect(g["coordinates"],3)
    if not xs: return None
    return [round((min(xs)+max(xs))/2,3), round((min(ys)+max(ys))/2,3)]

countries = json.load(open(SRC_C, encoding="utf-8"))
places = json.load(open(SRC_P, encoding="utf-8"))

# Hauptstädte nach Land-A3.
# ⚠️ NUR Landes-Hauptstädte: FEATURECLA "Admin-0 capital" (offiziell) vor
# "Admin-0 capital alt" (z. B. Regierungssitz). Der frühere Substring-Match
# ("capital" in FEATURECLA) erwischte auch "Admin-1 capital" (Bundesstaats-
# Hauptstädte) → USA wurde "Denver", Japan "Kyoto". Datenfix W36.
CAP_PRIO = {"admin-0 capital": 0, "admin-0 capital alt": 1}
def _ort(pr):
    return {"name": " ".join(str(pr.get("NAME", "")).split()),  # NE hat z. T. Doppel-Spaces ("Washington,  D.C.")
            "lat": round(pr.get("LATITUDE"), 4), "lon": round(pr.get("LONGITUDE"), 4)}
caps = {}
orte_je_land = {}
for f in places["features"]:
    pr = f["properties"]
    a3 = pr.get("ADM0_A3")
    if not a3: continue
    o = _ort(pr)
    orte_je_land[(a3, o["name"])] = o
    fc = str(pr.get("FEATURECLA", "")).strip().lower()
    if fc not in CAP_PRIO: continue
    alt = caps.get(a3)
    if alt is not None and alt["_prio"] <= CAP_PRIO[fc]: continue
    caps[a3] = {**o, "_prio": CAP_PRIO[fc]}
for c in caps.values(): c.pop("_prio", None)
# Offizielle Hauptstadt erzwingen, wo NE die De-facto-Stadt führt (Lern-Korrektheit):
# Tansania→Dodoma, Benin→Porto-Novo, Sri Lanka→Kotte (Quiz soll die offizielle Antwort lehren).
CAP_OFFIZIELL = {"TZA": "Dodoma", "BEN": "Porto-Novo", "LKA": "Sri Jayawardenepura Kotte"}
for a3, nm in CAP_OFFIZIELL.items():
    hit = orte_je_land.get((a3, nm))
    if hit: caps[a3] = dict(hit)

geo_features = []
facts = []
for f in countries["features"]:
    pr = f["properties"]
    name_en = pr.get("NAME")
    cont = pr.get("CONTINENT")
    if cont == "Seven seas (open ocean)": continue
    iso2 = pr.get("ISO_A2")
    if iso2 in (None, "-99"): iso2 = pr.get("ISO_A2_EH")
    if iso2 in (None, "-99"): iso2 = ISO2_PATCH.get(name_en, "")
    iso3 = pr.get("ISO_A3")
    if iso3 in (None, "-99"): iso3 = pr.get("ADM0_A3")
    name_de = pr.get("NAME_DE") or name_en
    geom = simplify(f["geometry"])
    center = bbox_center(geom)
    cap = caps.get(pr.get("ADM0_A3")) or caps.get(iso3)
    geo_features.append({"type":"Feature","properties":{"id":iso3,"iso2":iso2,"name":name_de},"geometry":geom})
    facts.append({
        "iso2": iso2, "iso3": iso3, "name": name_de, "nameEn": name_en,
        "kontinent": KONT.get(cont, cont), "region": pr.get("REGION_UN"), "subregion": pr.get("SUBREGION"),
        "einwohner": int(pr.get("POP_EST") or 0), "bipMioUsd": int(pr.get("GDP_MD") or 0),
        "einkommen": pr.get("INCOME_GRP"),
        "hauptstadt": (cap or {}).get("name"),
        "hauptstadtLat": (cap or {}).get("lat"), "hauptstadtLon": (cap or {}).get("lon"),
        "lon": (cap or {}).get("lon") if cap else (center[0] if center else 0),
        "lat": (cap or {}).get("lat") if cap else (center[1] if center else 0),
    })

facts.sort(key=lambda x: x["name"])
os.makedirs(os.path.dirname(GEO_OUT), exist_ok=True)
json.dump({"type":"FeatureCollection","features":geo_features}, open(GEO_OUT,"w",encoding="utf-8"), separators=(",",":"), ensure_ascii=False)

# TS-Fakten
ts = ["// AUTO-GENERIERT von tools/atlas/generate-welt.py — NICHT von Hand ändern.",
      "// Quelle: Natural Earth 110m (Public Domain). Attribution: docs/atlas/WELT_DATEN.md",
      "export interface WeltLand {",
      "  iso2: string; iso3: string; name: string; nameEn: string;",
      "  kontinent: string; region: string; subregion: string;",
      "  einwohner: number; bipMioUsd: number; einkommen: string;",
      "  hauptstadt: string | null; hauptstadtLat: number | null; hauptstadtLon: number | null;",
      "  lon: number; lat: number;",
      "}",
      "export const WELT_LAENDER: WeltLand[] = " + json.dumps(facts, ensure_ascii=False) + ";"]
open(TS_OUT,"w",encoding="utf-8").write("\n".join(ts)+"\n")

print(f"OK: {len(geo_features)} Länder → {os.path.getsize(GEO_OUT)//1024} KB Geo, {os.path.getsize(TS_OUT)//1024} KB TS")
print(f"    Hauptstädte gefunden: {sum(1 for x in facts if x['hauptstadt'])}/{len(facts)}")
