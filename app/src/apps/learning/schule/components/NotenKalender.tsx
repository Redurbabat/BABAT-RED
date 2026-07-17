import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { iso, fmtDate } from "../../../../utils/date";
import { gradeColor } from "../services/SchuleService";

/* ============================================================
 * 📅 Noten-Kalender (Notion-Calendar-View der Noten-Datenbank):
 * ALLE Noten aller Fächer in einem Monatsraster (Mo–So). Jede Note
 * ist ein kleiner farbiger Marker (gradeColor) am Tag ihres Datums
 * mit Fach-Kürzel; Klick auf einen Tag zeigt seine Noten im Detail.
 * Monats-Navigation ‹ › + „Heute". Optionaler Fach-Filter.
 * Rein abgeleitet aus db.faecher — kein neuer Speicher, kein Schema.
 * ============================================================ */

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

interface KalNote {
  id: string;
  fachId: string;
  fachName: string;
  fachColor: string;
  titel: string;
  typ: string;
  wert: number;
  gewichtung: number;
  datum: string;
  dispensiert?: boolean;
}

/** Kurz-Kürzel eines Fachs für den Marker (max. 3 Buchstaben, GROSS). */
function kuerzel(name: string): string {
  const wort = name.trim();
  if (!wort) return "?";
  return wort.slice(0, 3).toUpperCase();
}

/** Note kompakt (ganze Zahl ohne Nachkomma, sonst eine Stelle). */
function formatNote(w: number): string {
  return w.toFixed(w % 1 === 0 ? 0 : 1);
}

