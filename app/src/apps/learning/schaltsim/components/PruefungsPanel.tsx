import { useDB } from "../../../../hooks/useDB";
import { auswertungDb, type ReifeStufe } from "../services/SchaltAuswertung";
import type { SchaltungDef } from "../data/typen";

/* ============================================================
 * 📊 Schalt-Sim — Prüfungs-/Fortschritts-Panel (reine Ableitung).
 * Zeigt die kombinierte Vollständigkeitsquote mit Reifegrad, den
 * Fehlersuche-Fortschritt je Gruppe und die nächste empfohlene
 * Schaltung. Kein neuer Speicher — liest nur SchaltAuswertung.
 * ============================================================ */

const AKZENT = "#fbbf24"; // Modul-Konvention (Amber/Gold)
const GRUEN = "#3fb950";
const STAHL = "#8fa5ae";

const STUFE_META: Record<ReifeStufe, { label: string; farbe: string; icon: string }> = {
  anfang: { label: "Anfang", farbe: STAHL, icon: "🌱" },
  fortgeschritten: { label: "Fortgeschritten", farbe: AKZENT, icon: "⚡" },
  meister: { label: "Meister", farbe: GRUEN, icon: "🏆" },
};

const GRUPPEN_TITEL: Record<SchaltungDef["gruppe"], string> = {
  basis: "💡 Basis",
  haus: "🏠 Haus",
  gewerbe: "🏭 Gewerbe",
};

const SCHWIERIG = ["", "●", "●●", "●●●"];

function Balken({ prozent, farbe, label }: { prozent: number; farbe: string; label: string }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={prozent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      style={{ height: 8, borderRadius: 5, background: "rgba(255,255,255,.08)", overflow: "hidden" }}
    >
      <div style={{ width: `${prozent}%`, height: "100%", background: farbe, transition: "width .3s ease" }} />
    </div>
  );
}

export function PruefungsPanel({
  onZurueck,
  onOeffnen,
}: {
  onZurueck: () => void;
  onOeffnen: (id: string) => void;
}) {
  const [db] = useDB();
  const { fehler, voll, empfehlung } = auswertungDb(db);
  const meta = STUFE_META[voll.stufe];

  return (
    <div>
      <button onClick={onZurueck}>← Alle Schaltungen</button>
      <h2 style={{ margin: "10px 0 4px" }}>📊 Fortschritt & Prüfungsreife</h2>
      <div style={{ color: "var(--muted-c)", fontSize: 13, marginBottom: 14 }}>
        Reine Auswertung deines Lernstands — Erkunden zählt zu 60 %, Fehlersuche zu 40 %.
      </div>

      {/* Gesamt-Reifegrad */}
      <div style={{ border: "1px solid var(--border-c)", borderRadius: 12, padding: 14, marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: meta.farbe }}>{voll.gesamtProzent}%</div>
          <div style={{ fontSize: 15, fontWeight: 600 }}>
            {meta.icon} {meta.label}
          </div>
        </div>
        <div style={{ marginTop: 8 }}>
          <Balken prozent={voll.gesamtProzent} farbe={meta.farbe} label={`Gesamtfortschritt ${voll.gesamtProzent} Prozent`} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
          <div>
            <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginBottom: 4 }}>
              🔎 Schaltungen erkundet — {voll.erkundet}/{voll.schaltungenGesamt}
            </div>
            <Balken
              prozent={voll.schaltungenProzent}
              farbe={AKZENT}
              label={`Schaltungen erkundet ${voll.schaltungenProzent} Prozent`}
            />
          </div>
          <div>
            <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginBottom: 4 }}>
              🔧 Fehler gefunden — {voll.fehlerGeloest}/{voll.fehlerGesamt}
            </div>
            <Balken
              prozent={voll.fehlerProzent}
              farbe={GRUEN}
              label={`Fehlersuche gelöst ${voll.fehlerProzent} Prozent`}
            />
          </div>
        </div>
      </div>

      {/* Fehlersuche je Gruppe */}
      <h3 style={{ margin: "0 0 8px" }}>🔧 Fehlersuche je Bereich</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {fehler.map((g) => (
          <div
            key={g.gruppe}
            style={{ flex: "1 1 150px", minWidth: 140, border: "1px solid var(--border-c)", borderRadius: 8, padding: "8px 10px" }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>{GRUPPEN_TITEL[g.gruppe]}</div>
            <div style={{ fontSize: 11.5, color: "var(--muted-c)", margin: "2px 0 6px" }}>
              {g.gesamt === 0 ? "keine Aufgaben" : `${g.geloest}/${g.gesamt} gelöst`}
            </div>
            <Balken prozent={g.prozent} farbe={GRUEN} label={`Fehlersuche ${GRUPPEN_TITEL[g.gruppe]}: ${g.prozent} Prozent`} />
          </div>
        ))}
      </div>

      {/* Nächste Empfehlung */}
      <h3 style={{ margin: "0 0 8px" }}>👉 Als Nächstes empfohlen</h3>
      {empfehlung ? (
        <div style={{ border: `1px solid ${AKZENT}`, borderRadius: 10, padding: 12, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 200px", minWidth: 180 }}>
            <div style={{ fontWeight: 700 }}>
              {empfehlung.schaltung.icon} {empfehlung.schaltung.titel}{" "}
              <span style={{ color: AKZENT, fontSize: 12 }}>{SCHWIERIG[empfehlung.schaltung.schwierigkeit]}</span>
            </div>
            <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginTop: 3 }}>{empfehlung.grund}</div>
          </div>
          <button
            onClick={() => onOeffnen(empfehlung.schaltung.id)}
            aria-label={`Empfohlene Schaltung öffnen: ${empfehlung.schaltung.titel}`}
            style={{ borderColor: AKZENT, color: AKZENT }}
          >
            Öffnen →
          </button>
        </div>
      ) : (
        <div style={{ padding: 16, textAlign: "center", color: "var(--muted-c)", border: "1px dashed var(--border-c)", borderRadius: 10 }}>
          🏆 Alle {voll.schaltungenGesamt} Schaltungen erkundet — starke Arbeit! Vertiefe jetzt die Fehlersuche.
        </div>
      )}
    </div>
  );
}
