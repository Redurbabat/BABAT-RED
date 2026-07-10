import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { fmtDate } from "../../../../utils/date";
import { addZiel, archiviereZiel, deleteZiel, markZielDone, reaktiviereZiel, toggleMilestone, updateZielPct } from "../services/ZieleService";
import { addErinnerung } from "../../erinnerungen/services/ErinnerungenService";
import { baueRoute } from "../../../home/lifegps/services/LifeGpsService";
import { iso } from "../../../../utils/date";

interface ZieleViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function ZieleView({ showToast }: ZieleViewProps) {
  const [db, update] = useDB();
  const [txt, setTxt] = useState("");
  const [kat, setKat] = useState("");
  const [frist, setFrist] = useState("");
  const [pct, setPct] = useState("0");
  const [milestonesText, setMilestonesText] = useState("");
  const [warum, setWarum] = useState(""); // 500er #357

  const [zeigeArchiv, setZeigeArchiv] = useState(false);
  const ziele = db.ziele;
  const aktiv = ziele.filter((z) => !z.done && !z.archiviert);
  const done = ziele.filter((z) => z.done && !z.archiviert);
  const archiv = ziele.filter((z) => z.archiviert);
  // Ziel ↔ Life GPS (500er #369): Top-3-Etappen der Route markieren die Ziele,
  // die gerade „einzahlen" — rein abgeleitet aus baueRoute (home/lifegps).
  const gpsTop = new Set(
    baueRoute(db).etappen.slice(0, 3).filter((e) => e.id.startsWith("ziel_")).map((e) => e.id.slice(5))
  );

  // 500er #375: Archivieren mit Abschluss-Notiz (Learnings)
  function handleArchiv(id: string, txt: string) {
    const learnings = window.prompt(`"${txt}" archivieren — was nimmst du mit? (Learnings, optional)`, "");
    if (learnings === null) return;
    update(archiviereZiel(id, learnings));
    showToast("📦 Ziel archiviert.");
  }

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
      <AuroraBackground accent="#38bdf8" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Projects</p>
          <h1 style={{ margin: 0 }}>🎯 Jahresziele {new Date().getFullYear()}</h1>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Neues Ziel</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input placeholder="z.B. 10 kg abnehmen" value={txt} onChange={(e) => setTxt(e.target.value)} />
          <input placeholder="Kategorie" value={kat} onChange={(e) => setKat(e.target.value)} style={{ maxWidth: 150 }} />
          <input type="date" value={frist} onChange={(e) => setFrist(e.target.value)} />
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

      {aktiv.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <h3 style={{ margin: 0 }}>🚀 Aktive Ziele ({aktiv.length})</h3>
            {/* Monatliche Fortschritts-Erinnerung (500er #355, opt-in) */}
            <button
              style={{ fontSize: 12 }}
              title="Erinnerung in 30 Tagen: Ziel-Fortschritte aktualisieren"
              onClick={() => {
                const inMonat = new Date();
                inMonat.setDate(inMonat.getDate() + 30);
                update(addErinnerung("🎯 Ziele-Check: Fortschritte aktualisieren (monatliches Ritual)", iso(inMonat), "18:00", "einmal"));
                showToast("⏰ Erinnerung in 30 Tagen angelegt.");
              }}
            >⏰ Monats-Check erinnern</button>
          </div>
          {aktiv.map((z) => (
            <ZielCard key={z.id} z={z} update={update} onDelete={handleDelete} gpsTop={gpsTop.has(z.id)} onMilestone={(txt) => showToast(`🎉✨ Meilenstein erreicht: „${txt}" — landet im Wochenfilm!`)} />
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, opacity: 0.8 }}>
          <h3 style={{ marginTop: 0 }}>🏆 Erreicht ({done.length})</h3>
          {done.map((z) => (
            <ZielCard key={z.id} z={z} update={update} onDelete={handleDelete} onArchiv={handleArchiv} />
          ))}
        </div>
      )}

