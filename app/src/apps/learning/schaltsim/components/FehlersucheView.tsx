import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { BauteilDef, SimErgebnis, Zustaende } from "../services/SchaltSimEngine";
import { bediene, bedienSchritt, erzeugeZustaende, rechne, tick } from "../services/SchaltSimEngine";
import { findeSchaltung, leseSchaltSim, markiereFehlerGeloest } from "../services/SchaltSimService";
import { FEHLERSUCHE_AUFGABEN, type FehlersucheAufgabe } from "../data/fehlersuche";
import { SchaltBild } from "./SchaltBild";

/* ============================================================
 * 🔧 Schalt-Sim — FEHLERSUCHE (Block 4): Schaltung lädt mit einem
 * versteckt defekten Bauteil. Der Azubi bedient, liest das Symptom,
 * schaltet in den Verdacht-Modus und tippt das defekte Bauteil an.
 * Richtig → Bauteil «ersetzen» → Schaltung läuft → +25 XP.
 * ============================================================ */

export function FehlersucheView({ onZurueck, showToast }: { onZurueck: () => void; showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [aufgabeId, setAufgabeId] = useState<string | null>(null);
  const geloest = leseSchaltSim(db).fehlerGeloest;

  const aufgabe = FEHLERSUCHE_AUFGABEN.find((a) => a.id === aufgabeId) || null;

  if (aufgabe) {
    return (
      <FehlersucheAufgabeView
        aufgabe={aufgabe}
        schonGeloest={geloest.includes(aufgabe.id)}
        onZurueck={() => setAufgabeId(null)}
        onGeloest={() => { update(markiereFehlerGeloest(aufgabe.id)); showToast("🔧 Fehler behoben — +25 XP!"); }}
      />
    );
  }

  return (
    <div>
      <button onClick={onZurueck}>← Alle Schaltungen</button>
      <h2 style={{ margin: "10px 0 2px" }}>🔧 Fehlersuche</h2>
      <div style={{ color: "var(--muted-c)", marginBottom: 12, fontSize: 14 }}>
        {geloest.length}/{FEHLERSUCHE_AUFGABEN.length} Störungen behoben — wie auf der Baustelle: Symptom lesen, denken, DANN schrauben.
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}>
        {FEHLERSUCHE_AUFGABEN.map((a, i) => (
          <button key={a.id} onClick={() => setAufgabeId(a.id)} style={{ textAlign: "left", padding: 10 }} data-e2e={`fehler-${a.id}`}>
            <div style={{ fontWeight: 600 }}>{geloest.includes(a.id) ? "✅" : "🔧"} Störung {i + 1}: {a.titel}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginTop: 3 }}>{a.symptom}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function FehlersucheAufgabeView({ aufgabe, schonGeloest, onZurueck, onGeloest }: {
  aufgabe: FehlersucheAufgabe;
  schonGeloest: boolean;
  onZurueck: () => void;
  onGeloest: () => void;
}) {
  const def = findeSchaltung(aufgabe.schaltungId)!;
  const zustRef = useRef<Zustaende>({});
  // EINE Ergebnis-Quelle für Intervall + Bedienung (Muster SchaltungDetail)
  const ergRef = useRef<SimErgebnis | null>(null);
  const [ergebnis, setErgebnis] = useState<SimErgebnis | null>(null);
  const [verdachtModus, setVerdachtModus] = useState(false);
  const [versuche, setVersuche] = useState(0);
  const [behoben, setBehoben] = useState(false);
  const gemeldetRef = useRef(false);

  useEffect(() => {
    const z = erzeugeZustaende(def.bauteile);
    z[aufgabe.defektId] = { ...(z[aufgabe.defektId] || {}), defekt: true };
    zustRef.current = z;
    setBehoben(false);
    setVersuche(0);
    gemeldetRef.current = false;
    ergRef.current = rechne(def.bauteile, def.draehte, zustRef.current);
    setErgebnis(ergRef.current);
    let letzter = performance.now();
    const timer = window.setInterval(() => {
      const jetzt = performance.now();
      const dt = Math.min(0.5, (jetzt - letzter) / 1000);
      letzter = jetzt;
      tick(def.bauteile, zustRef.current, ergRef.current!, dt);
      ergRef.current = rechne(def.bauteile, def.draehte, zustRef.current);
      setErgebnis(ergRef.current);
    }, 80);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aufgabe.id]);

  const onBedien = (b: BauteilDef, art: "klick" | "runter" | "hoch") => {
    const z = zustRef.current[b.id] || (zustRef.current[b.id] = {});
    if (bediene(b, z, art)) {
      ergRef.current = bedienSchritt(def.bauteile, def.draehte, zustRef.current);
      setErgebnis(ergRef.current);
    }
  };

  const onVerdacht = (b: BauteilDef) => {
    if (behoben) return;
    if (b.id === aufgabe.defektId) {
      zustRef.current[b.id] = { ...(zustRef.current[b.id] || {}), defekt: false };
      setBehoben(true);
      setVerdachtModus(false);
      ergRef.current = rechne(def.bauteile, def.draehte, zustRef.current);
      setErgebnis(ergRef.current);
      if (!gemeldetRef.current && !schonGeloest) {
        gemeldetRef.current = true;
        onGeloest();
      }
    } else {
      setVersuche((v) => v + 1);
    }
  };

  return (
    <div>
      <button onClick={onZurueck}>← Alle Störungen</button>
      <h2 style={{ margin: "10px 0 2px" }}>🔧 {aufgabe.titel} {behoben || schonGeloest ? "✅" : ""}</h2>
      <div style={{ padding: "8px 12px", background: "rgba(245,158,11,.14)", borderRadius: 8, marginBottom: 10, fontSize: 14 }}>
        📞 <strong>Störungsmeldung:</strong> {aufgabe.symptom}
      </div>

      <div style={{ border: "1px solid var(--border-c)", borderRadius: 10, padding: 8, marginBottom: 10, overflowX: "auto" }}>
        <SchaltBild
          bauteile={def.bauteile}
          draehte={def.draehte}
          breite={def.breite}
          hoehe={def.hoehe}
          zustaende={zustRef.current}
          ergebnis={ergebnis}
          onBedien={onBedien}
          verdachtModus={verdachtModus}
          onVerdacht={onVerdacht}
        />
      </div>

      {!behoben && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <button
            onClick={() => setVerdachtModus((v) => !v)}
            style={{ fontWeight: verdachtModus ? 800 : 400, borderColor: verdachtModus ? "#ef4444" : undefined }}
            data-e2e="fehler-verdacht"
          >
            {verdachtModus ? "🔍 Verdacht-Modus AKTIV — defektes Bauteil antippen" : "🔍 Verdacht äussern (Bauteil antippen)"}
          </button>
        </div>
      )}

      {versuche > 0 && !behoben && (
        <div style={{ padding: 10, background: "rgba(239,68,68,.14)", borderRadius: 8, marginBottom: 10, fontSize: 14 }}>
          ❌ {versuche}. Verdacht war falsch. 💡 Hinweis: {aufgabe.hinweis}
        </div>
      )}

      {behoben && (
        <div style={{ padding: 12, background: "rgba(63,185,80,.16)", borderRadius: 8, marginBottom: 10 }} data-e2e="fehler-geloest">
          <strong>✅ Bauteil ersetzt — Anlage läuft wieder!</strong>
          <div style={{ marginTop: 6, fontSize: 14 }}>{aufgabe.erklaerung}</div>
          {versuche > 0 && <div style={{ marginTop: 6, fontSize: 12.5, color: "var(--muted-c)" }}>Gebraucht: {versuche + 1} Verdachte.</div>}
        </div>
      )}

      <div style={{ fontSize: 12.5, color: "var(--muted-c)" }}>
        Tipp: Erst bedienen und das Symptom nachvollziehen — Profis tauschen nie auf Verdacht das erstbeste Teil.
      </div>
    </div>
  );
}
