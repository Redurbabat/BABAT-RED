import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { fmtDate } from "../../../../utils/date";
import { addZiel, archiviereZiel, deleteZiel, markZielDone, toggleMilestone, updateZielPct } from "../services/ZieleService";
import { ZieleBoard } from "./ZieleBoard";
import { ZieleTabelle } from "./ZieleTabelle";

interface ZieleViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

// 🗂 Notion-artiger Ansichts-Umschalter (additiv): Standard = klassische Liste.
type ZieleAnsicht = "liste" | "board" | "tabelle";
const ANSICHT_KEY = "redOs.zieleAnsicht";
const ANSICHTEN: { id: ZieleAnsicht; label: string; titel: string }[] = [
  { id: "liste", label: "📋 Liste", titel: "Klassische Liste" },
  { id: "board", label: "🗂 Board", titel: "Kanban nach Status" },
  { id: "tabelle", label: "▦ Tabelle", titel: "Datenbank-Tabelle" },
];

function ladeAnsicht(): ZieleAnsicht {
  try {
    const v = localStorage.getItem(ANSICHT_KEY);
    if (v === "board" || v === "tabelle" || v === "liste") return v;
  } catch { /* localStorage nicht verfügbar */ }
  return "liste";
}

export function ZieleView({ showToast }: ZieleViewProps) {
  const [db, update] = useDB();
  const [txt, setTxt] = useState("");
  const [kat, setKat] = useState("");
  const [frist, setFrist] = useState("");
  const [pct, setPct] = useState("0");
  const [milestonesText, setMilestonesText] = useState("");
  const [warum, setWarum] = useState(""); // 500er #357
  const [ansicht, setAnsicht] = useState<ZieleAnsicht>(ladeAnsicht);

  function waehleAnsicht(a: ZieleAnsicht) {
    setAnsicht(a);
    try { localStorage.setItem(ANSICHT_KEY, a); } catch { /* ignorieren */ }
  }

  const ziele = db.ziele;
  // 500er #375: archivierte Ziele aus den Alltagslisten raus
  const aktiv = ziele.filter((z) => !z.done && !z.archiviert);
  const done = ziele.filter((z) => z.done && !z.archiviert);
  const archiv = ziele.filter((z) => z.archiviert);

  function handleAdd() {
    if (!txt) {
      showToast("Bitte Ziel eingeben.");
      return;
    }
    update(addZiel({ txt, kat, frist, pct: parseInt(pct) || 0, milestonesText, warum }));
    setTxt("");
    setKat("");
    setFrist("");
    setPct("0");
    setMilestonesText("");
    setWarum("");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Ziel löschen?")) return;
    update(deleteZiel(id));
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#8fa5ae" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Projects</p>
          <h1 style={{ margin: 0 }}>🎯 Jahresziele {new Date().getFullYear()}</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Neues Ziel</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="z.B. 10 kg abnehmen" aria-label="Ziel" value={txt} onChange={(e) => setTxt(e.target.value)} />
          <input placeholder="Kategorie" aria-label="Kategorie" value={kat} onChange={(e) => setKat(e.target.value)} style={{ maxWidth: 150 }} />
          <input type="date" value={frist} onChange={(e) => setFrist(e.target.value)} aria-label="Frist" />
          <input
            type="number"
            min={0}
            max={100}
            value={pct}
            onChange={(e) => setPct(e.target.value)}
            style={{ maxWidth: 110 }}
          />
        </div>
        <textarea
          aria-label="Meilensteine"
          placeholder="Meilensteine (einer pro Zeile)"
          value={milestonesText}
          onChange={(e) => setMilestonesText(e.target.value)}
          style={{ minHeight: 60, width: "100%", marginBottom: 8 }}
        />
        <input
          placeholder="💜 Warum will ich das? (Motivation für Durchhänger)"
          value={warum}
          onChange={(e) => setWarum(e.target.value)}
          aria-label="Warum-Feld"
          style={{ width: "100%", marginBottom: 8 }}
        />
        <button onClick={handleAdd}>🎯 Ziel setzen</button>
      </div>

      {/* 🗂 Ansichts-Umschalter (additiv, Notion-artig) — Standard = Liste */}
      <div style={{ display: "flex", gap: 4 }} role="group" aria-label="Ansicht wählen">
        {ANSICHTEN.map((a) => (
          <button
            key={a.id}
            className={ansicht === a.id ? "" : "ghost"}
            aria-pressed={ansicht === a.id}
            title={a.titel}
            onClick={() => waehleAnsicht(a.id)}
            data-e2e={`ziele-ansicht-${a.id}`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {ansicht === "board" && <ZieleBoard />}
      {ansicht === "tabelle" && <ZieleTabelle />}

      {ansicht === "liste" && aktiv.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>🚀 Aktive Ziele ({aktiv.length})</h3>
          {aktiv.map((z) => (
            <ZielCard key={z.id} z={z} update={update} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {ansicht === "liste" && done.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, opacity: 0.8 }}>
          <h3 style={{ marginTop: 0 }}>🏆 Erreicht ({done.length})</h3>
          {done.map((z) => (
            <ZielCard key={z.id} z={z} update={update} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* 🗄 500er #375: Archiv mit Learnings */}
      {ansicht === "liste" && archiv.length > 0 && (
        <details style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: "12px 16px" }} data-e2e="ziel-archiv">
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>🗄 Archiv ({archiv.length})</summary>
          <div style={{ marginTop: 8 }}>
            {archiv.map((z) => (
              <div key={z.id} style={{ padding: 10, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6, opacity: 0.8 }}>
                <div style={{ fontWeight: 600 }}>{z.done ? "🏆 " : ""}{z.txt}</div>
                {z.abschlussNotiz && <div style={{ fontSize: 12, fontStyle: "italic", marginTop: 2 }} data-e2e="abschluss-notiz">📝 {z.abschlussNotiz}</div>}
              </div>
            ))}
          </div>
        </details>
      )}

      {ansicht === "liste" && ziele.length === 0 && <p>Noch keine Jahresziele. Setze dir Ziele für dieses Jahr.</p>}
    </div>
  );
}

function ZielCard({
  z,
  update,
  onDelete,
}: {
  z: import("../../../../database/schema").Ziel;
  update: ReturnType<typeof useDB>[1];
  onDelete: (id: string) => void;
}) {
  const pctVal = Math.min(100, z.pct || 0);
  const daysLeft = z.frist ? Math.round((new Date(z.frist).getTime() - Date.now()) / 86400000) : null;

  return (
    <div style={{ padding: 14, borderRadius: 14, background: "var(--panel-2)", marginBottom: 12, opacity: z.done ? 0.7 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700 }}>
            {z.kat && <span style={{ background: "#e0404d", color: "#fff", borderRadius: 6, padding: "1px 6px", fontSize: 11, marginRight: 4 }}>{z.kat}</span>}
            {z.txt}
          </div>
          {z.frist && (
            <div style={{ fontSize: 12, marginTop: 3 }}>
              {daysLeft !== null ? (daysLeft > 0 ? `⏳ Noch ${daysLeft} Tage` : daysLeft === 0 ? "📅 Heute!" : "⌛ Überfällig") : ""} · {fmtDate(z.frist)}
            </div>
          )}
          {/* 500er #357: Motivation sichtbar — gerade bei wenig Fortschritt */}
          {z.warum && !z.done && (
            <div style={{ fontSize: 12, marginTop: 3, fontStyle: "italic", opacity: 0.75 }}>💜 {z.warum}</div>
          )}
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          <button onClick={() => update(updateZielPct(z.id, Math.min(100, pctVal + 10)))}>+10%</button>
          {!z.done && <button onClick={() => update(markZielDone(z.id))} aria-label="Als erledigt markieren" title="Als erledigt markieren">✅</button>}
          {/* 500er #375: archivieren mit Abschluss-Notiz statt löschen */}
          <button data-e2e="ziel-archivieren" aria-label="Archivieren mit Abschluss-Notiz (Learnings)" title="Archivieren mit Abschluss-Notiz (Learnings)"
            onClick={() => {
              const n = window.prompt("Abschluss-Notiz / Learnings (optional):", z.abschlussNotiz ?? "");
              if (n === null) return;
              update(archiviereZiel(z.id, n));
            }}>🗄</button>
          <button onClick={() => onDelete(z.id)} aria-label="Löschen" title="Löschen">✕</button>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
        <span>Fortschritt</span>
        <span style={{ fontWeight: 700 }}>{pctVal}%</span>
      </div>
      <div role="progressbar" aria-valuenow={pctVal} aria-valuemin={0} aria-valuemax={100} aria-label="Ziel-Fortschritt" style={{ background: "#e5e4e7", borderRadius: 99, height: 10 }}>
        <div style={{ background: pctVal >= 100 ? "#22c55e" : "#e0404d", width: `${pctVal}%`, height: 10, borderRadius: 99 }} />
      </div>
      {(z.milestones ?? []).length > 0 && (
        <div style={{ marginTop: 10 }}>
          {(z.milestones ?? []).map((m, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: "1px solid #e5e4e7" }}>
              <input type="checkbox" checked={m.done} onChange={() => update(toggleMilestone(z.id, i))} />
              <span style={{ textDecoration: m.done ? "line-through" : "none", opacity: m.done ? 0.5 : 1, fontSize: 13 }}>{m.txt}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
