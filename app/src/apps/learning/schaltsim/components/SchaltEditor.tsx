import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { BauteilDef, BauteilTyp, DrahtDef, SimErgebnis, Zustaende } from "../services/SchaltSimEngine";
import { bediene, bedienSchritt, erzeugeZustaende, rechne, tick } from "../services/SchaltSimEngine";
import { eigeneAlsDef, leseSchaltSim, loescheEigene, speichereEigene } from "../services/SchaltSimService";
import { SchaltBild } from "./SchaltBild";

/* ============================================================
 * 🛠️ Schalt-Sim EDITOR (Block 3, Team VOLT): Bauteil-Palette,
 * aufs Raster platzieren, Pin-zu-Pin verdrahten — dieselbe Engine
 * wie die Lern-Schaltungen erkennt geschlossene Strompfade,
 * Kurzschlüsse und Erdschlüsse live. Eigene Schaltungen werden
 * lokal gespeichert (redOs.schaltsim.eigene, Cap 30).
 * ============================================================ */

const PALETTE: { typ: BauteilTyp; label: string; icon: string }[] = [
  { typ: "quelle", label: "Einspeisung L", icon: "🟠" },
  { typ: "lampe", label: "Lampe", icon: "💡" },
  { typ: "schalter", label: "Schalter", icon: "⭘" },
  { typ: "taster", label: "Taster", icon: "🔘" },
  { typ: "wechsler", label: "Wechsler (S3)", icon: "🔀" },
  { typ: "kreuz", label: "Kreuzer (S6)", icon: "✖️" },
  { typ: "serienschalter", label: "Serie (S2)", icon: "🎛️" },
  { typ: "stromstoss", label: "Stromstossrelais", icon: "🔁" },
  { typ: "treppenlicht", label: "Treppenlicht-Automat", icon: "⏱️" },
  { typ: "schuetz", label: "Schütz", icon: "📦" },
  { typ: "fi", label: "FI (RCD)", icon: "🛡️" },
  { typ: "ls", label: "LS", icon: "⚡" },
  { typ: "sicherung", label: "Sicherung", icon: "🧯" },
  { typ: "trafo", label: "Trafo", icon: "🌀" },
  { typ: "steckdose", label: "Steckdose", icon: "🔌" },
  { typ: "motor", label: "Motor", icon: "⚙️" },
  { typ: "klingel", label: "Sonnerie", icon: "🔔" },
  { typ: "dimmer", label: "Dimmer", icon: "🔅" },
  { typ: "pir", label: "PIR", icon: "👋" },
  { typ: "klemme", label: "Klemme", icon: "•" },
  { typ: "erdschluss", label: "Fehlerstelle", icon: "⚠️" },
];

type Werkzeug = "platzieren" | "verdrahten" | "bedienen" | "entfernen";
const ADERN: { id: DrahtDef["farbe"]; label: string }[] = [
  { id: "L", label: "L braun" },
  { id: "N", label: "N blau" },
  { id: "PE", label: "PE gn-ge" },
  { id: "sw", label: "geschaltet" },
];

/** L/N-Quellen zyklisch benennen: erste Einspeisung L, zweite N, dann PE, L1… */
const QUELLEN_LABELS = ["L", "N", "PE", "L1", "L2", "L3"];

