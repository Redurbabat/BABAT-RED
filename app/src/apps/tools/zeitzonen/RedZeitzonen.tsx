import { useEffect, useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  STAEDTE, stadtVonId, zeitIn, diffStunden, diffText, tagesabschnitt, lese, speichere, type Stadt,
} from "./services/ZeitzonenService";

/* ============================================================
 * 🌐 RED Zeitzonen (neuer Bereich, tools-Domäne).
 * Live-Weltuhr für gewählte Städte + Zeitdifferenz zur Referenz.
 * Reine Zeit-Logik in ZeitzonenService (getestet, Intl — keine API).
 * Städte-Auswahl gerätelokal.
 * ============================================================ */

const AKZENT = "#7686a2";
const ICON = { nacht: "🌙", morgen: "🌅", tag: "☀️", abend: "🌆" } as const;

export function RedZeitzonen() {
  const [ids, setIds] = useState<string[]>(() => lese());
  const [referenz, setReferenz] = useState("zurich");
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  const staedte = useMemo(() => ids.map(stadtVonId).filter((s): s is Stadt => !!s), [ids]);
  const refStadt = stadtVonId(referenz) ?? staedte[0];
  const verfuegbar = STAEDTE.filter((s) => !ids.includes(s.id));

  const speichern = (next: string[]) => { setIds(next); speichere(next); };
  const add = (id: string) => { if (id && !ids.includes(id)) speichern([...ids, id]); };
  const del = (id: string) => { speichern(ids.filter((x) => x !== id)); if (referenz === id) setReferenz(ids.find((x) => x !== id) ?? "zurich"); };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌐 RED Zeitzonen</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Weltuhr mit Live-Zeit und Differenz zu deiner Referenz-Stadt — ganz ohne Internet.</div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
          <label style={{ fontSize: 12.5 }}>Referenz{" "}
            <select value={referenz} onChange={(e) => setReferenz(e.target.value)} aria-label="Referenz-Stadt">
              {staedte.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          {verfuegbar.length > 0 && (
            <label style={{ fontSize: 12.5 }}>+ Stadt{" "}
              <select value="" onChange={(e) => add(e.target.value)} aria-label="Stadt hinzufügen">
                <option value="">wählen …</option>
                {verfuegbar.map((s) => <option key={s.id} value={s.id}>{s.flagge} {s.name}</option>)}
              </select>
            </label>
          )}
        </div>

        <div style={{ display: "grid", gap: 10 }} role="status" aria-live="off">
          {staedte.map((s) => {
            const z = zeitIn(now, s.tz);
            const diff = refStadt ? diffStunden(now, s.tz, refStadt.tz) : 0;
            const abschnitt = tagesabschnitt(now, s.tz);
            const istRef = s.id === referenz;
            return (
              <div key={s.id} className="wow-card" style={{ padding: 14, display: "flex", alignItems: "center", gap: 14, outline: istRef ? `1px solid ${AKZENT}` : "none" }}>
                <div style={{ fontSize: 26 }} aria-hidden>{s.flagge}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700 }}>{s.name} {ICON[abschnitt]}</div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>{z.wochentag} {z.datum} · {istRef ? "Referenz" : diffText(diff)}</div>
                </div>
                <div style={{ fontSize: 30, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{z.zeit}</div>
                {staedte.length > 1 && <button onClick={() => del(s.id)} aria-label={`${s.name} entfernen`} title="Entfernen" style={{ fontSize: 13 }}>×</button>}
              </div>
            );
          })}
          {staedte.length === 0 && <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.75 }}>Füge oben eine Stadt hinzu.</div>}
        </div>
      </div>
    </div>
  );
}
