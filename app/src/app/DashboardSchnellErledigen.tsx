import { useDB } from "../hooks/useDB";
import { TiltCard } from "../components/wow/TiltCard";
import type { TabId } from "./redOsSpaces";
import { addWasser } from "../apps/health/gesundheit/services/GesundheitService";
import { WASSER_ZIEL_ML } from "../apps/health/gesundheit/services/GesundheitKonstanten";
import { toggleGewohnheit, istAktivAm } from "../apps/projects/gewohnheiten/services/GewohnheitenService";
import { iso } from "../utils/date";

/* ============================================================
 * ⚡ DashboardSchnellErledigen (50-Funktionen Welle 6) — Ein-Klick-Aktionen
 * direkt vom Dashboard: Wasser tracken, heute fällige Gewohnheiten abhaken,
 * die oberste offene Aufgabe erledigen. Echte Mutationen, kein Verlassen des
 * Dashboards. Blendet sich aus, wenn es nichts Schnelles zu tun gibt.
 * ============================================================ */

export function DashboardSchnellErledigen({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const heute = iso(new Date());
  const jetzt = new Date();

  // Heute fällige, noch offene Gewohnheiten
  const offeneHabits = (db.gewohnheiten ?? []).filter(
    (g) => istAktivAm(g, jetzt) && !(g.checks ?? []).includes(heute),
  );
  const topTodo = (db.todos ?? []).find((t) => !t.done);
  const wasserHeute = (db.gesundheit?.wasser ?? []).filter((w) => w.date === heute).reduce((s, w) => s + w.ml, 0);

  // Nichts zu tun? Sektion ausblenden.
  if (!offeneHabits.length && !topTodo && wasserHeute >= WASSER_ZIEL_ML) return null;

  return (
    <TiltCard intensity={4} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>⚡ Schnell erledigen</h3>

      {/* 💧 Wasser */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: offeneHabits.length || topTodo ? 14 : 0 }}>
        <span style={{ fontSize: 13, color: "var(--wow-muted)", minWidth: 92 }}>💧 {wasserHeute} ml heute</span>
        <button className="wow-chip" onClick={() => update(addWasser(250))} aria-label="250 Milliliter Wasser eintragen">+250 ml</button>
        <button className="wow-chip" onClick={() => update(addWasser(500))} aria-label="500 Milliliter Wasser eintragen">+500 ml</button>
      </div>

      {/* ✅ Heute fällige Gewohnheiten */}
      {offeneHabits.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: topTodo ? 14 : 0 }}>
          {offeneHabits.slice(0, 5).map((g) => (
            <button
              key={g.id}
              className="wow-row tappable"
              style={{ borderRadius: 12 }}
              onClick={() => update(toggleGewohnheit(g.id))}
              aria-label={`${g.name} für heute abhaken`}
            >
              <span className="wow-row-ico" style={{ fontSize: 18 }}>⬜</span>
              <span className="wow-row-text"><strong>{g.ico || "✅"} {g.name}</strong><small>Tippen zum Abhaken</small></span>
            </button>
          ))}
          {offeneHabits.length > 5 && (
            <button className="wow-chip" onClick={() => onNavigate("gewohnheiten")} style={{ alignSelf: "flex-start" }}>
              +{offeneHabits.length - 5} weitere in Gewohnheiten
            </button>
          )}
        </div>
      )}

      {/* 🎯 Oberste offene Aufgabe */}
      {topTodo && (
        <button
          className="wow-row tappable"
          style={{ borderRadius: 12, width: "100%" }}
          onClick={() => update((d) => { const t = (d.todos ?? []).find((x) => x.id === topTodo.id); if (t) t.done = true; })}
          aria-label={`Aufgabe „${topTodo.text}" erledigen`}
        >
          <span className="wow-row-ico" style={{ fontSize: 18 }}>{topTodo.prio === "hoch" ? "🔴" : topTodo.prio === "mittel" ? "🟡" : "⚪"}</span>
          <span className="wow-row-text"><strong>{topTodo.text}</strong><small>Erledigen ✓</small></span>
        </button>
      )}
    </TiltCard>
  );
}
