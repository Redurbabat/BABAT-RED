import type { CSSProperties } from "react";
import { Fragment, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate } from "../../../../utils/date";
import { ladeCsvHerunter, parseCsv, liesDateiAlsText } from "../../../../utils/portabel";
import { addNote, gradeColor } from "../services/SchuleService";
import type { Fach } from "../../../../database/schema";

/* ============================================================
 * 📋 Noten-Gesamttabelle (Notion-artige Datenbank-Ansicht):
 * ALLE Noten aller Fächer in EINER Tabelle — sortierbar nach jeder
 * Spalte, filterbar nach Fach/Semester, gruppierbar nach Fach, mit
 * gewichtetem Schnitt der aktuellen Auswahl und CSV-Export.
 * Rein abgeleitet aus db.faecher — kein neuer Speicher, kein Schema.
 * ============================================================ */

type SortFeld = "fach" | "titel" | "typ" | "wert" | "gewichtung" | "datum";
type SortRichtung = "asc" | "desc";

interface FlacheNote {
  id: string;
  fachId: string;
  fachName: string;
  fachColor: string;
  semesterId: string;
  titel: string;
  typ: string;
  wert: number;
  gewichtung: number;
  datum: string;
  dispensiert?: boolean;
}

/* ============================================================
 * ⬆ Noten-CSV-Import (Gegenstück zum CSV-Export oben):
 * Format Fach,Titel,Art,Note,Gewicht,Datum (wie der Export). Zeilen
 * werden dem Fach per Namen zugeordnet — unbekannte Fächer werden
 * bewusst ÜBERSPRUNGEN (kein Fach wird automatisch angelegt).
 * Duplikat = gleicher Titel+Datum+Note im selben Fach → übersprungen.
 * ============================================================ */
type ImportStatus = "neu" | "duplikat" | "unbekannt";

interface ImportZeile {
  fachName: string;
  fachId: string | null;
  titel: string;
  typ: string;
  wert: number;
  gewichtung: number;
  datum: string;
  status: ImportStatus;
}

/** Duplikat-Schlüssel: gleiches Fach + Titel + Datum + Note (tolerant). */
const dupSchluessel = (fachId: string, titel: string, datum: string, wert: number) =>
  `${fachId}|${titel.trim().toLowerCase()}|${datum}|${wert}`;

/** Parst die CSV und klassifiziert jede Zeile (neu/duplikat/unbekannt).
 * Bereits vorhandene Noten UND schon akzeptierte Zeilen zählen als
 * Duplikat (auch datei-interne Wiederholungen werden übersprungen). */
function baueImportVorschau(text: string, faecher: Fach[]): ImportZeile[] {
  const rows = parseCsv(text);
  const gesehen = new Set<string>();
  for (const f of faecher) {
    for (const n of f.noten || []) {
      gesehen.add(dupSchluessel(f.id, n.titel || "", n.datum || "", n.wert));
    }
  }
  const zeilen: ImportZeile[] = [];
  for (const r of rows) {
    if (r.length < 4) continue;
    const wert = parseFloat(String(r[3] ?? "").replace(",", "."));
    if (!isFinite(wert)) continue; // überspringt Kopfzeile + ungültige Zeilen
    const fachName = String(r[0] ?? "").trim();
    const titel = String(r[1] ?? "").trim();
    const typ = String(r[2] ?? "").trim();
    const gewichtung = parseFloat(String(r[4] ?? "").replace(",", ".")) || 1;
    const datum = String(r[5] ?? "").trim();
    const fach = faecher.find((f) => f.name.trim().toLowerCase() === fachName.toLowerCase());
    let status: ImportStatus;
    if (!fach) {
      status = "unbekannt";
    } else {
      const key = dupSchluessel(fach.id, titel, datum, wert);
      if (gesehen.has(key)) {
        status = "duplikat";
      } else {
        gesehen.add(key);
        status = "neu";
      }
    }
    zeilen.push({ fachName, fachId: fach?.id ?? null, titel, typ, wert, gewichtung, datum, status });
  }
  return zeilen;
}