export function SchaltEditor({ onZurueck, showToast }: { onZurueck: () => void; showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [bauteile, setBauteile] = useState<BauteilDef[]>([]);
  const [draehte, setDraehte] = useState<DrahtDef[]>([]);
  const [werkzeug, setWerkzeug] = useState<Werkzeug>("platzieren");
  const [palTyp, setPalTyp] = useState<BauteilTyp>("quelle");
  const [ader, setAder] = useState<DrahtDef["farbe"]>("sw");
  const [wartendPin, setWartendPin] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [ergebnis, setErgebnis] = useState<SimErgebnis | null>(null);
  const zustRef = useRef<Zustaende>({});
  // EINE Ergebnis-Quelle für Intervall + Bedienung (Muster SchaltungDetail)
  const ergRef = useRef<SimErgebnis | null>(null);
  const zaehlerRef = useRef(1);

  const eigene = leseSchaltSim(db).eigene;

  // Live-Simulation über dieselbe Engine (Muster SchaltungDetail)
  useEffect(() => {
    ergRef.current = rechne(bauteile, draehte, zustRef.current);
    setErgebnis(ergRef.current);
    let letzter = performance.now();
    const timer = window.setInterval(() => {
      const jetzt = performance.now();
      const dt = Math.min(0.5, (jetzt - letzter) / 1000);
      letzter = jetzt;
      tick(bauteile, zustRef.current, ergRef.current!, dt);
      const erg = rechne(bauteile, draehte, zustRef.current);
      ergRef.current = erg;
      setErgebnis(erg);
      // Debug-/E2E-Handle (Muster __uniGraph)
      (window as unknown as Record<string, unknown>).__schaltEd = {
        bauteile: bauteile.length,
        draehte: draehte.length,
        lastAn: [...erg.lastAn.keys()],
      };
    }, 100);
    return () => window.clearInterval(timer);
  }, [bauteile, draehte]);

  const platziere = (x: number, y: number) => {
    if (werkzeug !== "platzieren") return;
    if (x < 0 || y < 0 || x > 8 || y > 8) return;
    if (bauteile.some((b) => b.x === x && b.y === y)) { showToast("Zelle ist schon belegt."); return; }
    const id = `b${zaehlerRef.current++}`;
    const neu: BauteilDef = { id, typ: palTyp, x, y };
    if (palTyp === "quelle") {
      const anzahl = bauteile.filter((b) => b.typ === "quelle").length;
      neu.label = QUELLEN_LABELS[anzahl % QUELLEN_LABELS.length];
    }
    if (palTyp === "ls") { neu.label = "B13"; neu.ampere = 13; }
    const alle = [...bauteile, neu];
    zustRef.current = { ...erzeugeZustaende([neu]), ...zustRef.current };
    setBauteile(alle);
  };

  const pinKlick = (ref: string) => {
    if (werkzeug !== "verdrahten") return;
    if (!wartendPin) { setWartendPin(ref); return; }
    if (wartendPin === ref) { setWartendPin(null); return; }
    setDraehte((d) => [...d, { von: wartendPin, nach: ref, farbe: ader }]);
    setWartendPin(null);
  };

  const onBedien = (b: BauteilDef, art: "klick" | "runter" | "hoch") => {
    if (werkzeug === "entfernen" && art === "klick") {
      setBauteile((alle) => alle.filter((x) => x.id !== b.id));
      setDraehte((d) => d.filter((w) => !w.von.startsWith(b.id + ".") && !w.nach.startsWith(b.id + ".")));
      return;
    }
    if (werkzeug !== "bedienen") return;
    const z = zustRef.current[b.id] || (zustRef.current[b.id] = {});
    if (bediene(b, z, art)) {
      ergRef.current = bedienSchritt(bauteile, draehte, zustRef.current);
      setErgebnis(ergRef.current);
    }
  };

  const ladeEigene = (id: string) => {
    const e = eigene.find((x) => x.id === id);
    if (!e) return;
    const def = eigeneAlsDef(e);
    zustRef.current = erzeugeZustaende(def.bauteile);
    zaehlerRef.current = def.bauteile.length + 1;
    setBauteile(def.bauteile);
    setDraehte(def.draehte);
    setName(e.name);
    showToast(`📂 «${e.name}» geladen.`);
  };

  const breite = Math.max(4, ...bauteile.map((b) => b.x + 1));
  const hoehe = Math.max(4, ...bauteile.map((b) => b.y + 1));

  return (
    <div>
      <button onClick={onZurueck}>← Alle Schaltungen</button>
      <h2 style={{ margin: "10px 0 2px" }}>🛠️ Schaltungs-Editor</h2>
      <div style={{ color: "var(--muted-c)", fontSize: 13.5, marginBottom: 10 }}>
        1) Bauteil wählen und aufs Raster tippen · 2) «Verdrahten»: zwei Anschlusspunkte antippen ·
        3) «Bedienen»: Schalter klicken — die Simulation läuft live.
      </div>

      {/* Werkzeuge */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
        {(["platzieren", "verdrahten", "bedienen", "entfernen"] as Werkzeug[]).map((wz) => (
          <button key={wz} onClick={() => { setWerkzeug(wz); setWartendPin(null); }}
            style={{ fontWeight: werkzeug === wz ? 800 : 400, borderColor: werkzeug === wz ? "#fbbf24" : undefined }}
            data-e2e={`ed-${wz}`}>
            {wz === "platzieren" ? "➕ Platzieren" : wz === "verdrahten" ? "🔗 Verdrahten" : wz === "bedienen" ? "👆 Bedienen" : "🗑️ Entfernen"}
          </button>
        ))}
      </div>

      {/* Palette / Aderfarbe je nach Werkzeug */}
      {werkzeug === "platzieren" && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
          {PALETTE.map((p) => (
            <button key={p.typ} onClick={() => setPalTyp(p.typ)}
              style={{ fontSize: 12.5, fontWeight: palTyp === p.typ ? 800 : 400, borderColor: palTyp === p.typ ? "#7dd3fc" : undefined }}>
              {p.icon} {p.label}
            </button>
          ))}
        </div>
      )}
      {werkzeug === "verdrahten" && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8, alignItems: "center" }}>
          <span style={{ fontSize: 13 }}>Aderfarbe:</span>
          {ADERN.map((a) => (
            <button key={a.id} onClick={() => setAder(a.id)}
              style={{ fontSize: 12.5, fontWeight: ader === a.id ? 800 : 400 }}>
              {a.label}
            </button>
          ))}
          {wartendPin && <span style={{ fontSize: 12.5, color: "#7dd3fc" }}>Startpunkt gewählt — Ziel antippen</span>}
        </div>
      )}

      {/* Zeichenfläche */}
      <div style={{ border: "1px solid var(--border-c)", borderRadius: 10, padding: 8, marginBottom: 8, overflowX: "auto", minHeight: 200 }}>
        {bauteile.length === 0 && (
          <div style={{ color: "var(--muted-c)", fontSize: 13, padding: 8 }}>
            Leere Werkbank — wähle z. B. «Einspeisung L», tippe aufs Raster, dann Lampe + Schalter, verdrahten, fertig.
          </div>
        )}
        <SchaltBild
          bauteile={bauteile}
          draehte={draehte}
          breite={breite}
          hoehe={hoehe}
          zustaende={zustRef.current}
          ergebnis={ergebnis}
          onBedien={onBedien}
          onPinKlick={werkzeug === "verdrahten" ? pinKlick : undefined}
          wartendPin={wartendPin}
          onLeerKlick={platziere}
        />
      </div>

      {ergebnis && ergebnis.meldungen.length > 0 && (
        <div style={{ padding: 10, background: "rgba(239,68,68,.16)", borderRadius: 8, marginBottom: 8 }}>
          {ergebnis.meldungen.map((m, i) => <div key={i}>{m}</div>)}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <button onClick={() => setDraehte((d) => d.slice(0, -1))} disabled={!draehte.length}>↩️ Letzter Draht weg</button>
        <button onClick={() => { setBauteile([]); setDraehte([]); zustRef.current = {}; zaehlerRef.current = 1; }} disabled={!bauteile.length}>
          🗑️ Werkbank leeren
        </button>
      </div>

      {/* Speichern / Laden */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name der Schaltung"
          aria-label="Name der Schaltung"
          style={{ flex: "1 1 160px", minWidth: 140 }}
          data-e2e="ed-name"
        />
        <button
          disabled={!bauteile.length}
          data-e2e="ed-speichern"
          onClick={() => { update(speichereEigene(name, bauteile, draehte)); showToast("💾 Schaltung gespeichert (+10 XP)."); }}
        >
          💾 Speichern
        </button>
      </div>

      {eigene.length > 0 && (
        <div style={{ padding: 10, border: "1px solid var(--border-c)", borderRadius: 10 }}>
          <strong>📂 Meine Schaltungen ({eigene.length})</strong>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
            {eigene.map((e) => (
              <div key={e.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ flex: 1, minWidth: 120 }}>{e.name} <span style={{ color: "var(--muted-c)", fontSize: 12 }}>({e.datum})</span></span>
                <button onClick={() => ladeEigene(e.id)}>📂 Laden</button>
                <button aria-label="Löschen" title="Löschen" onClick={() => {
                  if (window.confirm(`«${e.name}» wirklich löschen?`)) { update(loescheEigene(e.id)); showToast("Gelöscht."); }
                }}>🗑️</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
