import { useMemo } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fachSchnitt, fachTrend, gradeColor } from "../services/SchuleService";
import type { NoteEintrag } from "../../../../database/schema";

/* ============================================================
 * 📊 Semester-Vergleich (Notion-Rollup über Gruppen):
 * Gruppiert alle Fächer nach semesterId und zeigt je Semester den
 * Gesamtschnitt (Mittel der gewichteten Fach-Schnitte via fachSchnitt),
 * die Anzahl Noten und einen Trend (fachTrend über alle Noten des
 * Semesters). Zwischen aufeinanderfolgenden Semestern ein Delta-Pfeil
 * (Schweizer Noten: höher = besser). Rein abgeleitet — kein Speicher.
 * Rendert nichts, wenn es keine benoteten Semester gibt (additiv).
 * ============================================================ */

interface SemZeile {
  id: string;
  name: string;
  gesamt: number | null;
  anzahlNoten: number;
  faecherMitNoten: number;
  trend: ReturnType<typeof fachTrend>;
}

function aktiveNoten(noten: NoteEintrag[]): NoteEintrag[] {
  return noten.filter((n) => !n.dispensiert);
}

export function SemesterVergleich() {
  const [db] = useDB();
  const semester = db.semester || [];
  const faecher = db.faecher || [];

  const zeilen = useMemo<SemZeile[]>(() => {
    const buckets: { id: string; name: string; faecher: typeof faecher }[] = semester.map((s) => ({
      id: s.id,
      name: `${s.name}${s.klasse ? " " + s.klasse : ""}`,
      faecher: faecher.filter((f) => f.semesterId === s.id),
    }));
    // Fächer ohne (bekanntes) Semester in einen eigenen Eimer.
    const ohne = faecher.filter((f) => !semester.some((s) => s.id === f.semesterId));
    if (ohne.length) buckets.push({ id: "__ohne", name: "Ohne Semester", faecher: ohne });

    return buckets.map((b) => {
      const mitNoten = b.faecher
        .map((f) => ({ f, avg: fachSchnitt(f) }))
        .filter((x) => aktiveNoten(x.f.noten).length > 0);
      const gesamt = mitNoten.length ? mitNoten.reduce((s, x) => s + x.avg, 0) / mitNoten.length : null;
      const alleNoten = b.faecher.flatMap((f) => f.noten);
      return {
        id: b.id,
        name: b.name,
        gesamt,
        anzahlNoten: aktiveNoten(alleNoten).length,
        faecherMitNoten: mitNoten.length,
        trend: fachTrend({ noten: alleNoten }),
      };
    }).filter((z) => z.anzahlNoten > 0);
  }, [semester, faecher]);

  if (zeilen.length === 0) return null;

  return (
    <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 8 }} data-e2e="semester-vergleich">
      <h3 style={{ marginTop: 0, marginBottom: 4 }}>📊 Semester-Vergleich</h3>
      {(() => {
        let vorheriger: number | null = null;
        return zeilen.map((z) => {
          // Delta gegenüber dem vorigen benoteten Semester (Rollup-Vergleich).
          const delta = z.gesamt !== null && vorheriger !== null ? z.gesamt - vorheriger : null;
          if (z.gesamt !== null) vorheriger = z.gesamt;
          const t = z.trend;
          return (
            <div
              key={z.id}
              style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "8px 10px", borderRadius: 10, background: "var(--panel-2)" }}
            >
              <strong style={{ flex: "1 1 120px", minWidth: 0 }}>{z.name}</strong>
              <span style={{ fontSize: 20, fontWeight: 800, color: z.gesamt !== null ? gradeColor(z.gesamt) : "var(--muted-c)" }}>
                {z.gesamt !== null ? z.gesamt.toFixed(2) : "—"}
              </span>
              <span style={{ fontSize: 12, color: "var(--muted-c)" }}>
                {z.anzahlNoten} Note{z.anzahlNoten === 1 ? "" : "n"} · {z.faecherMitNoten} {z.faecherMitNoten === 1 ? "Fach" : "Fächer"}
              </span>
              {t && (
                <span
                  title={`Trend im Semester: ${t.richtung === "auf" ? "besser" : t.richtung === "ab" ? "schlechter" : "stabil"} (${t.delta >= 0 ? "+" : ""}${t.delta.toFixed(2)})`}
                  style={{ fontWeight: 700, color: t.richtung === "auf" ? "#3fb950" : t.richtung === "ab" ? "var(--red-ink-schlecht)" : "var(--muted-c)" }}
                >
                  {t.richtung === "auf" ? "↗" : t.richtung === "ab" ? "↘" : "→"}
                </span>
              )}
              {delta !== null && Math.abs(delta) >= 0.005 && (
                <span
                  style={{ fontSize: 12, fontWeight: 700, color: delta > 0 ? "#3fb950" : "var(--red-ink-schlecht)" }}
                  title="Veränderung gegenüber dem vorigen Semester"
                >
                  {delta > 0 ? "▲ +" : "▼ "}{delta.toFixed(2)} ggü. Vorsemester
                </span>
              )}
            </div>
          );
        });
      })()}
    </div>
  );
}
