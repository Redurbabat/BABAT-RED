import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { TiltCard } from "../../../components/wow/TiltCard";
import { fmtDate } from "../../../utils/date";
import { neueNotiz } from "../../brain/wissen/services/WissenService";
import {
  xpAufschluesselung, quartalsBericht, verfuegbareXp,
  leseBelohnungen, addBelohnung, loescheBelohnung, loeseBelohnungEin,
} from "./MissionService";

/* ============================================================
 * 🏆 Missionen-Extras (500er #358/#359/#365) — eigene Datei, damit
 * RedMissionen unter der 500-Zeilen-Grenze bleibt (REGEL 3).
 * ============================================================ */

/** 📊 XP-Herkunft (500er #358): Claims je Missions-Quelle. */
export function XpHerkunft() {
  const [db] = useDB();
  const quellen = xpAufschluesselung(db);
  if (!quellen.length) return null;
  const max = Math.max(1, ...quellen.map((q) => q.anzahl));
  return (
    <TiltCard intensity={5} glow={false} style={{ marginTop: 20 }}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>📊 Woher kamen die Punkte</h3>
      {quellen.slice(0, 8).map((q) => (
        <div key={q.id} style={{ marginBottom: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
            <span>{q.ico} {q.titel}</span>
            <span style={{ opacity: 0.7 }}>{q.anzahl}× eingesammelt</span>
          </div>
          <div style={{ height: 5, borderRadius: 99, background: "rgba(255,255,255,0.08)" }}>
            <div style={{ height: 5, width: `${(q.anzahl / max) * 100}%`, background: "#f59f00", borderRadius: 99, opacity: 0.85 }} />
          </div>
        </div>
      ))}
      <div style={{ fontSize: 11, color: "var(--wow-muted)", marginTop: 6 }}>
        Anzahl je Mission — die XP-Werte einzelner Tage werden nicht historisiert.
      </div>
    </TiltCard>
  );
}

/** 📅 Quartals-Season mit Abschlussbericht (500er #359). */
export function QuartalsSeason({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const q = quartalsBericht(db);
  return (
    <TiltCard intensity={5} glow={false} style={{ marginTop: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 26 }}>🏁</span>
        <div style={{ flex: 1 }}>
          <strong style={{ fontSize: 15 }}>{q.name}</strong>
          <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>
            {q.xp} XP · {q.aktiveTage} aktive Tage
            {q.topQuelle ? ` · stärkste Quelle: ${q.topQuelle.ico} ${q.topQuelle.titel}` : ""} · endet {fmtDate(q.endetAm)}
          </p>
        </div>
        <button
          className="wow-chip"
          title="Season-Stand als Notiz ins Brain schreiben (Abschlussbericht)"
          onClick={() => {
            const { mutator } = neueNotiz(
              `🏁 ${q.name} — Bericht`,
              "inbox",
              `#season\n\n**${q.name}**\n\n- XP: ${q.xp}\n- Aktive Tage: ${q.aktiveTage}\n${q.topQuelle ? `- Stärkste Quelle: ${q.topQuelle.ico} ${q.topQuelle.titel} (${q.topQuelle.anzahl}×)\n` : ""}- Stand: ${fmtDate(q.endetAm)}\n\nWas lief gut, was kommt nächste Season dran?\n- `,
            );
            update(mutator);
            showToast("🏁 Season-Bericht als Notiz erstellt (Brain → Inbox).");
          }}
        >📄 Bericht</button>
      </div>
    </TiltCard>
  );
}

/** 🎁 Belohnungs-Regal (500er #365): eigene Belohnungen für XP einlösen. */
export function BelohnungsRegal({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const [kosten, setKosten] = useState("50");
  const belohnungen = leseBelohnungen(db);
  const guthaben = verfuegbareXp(db);

  return (
    <TiltCard intensity={5} glow={false} style={{ marginTop: 20 }}>
      <h3 className="wow-section-title" style={{ margin: "0 0 4px" }}>🎁 Belohnungs-Regal</h3>
      <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "0 0 10px" }}>
        Definiere eigene Belohnungen und löse sie mit XP-Guthaben ein — Guthaben: <strong style={{ color: "#f59f00" }}>{guthaben} XP</strong> (dein Level bleibt).
      </p>
      {belohnungen.map((b) => (
        <div key={b.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 0", fontSize: 13 }}>
          <span style={{ flex: 1 }}>{b.titel}{b.zuletzt ? <span style={{ fontSize: 11, opacity: 0.5 }}> · zuletzt {fmtDate(b.zuletzt)}</span> : ""}</span>
          <button
            className="wow-chip"
            disabled={guthaben < b.kostenXp}
            style={guthaben < b.kostenXp ? { opacity: 0.4 } : undefined}
            onClick={() => { update(loeseBelohnungEin(b.id)); showToast(`🎁 „${b.titel}" eingelöst — gönn dir!`); }}
          >Einlösen ({b.kostenXp} XP)</button>
          <button onClick={() => update(loescheBelohnung(b.id))} aria-label="Belohnung löschen" style={{ fontSize: 11 }}>✕</button>
        </div>
      ))}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
        <input placeholder="Belohnung (z. B. Kino-Abend)" value={titel} onChange={(e) => setTitel(e.target.value)} style={{ flex: 1, minWidth: 150 }} />
        <input type="number" min="1" value={kosten} onChange={(e) => setKosten(e.target.value)} style={{ width: 80 }} aria-label="Kosten in XP" />
        <button className="wow-chip" onClick={() => {
          if (!titel.trim() || !(parseInt(kosten) > 0)) { showToast("Titel und XP-Kosten angeben."); return; }
          update(addBelohnung(titel, parseInt(kosten)));
          setTitel("");
        }}>＋</button>
      </div>
    </TiltCard>
  );
}
