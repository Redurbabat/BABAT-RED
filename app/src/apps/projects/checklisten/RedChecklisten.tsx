import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  fortschritt, toggleItem, addItem, entferneItem, zuruecksetzen,
  ersetzeListe, addListe, entferneListe, lese, speichere, type Checkliste,
} from "./services/ChecklistService";

/* ============================================================
 * 📋 RED Checklisten (neuer Bereich, projects-Domäne).
 * Wiederverwendbare Checklisten mit Fortschritt und Zurücksetzen.
 * Reine Logik in ChecklistService (getestet), gerätelokaler Store.
 * ============================================================ */

const AKZENT = "#c57c53";
const EMOJIS = ["📋", "🏗", "🧳", "🛒", "🧹", "🎒", "🔧", "🎉"];

let z = 0;
const neueId = (p: string) => `${p}_${Date.now().toString(36)}_${z++}`;

export function RedChecklisten() {
  const [alle, setAlle] = useState<Checkliste[]>(() => lese());
  const [aktivId, setAktivId] = useState<string | null>(() => lese()[0]?.id ?? null);

  const speichern = (next: Checkliste[]) => { setAlle(next); speichere(next); };
  const aktiv = alle.find((l) => l.id === aktivId) ?? null;
  const aendere = (l: Checkliste) => speichern(ersetzeListe(alle, l));

  const neueListe = () => {
    const l: Checkliste = { id: neueId("cl"), name: "Neue Liste", emoji: "📋", items: [] };
    speichern(addListe(alle, l)); setAktivId(l.id);
  };
  const listeLoeschen = (id: string) => {
    const next = entferneListe(alle, id); speichern(next);
    if (aktivId === id) setAktivId(next[0]?.id ?? null);
  };
  const itemHinzu = () => {
    if (!aktiv) return;
    const inp = document.getElementById("cl_item") as HTMLInputElement;
    if (!inp?.value.trim()) return;
    aendere(addItem(aktiv, inp.value, neueId("i")));
    inp.value = ""; inp.focus();
  };

  const fs = aktiv ? fortschritt(aktiv) : null;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📋 RED Checklisten</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Wiederverwendbare Listen — abhaken, Fortschritt sehen, zurücksetzen und erneut nutzen. Gerätelokal.</div>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          {alle.map((l) => {
            const p = fortschritt(l);
            return (
              <button key={l.id} onClick={() => setAktivId(l.id)} aria-pressed={aktivId === l.id}
                style={{ fontWeight: aktivId === l.id ? 800 : 400, fontSize: 12.5 }}>
                {l.emoji} {l.name} <span style={{ opacity: 0.6 }}>{p.erledigt}/{p.gesamt}</span>
              </button>
            );
          })}
          <button onClick={neueListe} style={{ fontSize: 12.5 }}>+ Liste</button>
        </div>

        {aktiv && fs ? (
          <div className="wow-card" style={{ padding: 18 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
              <select value={aktiv.emoji} onChange={(e) => aendere({ ...aktiv, emoji: e.target.value })} aria-label="Symbol" style={{ fontSize: 16 }}>
                {EMOJIS.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
              <input value={aktiv.name} onChange={(e) => aendere({ ...aktiv, name: e.target.value })} aria-label="Listen-Name" style={{ flex: 1, minWidth: 150, fontWeight: 700, fontSize: 16 }} />
              <button onClick={() => aendere(zuruecksetzen(aktiv))} title="Alle Haken entfernen" style={{ fontSize: 12.5 }}>↺ Zurücksetzen</button>
              <button onClick={() => listeLoeschen(aktiv.id)} aria-label="Liste löschen" title="Liste löschen" style={{ fontSize: 12.5 }}>🗑</button>
            </div>

            <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,.08)", overflow: "hidden", margin: "8px 0 14px" }} role="progressbar" aria-valuenow={fs.prozent} aria-valuemin={0} aria-valuemax={100} aria-label="Fortschritt">
              <div style={{ width: `${fs.prozent}%`, height: "100%", background: AKZENT, transition: "width .3s" }} />
            </div>

            <div style={{ display: "grid", gap: 4, marginBottom: 12 }}>
              {aktiv.items.length === 0 && <div style={{ fontSize: 13, opacity: 0.6 }}>Noch keine Einträge — füge unten welche hinzu.</div>}
              {aktiv.items.map((i) => (
                <label key={i.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 2px", cursor: "pointer" }}>
                  <input type="checkbox" checked={i.done} onChange={() => aendere(toggleItem(aktiv, i.id))} />
                  <span style={{ flex: 1, textDecoration: i.done ? "line-through" : "none", opacity: i.done ? 0.55 : 1 }}>{i.text}</span>
                  <button onClick={(e) => { e.preventDefault(); aendere(entferneItem(aktiv, i.id)); }} aria-label={`"${i.text}" entfernen`} title="Entfernen" style={{ fontSize: 12 }}>×</button>
                </label>
              ))}
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              <input id="cl_item" aria-label="Neuer Eintrag" placeholder="Neuer Eintrag …" style={{ flex: 1 }} onKeyDown={(e) => e.key === "Enter" && itemHinzu()} />
              <button onClick={itemHinzu}>+ Eintrag</button>
            </div>
          </div>
        ) : (
          <div className="wow-card" style={{ padding: 24, textAlign: "center", opacity: 0.8 }}>Keine Liste — erstelle mit „+ Liste" deine erste Checkliste.</div>
        )}
      </div>
    </div>
  );
}
