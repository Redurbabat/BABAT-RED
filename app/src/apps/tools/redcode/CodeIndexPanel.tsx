import { useState, type ReactNode } from "react";
import { baueIndex, type ProjektIndex } from "./services/CodeIndexService";
import { formatBytes, type BaumKnoten, type FsDirHandle } from "./services/FsService";

/* ============================================================
 * 🔍 Code-Index-Dashboard — Projekt-Übersicht: Sprachen, Symbole,
 * große Dateien, Duplikate, verdächtige Exporte, Top-Importe.
 * Heuristisch (Regex), auf Abruf gebaut. Klick auf einen Pfad öffnet ihn.
 * ============================================================ */
export function CodeIndexPanel({ root, baum, onOeffne }: { root: FsDirHandle; baum: BaumKnoten[]; onOeffne: (p: string) => void }) {
  const [index, setIndex] = useState<ProjektIndex | null>(null);
  const [busy, setBusy] = useState(false);
  const [fortschritt, setFortschritt] = useState({ f: 0, g: 0 });

  const bauen = async () => {
    setBusy(true);
    setIndex(null);
    try {
      const idx = await baueIndex(root, baum, (f, g) => setFortschritt({ f, g }));
      setIndex(idx);
    } finally {
      setBusy(false);
    }
  };

  const sprachen = index ? zaehleSprachen(index) : [];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
        <b style={{ fontSize: 14 }}>🔍 Code-Analyse</b>
        <span style={{ fontSize: 11.5, opacity: 0.55 }}>Heuristisch (Regex) — Orientierung, kein Compiler.</span>
        <button className="wow-btn" style={{ marginLeft: "auto" }} onClick={bauen} disabled={busy}>
          {busy ? `Analysiere… ${fortschritt.f}/${fortschritt.g}` : index ? "↻ Neu analysieren" : "Analyse starten"}
        </button>
      </div>

      {!index && !busy && <div style={{ fontSize: 12.5, opacity: 0.6 }}>Starte die Analyse, um Struktur, Duplikate und verdächtige Exporte zu sehen.</div>}

      {index && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Kennzahlen */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8 }}>
            <Kachel label="Dateien" wert={index.summe.dateien} />
            <Kachel label="Zeilen" wert={index.summe.zeilen.toLocaleString("de-CH")} />
            <Kachel label="Funktionen" wert={index.summe.funktionen} />
            <Kachel label="Klassen" wert={index.summe.klassen} />
            <Kachel label="Exporte" wert={index.summe.exporte} />
          </div>

          {sprachen.length > 0 && (
            <Abschnitt titel="Sprachen">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {sprachen.map((s) => (
                  <span key={s.sprache} className="wow-chip" style={{ fontSize: 11.5 }}>{s.sprache} · {s.anzahl}</span>
                ))}
              </div>
            </Abschnitt>
          )}

          {index.grosse.length > 0 && (
            <Abschnitt titel={`Große Dateien (≥ 400 Zeilen) — ${index.grosse.length}`}>
              {index.grosse.slice(0, 12).map((d) => (
                <Zeile key={d.pfad} onClick={() => onOeffne(d.pfad)}>
                  <span style={ellip}>{d.pfad}</span>
                  <span style={{ opacity: 0.6, fontSize: 11 }}>{d.zeilen} Z · {formatBytes(d.bytes)}</span>
                </Zeile>
              ))}
            </Abschnitt>
          )}

          {index.duplikate.length > 0 && (
            <Abschnitt titel={`Mögliche Duplikate (gleicher Inhalt) — ${index.duplikate.length}`}>
              {index.duplikate.slice(0, 10).map((d) => (
                <div key={d.hash} style={{ padding: "4px 2px", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
                  {d.pfade.map((p) => (
                    <div key={p} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOeffne(p); } }} aria-label={`Datei ${p} öffnen`} style={{ fontSize: 11.5, cursor: "pointer", ...ellip }} onClick={() => onOeffne(p)}>📄 {p}</div>
                  ))}
                </div>
              ))}
            </Abschnitt>
          )}

          {index.ungenutzteExporte.length > 0 && (
            <Abschnitt titel={`Verdächtige Exporte (nirgends referenziert, Heuristik) — ${index.ungenutzteExporte.length}`}>
              {index.ungenutzteExporte.slice(0, 20).map((e, i) => (
                <Zeile key={i} onClick={() => onOeffne(e.pfad)}>
                  <span style={{ fontFamily: "monospace", fontSize: 11.5 }}>{e.name}</span>
                  <span style={{ opacity: 0.55, fontSize: 11, ...ellip }}>{e.pfad}</span>
                </Zeile>
              ))}
              <div style={{ fontSize: 10.5, opacity: 0.5, marginTop: 4 }}>Heuristik — dynamische/String-Referenzen werden nicht erkannt. Vor dem Löschen prüfen.</div>
            </Abschnitt>
          )}

          {index.topImporte.length > 0 && (
            <Abschnitt titel="Meistgenutzte Importe">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {index.topImporte.slice(0, 16).map((t) => (
                  <span key={t.modul} className="wow-chip" style={{ fontSize: 11, ...ellip, maxWidth: 220 }}>{t.modul} · {t.anzahl}</span>
                ))}
              </div>
            </Abschnitt>
          )}
        </div>
      )}
    </div>
  );
}

const ellip = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const };

function Kachel({ label, wert }: { label: string; wert: number | string }) {
  return (
    <div className="wow-card" style={{ padding: "10px 12px" }}>
      <div style={{ fontSize: 20, fontWeight: 700 }}>{wert}</div>
      <div style={{ fontSize: 11, opacity: 0.6 }}>{label}</div>
    </div>
  );
}
function Abschnitt({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <div className="wow-card" style={{ padding: 12 }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>{titel}</div>
      {children}
    </div>
  );
}
function Zeile({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <div onClick={onClick} style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", padding: "3px 2px", borderBottom: "1px solid rgba(255,255,255,.06)", cursor: "pointer" }}>
      {children}
    </div>
  );
}

function zaehleSprachen(index: ProjektIndex): { sprache: string; anzahl: number }[] {
  const m = new Map<string, number>();
  for (const d of index.dateien) m.set(d.sprache, (m.get(d.sprache) ?? 0) + 1);
  return [...m.entries()].map(([sprache, anzahl]) => ({ sprache, anzahl })).sort((a, b) => b.anzahl - a.anzahl);
}
