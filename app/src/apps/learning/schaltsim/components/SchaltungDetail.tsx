import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { BauteilDef, SimErgebnis, Zustaende } from "../services/SchaltSimEngine";
import { bediene, bedienSchritt, erzeugeZustaende, rechne, tick } from "../services/SchaltSimEngine";
import { leseSchaltSim, markiereErkundet } from "../services/SchaltSimService";
import type { SchaltungDef } from "../data/typen";
import { SchaltBild } from "./SchaltBild";

/* ============================================================
 * ⚡ Schalt-Sim — Detail-Ansicht: Live-Simulation einer Schaltung.
 * Zustände leben in einem Ref (Muster RED Realm: DB-/State-Updates
 * dürfen die Sim nicht zurücksetzen); ~12 fps Sim-Takt reicht und
 * schont den Akku. Erste erfolgreiche Last-Einschaltung = „erkundet"
 * (+15 XP ins Elektriker-Konto).
 * ============================================================ */

const LASTTYPEN = new Set(["lampe", "klingel", "motor", "storenmotor", "drehstrommotor", "heizung", "steckdose"]);

/** Debug-/E2E-Handle (Muster __uniGraph): messbarer Sim-Zustand. */
function meldeDebug(id: string, erg: SimErgebnis) {
  (window as unknown as Record<string, unknown>).__schaltSim = {
    id,
    lastAn: [...erg.lastAn.keys()],
    kurzschluss: erg.kurzschluss,
    erdschlussStrom: erg.erdschlussStrom,
    stromDraehte: erg.stromDraehte.size,
    richtungen: Object.fromEntries(erg.motorRichtung),
  };
}