export function NotenTabelle() {
  const [db, update] = useDB();
  const faecher = db.faecher || [];
  const semester = db.semester || [];

  const [fachFilter, setFachFilter] = useState("");
  const [semFilter, setSemFilter] = useState("");
  const [typFilter, setTypFilter] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("datum");
  const [sortRichtung, setSortRichtung] = useState<SortRichtung>("desc");
  const [gruppiert, setGruppiert] = useState(false);
  // CSV-Import (self-contained im selben Panel)
  const [importOffen, setImportOffen] = useState(false);
  const [vorschau, setVorschau] = useState<ImportZeile[]>([]);
  const [importErgebnis, setImportErgebnis] = useState("");
  // Der Store kopiert nur die oberste DB-Ebene flach — db.faecher behält seine
  // Referenz, deshalb würde das [faecher]-Memo nach einem In-place-Import nicht
  // neu rechnen. Dieser Zähler erzwingt die Neuberechnung nach dem Import.
  const [importRefresh, setImportRefresh] = useState(0);

  const alle: FlacheNote[] = useMemo(
    () =>
      faecher.flatMap((f) =>
        (f.noten || []).map((n) => ({
          id: n.id,
          fachId: f.id,
          fachName: f.name,
          fachColor: f.color,
          semesterId: f.semesterId,
          titel: n.titel || "Note",
          typ: n.typ || "",
          wert: n.wert,
          gewichtung: n.gewichtung,
          datum: n.datum || "",
          dispensiert: n.dispensiert,
        })),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [faecher, importRefresh],
  );

  const gefiltert = useMemo(() => {
    let r = alle;
    if (fachFilter) r = r.filter((n) => n.fachId === fachFilter);
    if (semFilter) r = r.filter((n) => n.semesterId === semFilter);
    if (typFilter) r = r.filter((n) => (n.typ || "—") === typFilter);
    const richtung = sortRichtung === "asc" ? 1 : -1;
    return [...r].sort((a, b) => {
      let v = 0;
      if (sortFeld === "fach") v = a.fachName.localeCompare(b.fachName);
      else if (sortFeld === "titel") v = a.titel.localeCompare(b.titel);
      else if (sortFeld === "typ") v = a.typ.localeCompare(b.typ);
      else if (sortFeld === "wert") v = a.wert - b.wert;
      else if (sortFeld === "gewichtung") v = a.gewichtung - b.gewichtung;
      else v = a.datum.localeCompare(b.datum);
      return v * richtung;
    });
  }, [alle, fachFilter, semFilter, typFilter, sortFeld, sortRichtung]);

  // Vorhandene Typ-Werte für den Filter (Notion-Select-Optionen dynamisch).
  const typOptionen = useMemo(() => [...new Set(alle.map((n) => n.typ || "—"))].sort(), [alle]);

  // Gewichteter Schnitt der aktuellen Auswahl (dispensierte zählen nicht).
  const schnitt = useMemo(() => {
    const aktiv = gefiltert.filter((n) => !n.dispensiert);
    const w = aktiv.reduce((s, n) => s + n.gewichtung, 0);
    if (!w) return null;
    return aktiv.reduce((s, n) => s + n.wert * n.gewichtung, 0) / w;
  }, [gefiltert]);

  const sortieren = (feld: SortFeld) => {
    if (feld === sortFeld) setSortRichtung((r) => (r === "asc" ? "desc" : "asc"));
    else { setSortFeld(feld); setSortRichtung(feld === "wert" ? "desc" : "asc"); }
  };
  const pfeil = (feld: SortFeld) => (feld === sortFeld ? (sortRichtung === "asc" ? " ▲" : " ▼") : "");

  const exportCsv = () => {
    ladeCsvHerunter(
      "red-noten.csv",
      ["Fach", "Titel", "Art", "Note", "Gewicht", "Datum", "Semester"],
      gefiltert.map((n) => [
        n.fachName, n.titel, n.typ, n.wert, n.gewichtung, n.datum,
        semester.find((s) => s.id === n.semesterId)?.name || "",
      ]),
    );
  };

  // Gruppierung nach Fach (Notion „Group by")
  const gruppen = useMemo(() => {
    if (!gruppiert) return null;
    const map = new Map<string, FlacheNote[]>();
    for (const n of gefiltert) {
      const arr = map.get(n.fachId) || [];
      arr.push(n);
      map.set(n.fachId, arr);
    }
    return [...map.entries()].map(([fachId, noten]) => {
      const aktiv = noten.filter((n) => !n.dispensiert);
      const w = aktiv.reduce((s, n) => s + n.gewichtung, 0);
      const sn = w ? aktiv.reduce((s, n) => s + n.wert * n.gewichtung, 0) / w : null;
      return { fachId, fachName: noten[0].fachName, fachColor: noten[0].fachColor, noten, schnitt: sn };
    });
  }, [gefiltert, gruppiert]);

  const zelleStil: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const kopfStil: CSSProperties = { ...zelleStil, cursor: "pointer", fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", userSelect: "none" };
  const ariaSort = (feld: SortFeld): "ascending" | "descending" | "none" =>
    feld === sortFeld ? (sortRichtung === "asc" ? "ascending" : "descending") : "none";
  // Barrierefreier, tastaturbedienbarer Sort-Kopf (aria-sort + Enter/Space).
  const sortKopf = (feld: SortFeld, label: string, rechts = false) => (
    <th scope="col" aria-sort={ariaSort(feld)} tabIndex={0}
      style={rechts ? { ...kopfStil, textAlign: "right" } : kopfStil}
      onClick={() => sortieren(feld)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortieren(feld); } }}
      title={`Nach ${label} sortieren`}>
      {label}{pfeil(feld)}
    </th>
  );

  const noteZelle = (n: FlacheNote) => (
    <span style={{ fontWeight: 700, color: gradeColor(n.wert), opacity: n.dispensiert ? 0.4 : 1 }}>
      {n.wert.toFixed(n.wert % 1 === 0 ? 0 : 2)}{n.dispensiert ? " (disp.)" : ""}
    </span>
  );
  const typBadge = (t: string) => t
    ? <span style={{ fontSize: 11, padding: "2px 7px", borderRadius: 999, border: "1px solid var(--border-c)", background: "rgba(224,64,77,0.12)", color: "var(--muted-c)", whiteSpace: "nowrap" }}>{t}</span>
    : <span style={{ opacity: 0.35 }}>—</span>;

  // --- CSV-Import: Datei lesen, Vorschau, Bestätigen ---
  const impKopf: CSSProperties = { ...zelleStil, fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)" };
  const zumImportieren = vorschau.filter((z) => z.status === "neu");
  const dupAnzahl = vorschau.filter((z) => z.status === "duplikat").length;
  const unbekanntAnzahl = vorschau.filter((z) => z.status === "unbekannt").length;

  const importStatusBadge = (s: ImportStatus) => {
    const map: Record<ImportStatus, [string, string]> = {
      neu: ["#3fb950", "neu"],
      duplikat: ["#8fa5ae", "Duplikat"],
      unbekannt: ["#b5675f", "kein Fach"],
    };
    const [farbe, label] = map[s];
    return <span style={{ fontSize: 11, padding: "2px 7px", borderRadius: 999, border: `1px solid ${farbe}`, color: farbe, whiteSpace: "nowrap" }}>{label}</span>;
  };

  const dateiWaehlen = async (file: File | undefined) => {
    if (!file) return;
    setImportErgebnis("");
    try {
      const zeilen = baueImportVorschau(await liesDateiAlsText(file), faecher);
      if (!zeilen.length) {
        setVorschau([]);
        setImportErgebnis("Keine gültigen Zeilen gefunden (erwartet: Fach,Titel,Art,Note,Gewicht,Datum).");
        return;
      }
      setVorschau(zeilen);
    } catch (e) {
      setVorschau([]);
      setImportErgebnis(`Import fehlgeschlagen: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const importieren = () => {
    const neu = zumImportieren.filter((z) => z.fachId);
    if (!neu.length) return;
    update((d) => {
      for (const z of neu) addNote(z.fachId as string, z.wert, z.gewichtung, z.titel, z.datum, z.typ)(d);
    });
    setImportErgebnis(
      `✅ ${neu.length} Note${neu.length === 1 ? "" : "n"} importiert` +
      (dupAnzahl ? `, ${dupAnzahl} Duplikat${dupAnzahl === 1 ? "" : "e"} übersprungen` : "") +
      (unbekanntAnzahl ? `, ${unbekanntAnzahl} unbekannte Fächer übersprungen` : "") + ".",
    );
    setVorschau([]);
    setImportRefresh((n) => n + 1);
  };

  const importBlock = faecher.length === 0 ? null : (
    <div className="panel" style={{ padding: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>⬆ Noten-CSV-Import</div>
        <button className="ghost" aria-expanded={importOffen} onClick={() => { setImportOffen((o) => !o); setVorschau([]); setImportErgebnis(""); }}>
          {importOffen ? "Schließen" : "Öffnen"}
        </button>
      </div>
      {importOffen && (
        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 12.5, color: "var(--muted-c)" }}>
            CSV im Format <code>Fach,Titel,Art,Note,Gewicht,Datum</code> (wie der Export oben). Zeilen werden dem Fach per
            Namen zugeordnet — <strong>unbekannte Fächer werden übersprungen</strong> (kein Fach wird automatisch angelegt).
            Bereits vorhandene Noten (gleicher Titel, gleiches Datum, gleiche Note im Fach) gelten als Duplikat und werden übersprungen.
          </div>
          <input
            type="file"
            accept=".csv,.txt"
            aria-label="Noten-CSV wählen"
            onChange={(e) => { void dateiWaehlen(e.target.files?.[0]); e.target.value = ""; }}
            style={{ maxWidth: 280 }}
          />
          {importErgebnis && <div role="status" style={{ fontSize: 13, color: "var(--muted-c)" }}>{importErgebnis}</div>}
          {vorschau.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div role="status" style={{ fontSize: 12.5, color: "var(--muted-c)", display: "flex", gap: 12, flexWrap: "wrap" }}>
                <span><strong style={{ color: "#3fb950" }}>{zumImportieren.length}</strong> neu</span>
                {dupAnzahl > 0 && <span>{dupAnzahl} Duplikat{dupAnzahl === 1 ? "" : "e"} übersprungen</span>}
                {unbekanntAnzahl > 0 && <span style={{ color: "var(--red-ink-schlecht)" }}>{unbekanntAnzahl} unbekannte{unbekanntAnzahl === 1 ? "s Fach" : " Fächer"} übersprungen</span>}
              </div>
              <div style={{ maxHeight: 240, overflowY: "auto", border: "1px solid var(--border-c)", borderRadius: 8 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 460 }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
                      <th scope="col" style={impKopf}>Fach</th>
                      <th scope="col" style={impKopf}>Titel</th>
                      <th scope="col" style={impKopf}>Art</th>
                      <th scope="col" style={{ ...impKopf, textAlign: "right" }}>Note</th>
                      <th scope="col" style={{ ...impKopf, textAlign: "right" }}>Gew.</th>
                      <th scope="col" style={impKopf}>Datum</th>
                      <th scope="col" style={impKopf}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vorschau.slice(0, 200).map((z, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid var(--border-c)", opacity: z.status === "neu" ? 1 : 0.5 }}>
                        <td style={zelleStil}>{z.fachName || "—"}</td>
                        <td style={zelleStil}>{z.titel || "—"}</td>
                        <td style={zelleStil}>{typBadge(z.typ)}</td>
                        <td style={{ ...zelleStil, textAlign: "right", fontWeight: 700, color: gradeColor(z.wert) }}>{z.wert.toFixed(z.wert % 1 === 0 ? 0 : 2)}</td>
                        <td style={{ ...zelleStil, textAlign: "right", opacity: 0.7 }}>×{z.gewichtung}</td>
                        <td style={{ ...zelleStil, opacity: 0.7 }}>{z.datum ? fmtDate(z.datum) : "—"}</td>
                        <td style={zelleStil}>{importStatusBadge(z.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                onClick={importieren}
                disabled={zumImportieren.length === 0}
                style={{ alignSelf: "flex-start", background: zumImportieren.length ? "#3fb950" : undefined, borderColor: "transparent", color: zumImportieren.length ? "#08210f" : undefined }}
              >
                ＋ {zumImportieren.length} Note{zumImportieren.length === 1 ? "" : "n"} importieren
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!alle.length) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {importBlock}
        <div className="panel" style={{ textAlign: "center", color: "var(--muted-c)", padding: "28px 0" }}>
          Noch keine Noten erfasst. Lege in „🏆 Noten" ein Fach an und trage Noten ein — sie erscheinen dann hier als Tabelle.
          {faecher.length > 0 && " Oder importiere Noten oben per CSV."}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Filter-/Ansichts-Leiste (Notion-Datenbank-Kopf) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={fachFilter} onChange={(e) => setFachFilter(e.target.value)} aria-label="Nach Fach filtern" style={{ width: "auto" }}>
          <option value="">Alle Fächer</option>
          {faecher.map((f) => <option key={f.id} value={f.id}>{f.icon ? f.icon + " " : ""}{f.name}</option>)}
        </select>
        {semester.length > 1 && (
          <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)} aria-label="Nach Semester filtern" style={{ width: "auto" }}>
            <option value="">Alle Semester</option>
            {semester.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
        {typOptionen.length > 1 && (
          <select value={typFilter} onChange={(e) => setTypFilter(e.target.value)} aria-label="Nach Art filtern" style={{ width: "auto" }}>
            <option value="">Alle Arten</option>
            {typOptionen.map((t) => <option key={t} value={t}>{t === "—" ? "(ohne Art)" : t}</option>)}
          </select>
        )}
        <button className={gruppiert ? "" : "ghost"} aria-pressed={gruppiert} onClick={() => setGruppiert((g) => !g)} title="Nach Fach gruppieren">
          {gruppiert ? "▦ Gruppiert" : "▤ Gruppieren"}
        </button>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} Note{gefiltert.length === 1 ? "" : "n"}
          {schnitt !== null && <> · Ø <strong style={{ color: gradeColor(schnitt) }}>{schnitt.toFixed(2)}</strong></>}
        </span>
        <button className="ghost" onClick={exportCsv} title="Als CSV exportieren">⬇ CSV</button>
      </div>

      {/* ⬆ CSV-Import (Gegenstück zum Export) */}
      {importBlock}

      {/* Tabelle */}
      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 520 }}>
          {!gruppiert && (
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
                {sortKopf("fach", "Fach")}
                {sortKopf("titel", "Titel")}
                {sortKopf("typ", "Art")}
                {sortKopf("wert", "Note", true)}
                {sortKopf("gewichtung", "Gew.", true)}
                {sortKopf("datum", "Datum")}
              </tr>
            </thead>
          )}
          <tbody>
            {gruppiert && gruppen
              ? gruppen.map((g) => (
                <Fragment key={g.fachId}>
                  <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                    <td colSpan={6} style={{ ...zelleStil, fontWeight: 700 }}>
                      <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: g.fachColor, marginRight: 8 }} />
                      {g.fachName} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {g.noten.length} Noten{g.schnitt !== null && <> · Ø <span style={{ color: gradeColor(g.schnitt), fontWeight: 700 }}>{g.schnitt.toFixed(2)}</span></>}</span>
                    </td>
                  </tr>
                  {g.noten.map((n) => (
                    <tr key={n.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                      <td style={{ ...zelleStil, paddingLeft: 26, color: "var(--muted-c)" }}>—</td>
                      <td style={zelleStil}>{n.titel}</td>
                      <td style={zelleStil}>{typBadge(n.typ)}</td>
                      <td style={{ ...zelleStil, textAlign: "right" }}>{noteZelle(n)}</td>
                      <td style={{ ...zelleStil, textAlign: "right", opacity: 0.7 }}>×{n.gewichtung}</td>
                      <td style={{ ...zelleStil, opacity: 0.7 }}>{n.datum ? fmtDate(n.datum) : "—"}</td>
                    </tr>
                  ))}
                </Fragment>
              ))
              : gefiltert.map((n) => (
                <tr key={n.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                  <td style={zelleStil}>
                    <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: n.fachColor, marginRight: 8 }} />
                    {n.fachName}
                  </td>
                  <td style={zelleStil}>{n.titel}</td>
                  <td style={zelleStil}>{typBadge(n.typ)}</td>
                  <td style={{ ...zelleStil, textAlign: "right" }}>{noteZelle(n)}</td>
                  <td style={{ ...zelleStil, textAlign: "right", opacity: 0.7 }}>×{n.gewichtung}</td>
                  <td style={{ ...zelleStil, opacity: 0.7 }}>{n.datum ? fmtDate(n.datum) : "—"}</td>
                </tr>
              ))}
          </tbody>
          {/* 🧮 Notion-„Calculate"-Fußzeile: Anzahl · gewichteter Ø · Min · Max der aktuellen Auswahl. */}
          {(() => {
            const aktiv = gefiltert.filter((n) => !n.dispensiert);
            if (!aktiv.length) return null;
            const werte = aktiv.map((n) => n.wert);
            const min = Math.min(...werte), max = Math.max(...werte);
            return (
              <tfoot>
                <tr style={{ borderTop: "2px solid var(--border-c)", background: "rgba(255,255,255,0.03)" }}>
                  <td style={{ ...zelleStil, fontWeight: 700 }} colSpan={3}>Σ {aktiv.length} Noten</td>
                  <td style={{ ...zelleStil, textAlign: "right", fontWeight: 700 }} title="Gewichteter Durchschnitt">
                    {schnitt !== null && <span style={{ color: gradeColor(schnitt) }}>Ø {schnitt.toFixed(2)}</span>}
                  </td>
                  <td style={{ ...zelleStil, textAlign: "right", fontSize: 11.5, opacity: 0.8 }} colSpan={2} title="Tiefste / höchste Note">
                    ▼ <span style={{ color: gradeColor(min) }}>{min.toFixed(1)}</span> · ▲ <span style={{ color: gradeColor(max) }}>{max.toFixed(1)}</span>
                  </td>
                </tr>
              </tfoot>
            );
          })()}
        </table>
      </div>
    </div>
  );
}
