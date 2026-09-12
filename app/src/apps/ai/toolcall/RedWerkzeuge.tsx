import { useMemo, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Toggle } from "../../../components/wow/WowBits";
import { WERKZEUGE } from "./services/ToolSchema";
import { istToolcallAktiv, setzeToolcallAktiv, leseToolcall } from "./services/ToolCallSettings";
import { laufeWerkzeugSchleife, type ToolLaufErgebnis } from "./services/ToolCallRunner";
import { fuehreToolAktionAus, type ToolAktion } from "./services/ToolExecutor";

/* ============================================================
 * 🎛 RED Werkzeuge — echtes JSON-Schema-Function-Calling (hinter einem Schalter).
 *
 * Der Nutzer schaltet Tool-Calling ein, tippt eine Anfrage („Erinnere mich morgen
 * um 8 an den Zahnarzt"), das aktive Modell schlägt über die NATIVE tools-API
 * konkrete Aktionen vor — und JEDE Aktion wird erst nach Klick durch das
 * RED-Trust-Verify-Gate angewendet. Nichts passiert automatisch. Gold/Graphit.
 * ============================================================ */

const AKZENT = "#f08b95";

type AktionStatus = "offen" | "ok" | "blockiert";

export function RedWerkzeuge({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const aktiv = istToolcallAktiv(db);
  const verlauf = useMemo(() => leseToolcall(db).verlauf ?? [], [db]);

  const [frage, setFrage] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [ergebnis, setErgebnis] = useState<ToolLaufErgebnis | null>(null);
  const [status, setStatus] = useState<Record<string, AktionStatus>>({});
  const abortRef = useRef<AbortController | null>(null);

  async function vorschlagen() {
    if (!frage.trim() || laeuft) return;
    setLaeuft(true);
    setErgebnis(null);
    setStatus({});
    abortRef.current = new AbortController();
    const erg = await laufeWerkzeugSchleife(db, frage.trim(), abortRef.current.signal);
    setErgebnis(erg);
    setLaeuft(false);
    if (erg.fehler) showToast(`⚠️ ${erg.fehler}`);
  }

  function uebernehmen(aktion: ToolAktion, idx: number) {
    const key = `${idx}-${aktion.toolId}`;
    const erg = fuehreToolAktionAus(aktion);
    setStatus((s) => ({ ...s, [key]: erg.ok ? "ok" : "blockiert" }));
    showToast(erg.ok ? `✓ ${aktion.label}` : `⛔ Blockiert: ${erg.gruende[0] || "abgelehnt"}`);
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 28px" }}>
        <header style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎛 RED Werkzeuge</h1>
          <p style={{ margin: "6px 0 0", opacity: 0.8, fontSize: 14 }}>
            Echtes Function-Calling: die KI schlägt Aktionen vor, du bestätigst jede einzelne.
            Alles läuft durch den Verify-Wächter (RED Trust).
          </p>
        </header>

        {/* Schalter */}
        <div style={karte}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div>
              <strong style={{ fontSize: 15 }}>Tool-Calling {aktiv ? "aktiv" : "aus"}</strong>
              <p style={{ margin: "4px 0 0", opacity: 0.75, fontSize: 13 }}>
                Standard AUS. Erst wenn du es einschaltest, bekommt das Modell überhaupt Werkzeuge.
              </p>
            </div>
            <Toggle on={aktiv} onChange={(v) => update(setzeToolcallAktiv(v))} label="Tool-Calling ein/aus" />
          </div>
        </div>

        {/* Leerzustand + Sicherheits-Boden (wenn aus) */}
        {!aktiv && (
          <div style={{ ...karte, borderColor: "rgba(143,165,174,0.3)" }}>
            <h2 style={ueberschrift}>Was Tool-Calling macht</h2>
            <p style={{ fontSize: 13.5, opacity: 0.85, marginTop: 0 }}>
              Die KI kann Aktionen <em>vorschlagen</em> — Notiz, Aufgabe, Erinnerung, Termin oder
              Buchung anlegen. Du bestätigst jede einzeln, dann läuft sie durch den Verify-Wächter.
            </p>
            <ul style={{ fontSize: 13, opacity: 0.8, margin: "8px 0 12px", paddingLeft: 18, lineHeight: 1.7 }}>
              <li>🔒 Private Speicher (Tresor, Tagebuch, Intima, Keys) sind nie ein Werkzeug — hart blockiert.</li>
              <li>✋ Nichts passiert automatisch: jede Aktion braucht deinen Klick.</li>
              <li>🛡 Ein Leak-Wächter blockiert alles, was nach Passwort/Schlüssel aussieht.</li>
              <li>➕ Nur additiv: kein Löschen, kein Überschreiben.</li>
            </ul>
            <button type="button" onClick={() => update(setzeToolcallAktiv(true))} style={knopf}>Tool-Calling einschalten</button>
          </div>
        )}

        {/* Test-Konsole */}
        <div style={karte}>
          <h3 style={ueberschrift}>Anfrage testen</h3>
          <textarea
            value={frage}
            onChange={(e) => setFrage(e.target.value)}
            placeholder={aktiv ? "z. B. Erinnere mich morgen um 8 an den Zahnarzt" : "Erst oben einschalten…"}
            disabled={!aktiv || laeuft}
            aria-label="Anfrage an die Werkzeug-KI"
            rows={2}
            style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid rgba(224,64,77,0.3)", background: "rgba(0,0,0,0.25)", color: "inherit", resize: "vertical", fontSize: 14 }}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button type="button" onClick={vorschlagen} disabled={!aktiv || laeuft || !frage.trim()} style={{ ...knopf, opacity: !aktiv || laeuft || !frage.trim() ? 0.5 : 1 }}>
              {laeuft ? "… denkt nach" : "Werkzeuge vorschlagen"}
            </button>
            {laeuft && (
              <button type="button" onClick={() => abortRef.current?.abort()} style={{ ...knopf, background: "transparent" }}>⏹ Stopp</button>
            )}
          </div>

          {ergebnis && !ergebnis.fehler && (
            <div style={{ marginTop: 14 }}>
              {ergebnis.text && <p style={{ fontSize: 14, whiteSpace: "pre-wrap", opacity: 0.9 }}>{ergebnis.text}</p>}

              {ergebnis.leseErgebnisse.map((r, i) => (
                <div key={`lese-${i}`} style={{ ...unterKarte, borderColor: "rgba(143,165,174,0.4)" }}>
                  <small style={{ opacity: 0.7 }}>🔍 {r.name}</small>
                  <div style={{ fontSize: 13, whiteSpace: "pre-wrap", marginTop: 4 }}>{r.ergebnis}</div>
                </div>
              ))}

              {ergebnis.aktionen.length === 0 && !ergebnis.text && ergebnis.leseErgebnisse.length === 0 && (
                <p style={{ fontSize: 13, opacity: 0.65 }}>Das Modell hat kein Werkzeug vorgeschlagen.</p>
              )}

              {ergebnis.aktionen.map((a, i) => {
                const key = `${i}-${a.toolId}`;
                const st = status[key] ?? "offen";
                return (
                  <div key={key} style={{ ...unterKarte, opacity: st === "offen" ? 1 : 0.85 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: 14 }}>{a.label}</strong>
                        <div style={{ fontSize: 12.5, opacity: 0.7, marginTop: 3, whiteSpace: "pre-wrap" }}>{a.detail}</div>
                        {a.fehler && <div style={{ fontSize: 12, color: "#d98c7a", marginTop: 4 }}>⚠️ {a.fehler}</div>}
                      </div>
                      {st === "offen" ? (
                        <button type="button" onClick={() => uebernehmen(a, i)} disabled={!!a.fehler} style={{ ...knopf, whiteSpace: "nowrap", opacity: a.fehler ? 0.5 : 1 }}>
                          ✓ Übernehmen
                        </button>
                      ) : (
                        <span style={{ fontSize: 13, fontWeight: 600, color: st === "ok" ? "#7fb98f" : "#d98c7a", whiteSpace: "nowrap" }}>
                          {st === "ok" ? "✓ übernommen" : "⛔ blockiert"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {ergebnis?.fehler && (
            <p style={{ marginTop: 12, fontSize: 13, color: "#d98c7a" }}>
              ⚠️ {ergebnis.fehler} — verbinde eine KI unter{" "}
              <button type="button" onClick={() => onNavigate("aichat")} style={{ ...linkKnopf }}>RED AI → KI-Anbieter</button>.
            </p>
          )}
        </div>

        {/* Katalog */}
        <div style={karte}>
          <h3 style={ueberschrift}>Verfügbare Werkzeuge ({WERKZEUGE.length})</h3>
          <div style={{ display: "grid", gap: 8 }}>
            {WERKZEUGE.map((w) => (
              <div key={w.name} style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
                <code style={{ fontSize: 12.5, color: "var(--red-ink-rose)", whiteSpace: "nowrap" }}>{w.name}</code>
                <span style={{ fontSize: 12.5, opacity: 0.8 }}>
                  {w.beschreibung.split(".")[0]}. {w.schreibt ? "🔒 braucht Bestätigung" : "👁 nur lesend"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Verlauf */}
        {verlauf.length > 0 && (
          <div style={karte}>
            <h3 style={ueberschrift}>Letzte Aktionen</h3>
            <div style={{ display: "grid", gap: 6 }}>
              {verlauf.slice(0, 12).map((v) => (
                <div key={v.id} style={{ display: "flex", gap: 8, fontSize: 12.5, alignItems: "baseline" }}>
                  <span>{v.ok ? "✓" : "⛔"}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>{v.label}</span>
                  <span style={{ opacity: 0.55, whiteSpace: "nowrap" }}>{v.zeit.slice(11, 16)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const karte: React.CSSProperties = {
  background: "var(--wow-flaeche)", border: "1px solid rgba(224,64,77,0.18)",
  borderRadius: 14, padding: "16px 18px", marginBottom: 14, backdropFilter: "blur(6px)",
};
const unterKarte: React.CSSProperties = {
  background: "rgba(0,0,0,0.22)", border: "1px solid rgba(224,64,77,0.22)",
  borderRadius: 10, padding: "10px 12px", marginTop: 8,
};
const ueberschrift: React.CSSProperties = { margin: "0 0 12px", fontSize: 15 };
const knopf: React.CSSProperties = {
  padding: "8px 14px", borderRadius: 9, border: `1px solid ${AKZENT}`,
  background: "rgba(224,64,77,0.16)", color: "inherit", cursor: "pointer", fontSize: 13.5, fontWeight: 600,
};
const linkKnopf: React.CSSProperties = {
  background: "none", border: "none", color: "var(--red-ink-rose)", cursor: "pointer", padding: 0, textDecoration: "underline", fontSize: "inherit",
};