export function SchaltungDetail({ def, onZurueck, showToast }: {
  def: SchaltungDef;
  onZurueck: () => void;
  showToast: (msg: string) => void;
}) {
  const [db, update] = useDB();
  const zustRef = useRef<Zustaende>(erzeugeZustaende(def.bauteile));
  // ergRef: EINE Ergebnis-Quelle für Intervall UND Bedienung — sonst würde
  // der nächste Tick mit veraltetem erg die Relais-Zustände zurückwerfen
  // (Selbsthaltung eines Schützes fiele sofort wieder ab).
  const ergRef = useRef<SimErgebnis | null>(null);
  const [ergebnis, setErgebnis] = useState<SimErgebnis | null>(null);
  const [zeigeLektion, setZeigeLektion] = useState(false);
  const erkundetRef = useRef(!!leseSchaltSim(db).erkundet[def.id]);
  const [, setRenderTick] = useState(0);

  const rechneJetzt = () => {
    // bedienSchritt statt rechne: verarbeitet Relais-Flanken synchron
    const erg = bedienSchritt(def.bauteile, def.draehte, zustRef.current);
    ergRef.current = erg;
    setErgebnis(erg);
    meldeDebug(def.id, erg);
    return erg;
  };

  // Sim-Takt: tick (Timer/Physik/Schutzorgane) → neu rechnen
  useEffect(() => {
    zustRef.current = erzeugeZustaende(def.bauteile);
    erkundetRef.current = !!leseSchaltSim(db).erkundet[def.id];
    ergRef.current = rechne(def.bauteile, def.draehte, zustRef.current);
    setErgebnis(ergRef.current);
    let letzter = performance.now();
    const timer = window.setInterval(() => {
      const jetzt = performance.now();
      const dt = Math.min(0.5, (jetzt - letzter) / 1000);
      letzter = jetzt;
      const geaendert = tick(def.bauteile, zustRef.current, ergRef.current!, dt);
      const erg = rechne(def.bauteile, def.draehte, zustRef.current);
      ergRef.current = erg;
      setErgebnis(erg);
      meldeDebug(def.id, erg);
      if (geaendert) setRenderTick((n) => n + 1);
      // Erfolg: irgendeine echte Last führt Strom → einmalig „erkundet"
      if (!erkundetRef.current) {
        const lastAktiv = def.bauteile.some((b) =>
          LASTTYPEN.has(b.typ) && [...erg.lastAn.keys()].some((k) => k === b.id || k.startsWith(b.id + "#"))
        );
        if (lastAktiv) {
          erkundetRef.current = true;
          update(markiereErkundet(def.id));
          showToast("✅ Schaltung erkundet — +15 XP");
        }
      }
    }, 80);
    return () => window.clearInterval(timer);
    // bewusst NUR def.id: Sim-Neustart nur beim Schaltungswechsel
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.id]);

  const onBedien = (b: BauteilDef, art: "klick" | "runter" | "hoch") => {
    const z = zustRef.current[b.id] || (zustRef.current[b.id] = {});
    if (bediene(b, z, art)) rechneJetzt();
  };

  const zuruecksetzen = () => {
    zustRef.current = erzeugeZustaende(def.bauteile);
    rechneJetzt();
  };

  const erkundet = erkundetRef.current;

  return (
    <div>
      <button onClick={onZurueck}>← Alle Schaltungen</button>
      <h2 style={{ margin: "10px 0 2px" }}>{def.icon} {def.titel} {erkundet && "✅"}</h2>
      <div style={{ color: "var(--muted-c)", marginBottom: 8, fontSize: 14 }}>{def.kurz}</div>

      <div style={{ padding: "8px 12px", background: "rgba(125,211,252,.12)", borderRadius: 8, marginBottom: 10, fontSize: 14 }}>
        🎯 <strong>Aufgabe:</strong> {def.ziel}
      </div>

      {/* Schaltbild */}
      <div style={{ border: "1px solid var(--border-c)", borderRadius: 10, padding: 8, marginBottom: 10, overflowX: "auto" }}>
        <SchaltBild
          bauteile={def.bauteile}
          draehte={def.draehte}
          breite={def.breite}
          hoehe={def.hoehe}
          zustaende={zustRef.current}
          ergebnis={ergebnis}
          onBedien={onBedien}
        />
      </div>

      {/* Meldungen (Kurzschluss, Fehlerstrom) */}
      {ergebnis && ergebnis.meldungen.length > 0 && (
        <div style={{ padding: 10, background: "rgba(239,68,68,.16)", borderRadius: 8, marginBottom: 10 }} data-e2e="sim-meldung">
          {ergebnis.meldungen.map((m, i) => <div key={i}>{m}</div>)}
        </div>
      )}

      {/* Steuerungen (Regler/Tasten) */}
      {(def.steuerungen || []).length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
          {(def.steuerungen || []).map((st, i) => {
            const z = zustRef.current[st.ziel] || (zustRef.current[st.ziel] = {});
            if (st.art === "taste") {
              return (
                <button key={i} onClick={() => { (z as Record<string, unknown>)[st.feld] = st.wert; rechneJetzt(); }}>
                  {st.label}
                </button>
              );
            }
            const wert = Number((z as Record<string, unknown>)[st.feld] ?? st.min ?? 0);
            return (
              <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14 }}>
                <span style={{ minWidth: 140 }}>{st.label}</span>
                <input
                  type="range"
                  min={st.min}
                  max={st.max}
                  step={st.schritt || 1}
                  value={wert}
                  onChange={(e) => { (z as Record<string, unknown>)[st.feld] = Number(e.target.value); rechneJetzt(); }}
                  style={{ flex: 1 }}
                />
                <span style={{ minWidth: 70, textAlign: "right" }}>{wert} {st.einheit || ""}</span>
              </label>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <button onClick={zuruecksetzen}>🔄 Zurücksetzen</button>
        <button onClick={() => setZeigeLektion((v) => !v)} aria-expanded={zeigeLektion} data-e2e="sim-lektion">
          {zeigeLektion ? "📖 Lektion zuklappen" : "📖 Tutor-Lektion öffnen"}
        </button>
      </div>

      {/* Geführte Tutor-Lektion (Block 6) */}
      {zeigeLektion && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
          <div style={{ padding: 12, borderRadius: 8, background: "rgba(125,211,252,.10)" }}>
            <strong>🔍 Was macht die Schaltung?</strong><br />{def.lektion.was}
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: "rgba(63,185,80,.10)" }}>
            <strong>🏠 Wo im Alltag?</strong><br />{def.lektion.alltag}
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: "rgba(245,158,11,.12)" }}>
            <strong>🎓 Prüfungsrelevanz</strong><br />{def.lektion.pruefung}
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: "rgba(167,139,250,.12)", fontWeight: 600 }}>
            🧠 Merksatz: {def.lektion.merksatz}
          </div>
        </div>
      )}

      {/* Prüfungs-Infobox */}
      <div style={{ padding: 12, border: "1px solid var(--border-c)", borderRadius: 10 }}>
        <strong>📋 Prüfungs-Infobox (NIN / CH-Praxis)</strong>
        <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
          {def.infobox.map((z, i) => <li key={i} style={{ marginBottom: 4 }}>{z}</li>)}
        </ul>
      </div>
    </div>
  );
}
