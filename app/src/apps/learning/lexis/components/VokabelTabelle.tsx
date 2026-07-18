import type { CSSProperties, KeyboardEvent } from "react";
import { Fragment, useMemo, useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { iso } from "../../../../utils/date";
import { ladeCsvHerunter } from "../../../../utils/portabel";
import { leseLexis } from "../services/LexisService";

/* ============================================================
 * 📋 Vokabel-Tabelle (Notion-artige Datenbank-Ansicht für RED LEXIS):
 * ALLE persönlichen Wörter der AKTIVEN Sprache in EINER Tabelle —
 * sortierbar nach jeder Spalte, filterbar nach Thema/Niveau/Wortart,
 * Volltextsuche über Wort/Übersetzung, gruppierbar nach Thema ODER Niveau
 * (Notion „Group by"), CSV-Export der Auswahl. Zeilen-Klick öffnet die
 * vorhandene Wortseite.
 * Rein abgeleitet aus der persönlichen Lexis-Schicht (leseLexis) — NICHT
 * das Millionen-Einträge-Basis-Lexikon. Kein neuer Speicher, kein
 * Schema-Feld; die SR-Engine (sm2) bleibt NUR gelesen (Status/Reife wird
 * aus den srs*-Feldern ABGELEITET). Muster: KartenTabelle/NotenTabelle.
 * ============================================================ */

const GOLD = "#c9a76a";
const STAHL = "#8fa5ae";
const BRASS = "#8d6c3c";
const GRUEN = "#3fb950";

type Reife = "neu" | "faellig" | "lernend" | "gefestigt";
const REIFE_META: Record<Reife, { label: string; farbe: string }> = {
  neu: { label: "Neu", farbe: STAHL },
  faellig: { label: "Fällig", farbe: GOLD },
  lernend: { label: "Lernend", farbe: BRASS },
  gefestigt: { label: "Gefestigt", farbe: GRUEN },
};

type SortFeld = "wort" | "uebers" | "thema" | "niveau" | "art" | "reife";
type SortRichtung = "asc" | "desc";
type Gruppierung = "keine" | "thema" | "niveau";

interface Zeile {
  wort: LexisWort;
  status: Reife;
  reifeWert: number; // Sortierschlüssel: -1 = neu/ungeplant, sonst srsIntervall (Tage)
}

const OHNE_THEMA = "— Ohne Thema";
const SPALTEN = 6;
const NIVEAU_RANG: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };
const kappen = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);

/** Status aus den vorhandenen srs-Feldern ABLEITEN (nichts geschrieben):
 * nie geübt → neu, fällig hat Vorrang, sonst gefestigt (≥2 Wdh.) / lernend. */
function reifeStatus(w: LexisWort, heute: string): Reife {
  if (w.srsWdh === undefined) return "neu";
  if (!w.srsFaellig || w.srsFaellig <= heute) return "faellig";
  if ((w.srsWdh ?? 0) >= 2) return "gefestigt";
  return "lernend";
}