      {archiv.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, opacity: 0.7 }}>
          <button onClick={() => setZeigeArchiv(!zeigeArchiv)} style={{ fontSize: 13 }}>
            {zeigeArchiv ? "▾" : "▸"} 📦 Archiv ({archiv.length})
          </button>
          {zeigeArchiv && archiv.map((z) => (
            <div key={z.id} style={{ padding: "8px 0", borderBottom: "1px solid #e5e4e7", fontSize: 13 }}>
              <strong>{z.txt}</strong>{z.kat ? ` · ${z.kat}` : ""}
              {z.learnings && <div style={{ fontSize: 12, fontStyle: "italic", opacity: 0.8 }}>💡 {z.learnings}</div>}
              <button style={{ fontSize: 11, marginTop: 4 }} onClick={() => update(reaktiviereZiel(z.id))}>↩ Zurückholen</button>
            </div>
          ))}
        </div>
      )}

      {ziele.length === 0 && <p>Noch keine Jahresziele. Setze dir Ziele für dieses Jahr.</p>}
    </div>
  );
}

function ZielCard({
  z,
  update,
  onDelete,
  onArchiv,
  gpsTop,
  onMilestone,
}: {
  z: import("../../../../database/schema").Ziel;
  update: ReturnType<typeof useDB>[1];
  onDelete: (id: string) => void;
  onArchiv?: (id: string, txt: string) => void;
  /** 500er #369: Ziel ist gerade Top-Etappe im Life GPS. */
  gpsTop?: boolean;
  /** 500er #356: Feedback beim Erreichen eines Meilensteins. */
  onMilestone?: (txt: string) => void;
}) {
  const pctVal = Math.min(100, z.pct || 0);
  const daysLeft = z.frist ? Math.round((new Date(z.frist).getTime() - Date.now()) / 86400000) : null;

  return (
    <div style={{ padding: 14, borderRadius: 14, background: "var(--panel-2)", marginBottom: 12, opacity: z.done ? 0.7 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700 }}>
            {z.kat && <span style={{ background: "#962fbf", color: "#fff", borderRadius: 6, padding: "1px 6px", fontSize: 11, marginRight: 4 }}>{z.kat}</span>}
            {z.txt}
            {gpsTop && (
              <span style={{ fontSize: 10, color: "#38bdf8", marginLeft: 6 }} title="Dieses Ziel ist gerade eine Top-Etappe deiner Life-GPS-Route" data-e2e="gps-chip">
                🧭 Life-GPS-Etappe
              </span>
            )}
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
          {!z.done && <button onClick={() => update(markZielDone(z.id))}>✅</button>}
          {/* 500er #375: erreichte Ziele mit Learnings wegräumen */}
          {z.done && onArchiv && (
            <button onClick={() => onArchiv(z.id, z.txt)} title="Mit Abschluss-Notiz archivieren">📦</button>
          )}
          <button onClick={() => onDelete(z.id)}>✕</button>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
        <span>Fortschritt</span>
        <span style={{ fontWeight: 700 }}>{pctVal}%</span>
      </div>
      <div style={{ background: "#e5e4e7", borderRadius: 99, height: 10 }}>
        <div style={{ background: pctVal >= 100 ? "#22c55e" : "#962fbf", width: `${pctVal}%`, height: 10, borderRadius: 99 }} />
      </div>
      {(z.milestones ?? []).length > 0 && (
        <div style={{ marginTop: 10 }}>
          {(z.milestones ?? []).map((m, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: "1px solid #e5e4e7" }}>
              <input type="checkbox" checked={m.done} onChange={() => {
                const wirdErreicht = !m.done;
                update(toggleMilestone(z.id, i));
                if (wirdErreicht) onMilestone?.(m.txt);
              }} />
              <span style={{ textDecoration: m.done ? "line-through" : "none", opacity: m.done ? 0.5 : 1, fontSize: 13 }}>{m.txt}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