export function NotenKalender() {
  const [db] = useDB();
  const faecher = db.faecher || [];
  const heute = iso(new Date());
  const jetzt = useMemo(() => new Date(), []);

  const [fachFilter, setFachFilter] = useState("");
  const [jahr, setJahr] = useState(jetzt.getFullYear());
  const [monat, setMonat] = useState(jetzt.getMonth()); // 0–11
  const [gewaehlterTag, setGewaehlterTag] = useState<string | null>(null);

  // Alle datierten Noten flach ziehen (wie in der Tabellen-Ansicht).
  const alle: KalNote[] = useMemo(
    () =>
      faecher.flatMap((f) =>
        (f.noten || [])
          .filter((n) => n.datum)
          .map((n) => ({
            id: n.id,
            fachId: f.id,
            fachName: f.name,
            fachColor: f.color,
            titel: n.titel || "Note",
            typ: n.typ || "",
            wert: n.wert,
            gewichtung: n.gewichtung,
            datum: n.datum,
            dispensiert: n.dispensiert,
          })),
      ),
    [faecher],
  );

  const gefiltert = useMemo(
    () => (fachFilter ? alle.filter((n) => n.fachId === fachFilter) : alle),
    [alle, fachFilter],
  );

  // Noten je Tag (iso-Schlüssel) — datum liegt bereits als "YYYY-MM-DD" vor.
  const notenProTag = useMemo(() => {
    const m = new Map<string, KalNote[]>();
    for (const n of gefiltert) {
      const arr = m.get(n.datum) || [];
      arr.push(n);
      m.set(n.datum, arr);
    }
    return m;
  }, [gefiltert]);

  // Monatsraster (Mo–So) als flache Zellenliste; null = Füllzelle.
  const rasterTage = useMemo(() => {
    const ersterWochentag = (new Date(jahr, monat, 1).getDay() + 6) % 7; // Mo=0
    const tageImMonat = new Date(jahr, monat + 1, 0).getDate();
    const zellen: (number | null)[] = [];
    for (let i = 0; i < ersterWochentag; i++) zellen.push(null);
    for (let t = 1; t <= tageImMonat; t++) zellen.push(t);
    while (zellen.length % 7 !== 0) zellen.push(null);
    return zellen;
  }, [jahr, monat]);

  const monatIso = (tag: number) => iso(new Date(jahr, monat, tag));
  const monatPrefix = `${jahr}-${String(monat + 1).padStart(2, "0")}`;
  const notenImMonat = useMemo(
    () => gefiltert.filter((n) => n.datum.startsWith(monatPrefix)).length,
    [gefiltert, monatPrefix],
  );

  const prevMonat = () => {
    setGewaehlterTag(null);
    if (monat === 0) { setMonat(11); setJahr((j) => j - 1); } else setMonat((m) => m - 1);
  };
  const nextMonat = () => {
    setGewaehlterTag(null);
    if (monat === 11) { setMonat(0); setJahr((j) => j + 1); } else setMonat((m) => m + 1);
  };
  const heuteHin = () => {
    setGewaehlterTag(null);
    setJahr(jetzt.getFullYear());
    setMonat(jetzt.getMonth());
  };

  const zelle: CSSProperties = {
    minHeight: 64,
    borderRadius: 8,
    padding: "3px 4px",
    display: "flex",
    flexDirection: "column",
    gap: 1,
    overflow: "hidden",
  };

  const marker = (n: KalNote) => {
    const c = gradeColor(n.wert);
    return (
      <span
        key={n.id}
        title={`${n.fachName}${n.typ ? " · " + n.typ : ""} · ${n.titel}: ${formatNote(n.wert)}`}
        style={{
          display: "block",
          fontSize: 10,
          lineHeight: 1.35,
          padding: "1px 4px",
          borderRadius: 4,
          background: `${c}22`,
          color: c,
          borderLeft: `3px solid ${c}`,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          fontWeight: 700,
          opacity: n.dispensiert ? 0.5 : 1,
        }}
      >
        {kuerzel(n.fachName)} {formatNote(n.wert)}
      </span>
    );
  };

  if (!alle.length) {
    return (
      <div className="panel" style={{ textAlign: "center", color: "var(--muted-c)", padding: "28px 0" }}>
        Noch keine Noten erfasst. Lege in „🏆 Noten" ein Fach an und trage Noten mit Datum ein — sie erscheinen dann hier im Kalender.
      </div>
    );
  }

  const tagNotenGewaehlt = gewaehlterTag ? notenProTag.get(gewaehlterTag) || [] : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Kopf: Fach-Filter + Monats-Navigation (Notion-Kalender-Leiste) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={fachFilter} onChange={(e) => setFachFilter(e.target.value)} aria-label="Nach Fach filtern" style={{ width: "auto" }}>
          <option value="">Alle Fächer</option>
          {faecher.map((f) => (
            <option key={f.id} value={f.id}>{f.icon ? f.icon + " " : ""}{f.name}</option>
          ))}
        </select>
        <div style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: "auto" }}>
          <button className="ghost" onClick={prevMonat} aria-label="Vorheriger Monat" title="Vorheriger Monat">‹</button>
          <strong style={{ minWidth: 132, textAlign: "center", fontSize: 14 }}>{MONATE[monat]} {jahr}</strong>
          <button className="ghost" onClick={nextMonat} aria-label="Nächster Monat" title="Nächster Monat">›</button>
          <button className="ghost" onClick={heuteHin} title="Zum aktuellen Monat">Heute</button>
        </div>
      </div>

      <div style={{ fontSize: 13, color: "var(--muted-c)" }} role="status">
        {notenImMonat} Note{notenImMonat === 1 ? "" : "n"} in diesem Monat{fachFilter ? " (gefiltert)" : ""}
      </div>

      {/* Wochentags-Kopf */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0,1fr))", gap: 4 }}>
        {WOCHENTAGE.map((wt) => (
          <div key={wt} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)" }}>
            {wt}
          </div>
        ))}
      </div>

      {/* Monatsraster */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0,1fr))", gap: 4 }}>
        {rasterTage.map((tag, i) => {
          if (tag === null) return <div key={`leer-${i}`} aria-hidden="true" style={{ ...zelle, minHeight: 64 }} />;
          const dIso = monatIso(tag);
          const tagNoten = notenProTag.get(dIso) || [];
          const hatNoten = tagNoten.length > 0;
          const istHeute = dIso === heute;
          const istGewaehlt = dIso === gewaehlterTag;
          const waehle = () => setGewaehlterTag(istGewaehlt ? null : dIso);
          return (
            <div
              key={dIso}
              {...(hatNoten
                ? {
                    role: "button",
                    tabIndex: 0,
                    "aria-label": `${tag}. ${MONATE[monat]} ${jahr}, ${tagNoten.length} Note${tagNoten.length === 1 ? "" : "n"}`,
                    "aria-pressed": istGewaehlt,
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); waehle(); }
                    },
                    onClick: waehle,
                  }
                : {})}
              style={{
                ...zelle,
                cursor: hatNoten ? "pointer" : "default",
                border: istHeute ? "2px solid #c9a76a" : "1px solid var(--border-c)",
                background: istGewaehlt ? "rgba(201,167,106,0.16)" : hatNoten ? "var(--panel-2)" : "transparent",
              }}
            >
              <div style={{ fontSize: 11, fontWeight: istHeute ? 800 : 600, color: istHeute ? "#c9a76a" : "var(--muted-c)" }}>{tag}</div>
              {tagNoten.slice(0, 3).map((n) => marker(n))}
              {tagNoten.length > 3 && (
                <span style={{ fontSize: 10, color: "var(--muted-c)" }}>+{tagNoten.length - 3} mehr</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Detail des gewählten Tages */}
      {gewaehlterTag && (
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <strong>📅 {fmtDate(gewaehlterTag)}</strong>
            <button className="ghost" onClick={() => setGewaehlterTag(null)} aria-label="Auswahl schließen" title="Schließen">✕</button>
          </div>
          {tagNotenGewaehlt.length === 0 ? (
            <p style={{ margin: 0, color: "var(--muted-c)" }}>Keine Noten an diesem Tag.</p>
          ) : (
            tagNotenGewaehlt.map((n) => (
              <div key={n.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 8, background: "var(--panel-2)", borderLeft: `4px solid ${n.fachColor}` }}>
                <span style={{ fontWeight: 700 }}>{n.fachName}</span>
                <span style={{ opacity: 0.8, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.titel}{n.typ ? ` · ${n.typ}` : ""}</span>
                <span style={{ opacity: 0.7, fontSize: 12 }}>×{n.gewichtung}</span>
                <strong style={{ color: gradeColor(n.wert), opacity: n.dispensiert ? 0.5 : 1 }}>
                  {formatNote(n.wert)}{n.dispensiert ? " (disp.)" : ""}
                </strong>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