export function VokabelTabelle({ sprache, onWortOeffnen }: {
  sprache: string;
  /** Zeilen-Klick öffnet die vorhandene Wortseite (LexisView setzt gewaehlt). */
  onWortOeffnen?: (w: LexisWort) => void;
}) {
  const [db] = useDB();
  const heute = iso(new Date());

  const [themaFilter, setThemaFilter] = useState("");
  const [niveauFilter, setNiveauFilter] = useState("");
  const [artFilter, setArtFilter] = useState("");
  const [suche, setSuche] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("wort");
  const [sortRichtung, setSortRichtung] = useState<SortRichtung>("asc");
  const [gruppierung, setGruppierung] = useState<Gruppierung>("keine");

  // Abhängig von `db` (NICHT der woerter-Referenz): leseLexis liefert nur eine
  // flache Kopie, die verschachtelten Arrays behalten ihre Referenz und werden
  // vom Store in place mutiert (RED-500-Lehre: [woerter] → [db]).
  const alleZeilen: Zeile[] = useMemo(() => {
    const woerter = leseLexis(db).sprachen[sprache]?.woerter ?? [];
    return woerter.map((w) => ({
      wort: w,
      status: reifeStatus(w, heute),
      reifeWert: w.srsWdh === undefined ? -1 : (w.srsIntervall ?? 0),
    }));
  }, [db, sprache, heute]);

  const themen = useMemo(
    () => [...new Set(alleZeilen.map((z) => z.wort.thema || OHNE_THEMA))].sort((a, b) => a.localeCompare(b, "de")),
    [alleZeilen],
  );
  const arten = useMemo(
    () => [...new Set(alleZeilen.map((z) => z.wort.art))].sort(),
    [alleZeilen],
  );
  const niveaus = useMemo(
    () => [...new Set(alleZeilen.map((z) => z.wort.niveau))].sort((a, b) => (NIVEAU_RANG[a] ?? 9) - (NIVEAU_RANG[b] ?? 9)),
    [alleZeilen],
  );

  const gefiltert = useMemo(() => {
    const q = suche.trim().toLowerCase();
    let r = alleZeilen;
    if (themaFilter) r = r.filter((z) => (z.wort.thema || OHNE_THEMA) === themaFilter);
    if (niveauFilter) r = r.filter((z) => z.wort.niveau === niveauFilter);
    if (artFilter) r = r.filter((z) => z.wort.art === artFilter);
    if (q) r = r.filter((z) => z.wort.wort.toLowerCase().includes(q) || z.wort.uebers.toLowerCase().includes(q));
    const richtung = sortRichtung === "asc" ? 1 : -1;
    return [...r].sort((a, b) => {
      let v = 0;
      switch (sortFeld) {
        case "wort": v = a.wort.wort.localeCompare(b.wort.wort, "de"); break;
        case "uebers": v = a.wort.uebers.localeCompare(b.wort.uebers, "de"); break;
        case "thema": v = (a.wort.thema || OHNE_THEMA).localeCompare(b.wort.thema || OHNE_THEMA, "de"); break;
        case "niveau": v = (NIVEAU_RANG[a.wort.niveau] ?? 9) - (NIVEAU_RANG[b.wort.niveau] ?? 9); break;
        case "art": v = a.wort.art.localeCompare(b.wort.art); break;
        default: v = a.reifeWert - b.reifeWert;
      }
      return v * richtung;
    });
  }, [alleZeilen, themaFilter, niveauFilter, artFilter, suche, sortFeld, sortRichtung]);

  const faelligAnzahl = useMemo(() => gefiltert.filter((z) => z.status === "faellig").length, [gefiltert]);

  // Notion „Group by": nach Thema ODER Niveau (mit Zähler je Gruppe).
  const gruppen = useMemo(() => {
    if (gruppierung === "keine") return null;
    const map = new Map<string, { label: string; farbe: string; sort: number; zeilen: Zeile[] }>();
    for (const z of gefiltert) {
      const key = gruppierung === "thema" ? (z.wort.thema || OHNE_THEMA) : z.wort.niveau;
      const g = map.get(key) ?? {
        label: key,
        farbe: gruppierung === "thema" ? GOLD : STAHL,
        sort: gruppierung === "thema" ? 0 : (NIVEAU_RANG[key] ?? 9),
        zeilen: [],
      };
      g.zeilen.push(z);
      map.set(key, g);
    }
    return [...map.entries()]
      .map(([key, g]) => ({ key, ...g }))
      .sort((a, b) => (gruppierung === "niveau" ? a.sort - b.sort : a.label.localeCompare(b.label, "de")));
  }, [gefiltert, gruppierung]);

  const sortieren = (feld: SortFeld) => {
    if (feld === sortFeld) setSortRichtung((r) => (r === "asc" ? "desc" : "asc"));
    else { setSortFeld(feld); setSortRichtung(feld === "reife" ? "desc" : "asc"); }
  };
  const pfeil = (feld: SortFeld) => (feld === sortFeld ? (sortRichtung === "asc" ? " ▲" : " ▼") : "");
  // A11y: sortierbare Spaltenköpfe als columnheader mit aria-sort + Tastatur.
  const ariaSort = (feld: SortFeld): "ascending" | "descending" | "none" =>
    feld === sortFeld ? (sortRichtung === "asc" ? "ascending" : "descending") : "none";
  const kopfTaste = (feld: SortFeld) => (e: KeyboardEvent<HTMLTableCellElement>) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortieren(feld); }
  };

  const exportCsv = () => {
    ladeCsvHerunter(
      "red-vokabeln.csv",
      ["Wort", "Übersetzung", "Thema", "Niveau", "Wortart", "Status", "Reife (Tage)", "Quelle"],
      gefiltert.map((z) => [
        z.wort.wort, z.wort.uebers, z.wort.thema || "", z.wort.niveau, z.wort.art,
        REIFE_META[z.status].label,
        z.reifeWert < 0 ? "" : Math.round(z.reifeWert),
        z.wort.quelle === "eigen" ? "eigen" : "starter",
      ]),
    );
  };

  const zelleStil: CSSProperties = { padding: "7px 10px", fontSize: 13, verticalAlign: "top" };
  const kopfStil: CSSProperties = { ...zelleStil, cursor: "pointer", fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", userSelect: "none", textAlign: "left" };

  const reifeZelle = (z: Zeile) => {
    const m = REIFE_META[z.status];
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: m.farbe, flex: "none" }} />
        <span style={{ color: m.farbe, fontWeight: 600 }}>{m.label}</span>
        {z.reifeWert > 0 && <span style={{ opacity: 0.6 }}>· {Math.round(z.reifeWert)} T</span>}
      </span>
    );
  };

  const niveauBadge = (n: string) => (
    <span style={{ fontSize: 11, padding: "2px 7px", borderRadius: 999, border: "1px solid var(--border-c)", background: "rgba(201,167,106,0.12)", color: "var(--muted-c)", whiteSpace: "nowrap" }}>{n}</span>
  );

  const datenZeile = (z: Zeile, gruppe = "") => {
    const w = z.wort;
    const klickbar = !!onWortOeffnen;
    return (
      <tr key={`${gruppe}:${w.id}`}
        onClick={klickbar ? () => onWortOeffnen(w) : undefined}
        title={klickbar ? "Wortseite öffnen" : undefined}
        style={{ borderBottom: "1px solid var(--border-c)", cursor: klickbar ? "pointer" : "default" }}>
        <td style={{ ...zelleStil, fontWeight: 600, maxWidth: 220 }}>
          {w.emoji ? w.emoji + " " : ""}{kappen(w.wort, 60)}{w.favorit ? " ⭐" : ""}
        </td>
        <td style={{ ...zelleStil, opacity: 0.8, maxWidth: 240 }}>{kappen(w.uebers, 72)}</td>
        <td style={zelleStil}>{w.thema ? kappen(w.thema, 28) : <span style={{ opacity: 0.4 }}>—</span>}</td>
        <td style={zelleStil}>{niveauBadge(w.niveau)}</td>
        <td style={{ ...zelleStil, opacity: 0.8 }}>{w.art}</td>
        <td style={zelleStil}>{reifeZelle(z)}</td>
      </tr>
    );
  };

  if (alleZeilen.length === 0) {
    return (
      <div className="wow-card" style={{ padding: "28px 16px", textAlign: "center", color: "var(--muted-c)" }}>
        Noch keine Wörter in dieser Sprache. Lege im 📖 Wörterbuch Wörter an oder
        importiere ein Starter-Lexikon — sie erscheinen dann hier als durchsuchbare Tabelle.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Datenbank-Kopf: Filter, Suche, Gruppierung, CSV (Notion-artig) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={themaFilter} onChange={(e) => setThemaFilter(e.target.value)} aria-label="Nach Thema filtern" style={{ width: "auto" }}>
          <option value="">Alle Themen</option>
          {themen.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {niveaus.length > 1 && (
          <select value={niveauFilter} onChange={(e) => setNiveauFilter(e.target.value)} aria-label="Nach Niveau filtern" style={{ width: "auto" }}>
            <option value="">Alle Niveaus</option>
            {niveaus.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        )}
        {arten.length > 1 && (
          <select value={artFilter} onChange={(e) => setArtFilter(e.target.value)} aria-label="Nach Wortart filtern" style={{ width: "auto" }}>
            <option value="">Alle Wortarten</option>
            {arten.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        )}
        <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="🔎 Wort/Übersetzung durchsuchen" aria-label="Vokabeln durchsuchen" style={{ width: "auto", flex: "1 1 160px", minWidth: 140 }} />
        <div style={{ display: "flex", gap: 4 }} role="group" aria-label="Gruppierung">
          <button className={gruppierung === "keine" ? "" : "ghost"} aria-pressed={gruppierung === "keine"} onClick={() => setGruppierung("keine")} title="Keine Gruppierung">▤ Liste</button>
          <button className={gruppierung === "thema" ? "" : "ghost"} aria-pressed={gruppierung === "thema"} onClick={() => setGruppierung("thema")} title="Nach Thema gruppieren">Nach Thema</button>
          <button className={gruppierung === "niveau" ? "" : "ghost"} aria-pressed={gruppierung === "niveau"} onClick={() => setGruppierung("niveau")} title="Nach Niveau gruppieren">Nach Niveau</button>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} Wort{gefiltert.length === 1 ? "" : "e"}
          {faelligAnzahl > 0 && <> · <strong style={{ color: GOLD }}>{faelligAnzahl} fällig</strong></>}
        </span>
        <button className="ghost" onClick={exportCsv} title="Aktuelle Auswahl als CSV exportieren">⬇ CSV</button>
      </div>

      {/* Tabelle */}
      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={kopfStil} aria-sort={ariaSort("wort")} tabIndex={0}
                onClick={() => sortieren("wort")} onKeyDown={kopfTaste("wort")}
                aria-label="Nach Wort sortieren">Wort{pfeil("wort")}</th>
              <th scope="col" style={kopfStil} aria-sort={ariaSort("uebers")} tabIndex={0}
                onClick={() => sortieren("uebers")} onKeyDown={kopfTaste("uebers")}
                aria-label="Nach Übersetzung sortieren">Übersetzung{pfeil("uebers")}</th>
              <th scope="col" style={kopfStil} aria-sort={ariaSort("thema")} tabIndex={0}
                onClick={() => sortieren("thema")} onKeyDown={kopfTaste("thema")}
                aria-label="Nach Thema sortieren">Thema{pfeil("thema")}</th>
              <th scope="col" style={kopfStil} aria-sort={ariaSort("niveau")} tabIndex={0}
                onClick={() => sortieren("niveau")} onKeyDown={kopfTaste("niveau")}
                aria-label="Nach Niveau sortieren">Niveau{pfeil("niveau")}</th>
              <th scope="col" style={kopfStil} aria-sort={ariaSort("art")} tabIndex={0}
                onClick={() => sortieren("art")} onKeyDown={kopfTaste("art")}
                aria-label="Nach Wortart sortieren">Wortart{pfeil("art")}</th>
              <th scope="col" style={kopfStil} aria-sort={ariaSort("reife")} tabIndex={0}
                onClick={() => sortieren("reife")} onKeyDown={kopfTaste("reife")}
                aria-label="Nach Status sortieren">Status{pfeil("reife")}</th>
            </tr>
          </thead>
          <tbody>
            {gruppen
              ? gruppen.map((g) => {
                const faellig = g.zeilen.filter((z) => z.status === "faellig").length;
                return (
                  <Fragment key={g.key}>
                    <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                      <td colSpan={SPALTEN} style={{ ...zelleStil, fontWeight: 700 }}>
                        <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: g.farbe, marginRight: 8 }} />
                        {g.label} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {g.zeilen.length} Wort{g.zeilen.length === 1 ? "" : "e"}{faellig > 0 && <> · {faellig} fällig</>}</span>
                      </td>
                    </tr>
                    {g.zeilen.map((z) => datenZeile(z, g.key))}
                  </Fragment>
                );
              })
              : gefiltert.map((z) => datenZeile(z))}
            {gefiltert.length === 0 && (
              <tr>
                <td colSpan={SPALTEN} style={{ ...zelleStil, textAlign: "center", color: "var(--muted-c)", padding: "20px 0" }} role="status">
                  Kein Wort für diese Auswahl.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
