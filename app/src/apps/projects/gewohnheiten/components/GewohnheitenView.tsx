import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { fmtDate, iso } from "../../../../utils/date";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { zitatDesTages } from "../../../home/home/services/HomeService";
import {
  addGewohnheit,
  bestStreak,
  calcStreak,
  deleteGewohnheit,
  rate30,
  renameGewohnheit,
  toggleGewohnheit,
  weekStats,
} from "../services/GewohnheitenService";

interface GewohnheitenViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function GewohnheitenView({ showToast }: GewohnheitenViewProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [ico, setIco] = useState("");

  // Altdaten-Schutz: fehlt checks, mit leerem Array anzeigen (Mutationen laufen
  // ohnehin per id über den Service, der die echte DB heilt).
  const gwh = (db.gewohnheiten || []).map((g) => (g.checks ? g : { ...g, checks: [] }));
  const today = iso(new Date());
  const done = gwh.filter((g) => g.checks.includes(today)).length;
  const pct = gwh.length ? Math.round((done / gwh.length) * 100) : 0;
  const topStreak = gwh.length ? Math.max(0, ...gwh.map((g) => calcStreak(g))) : 0;
  const stats = weekStats(gwh);

  function handleAdd() {
    if (!name) {
      showToast("Bitte Namen eingeben.");
      return;
    }
    update(addGewohnheit(name, ico));
    setName("");
    setIco("");
  }

  function handleToggle(id: string) {
    const g = gwh.find((x) => x.id === id);
    const warAbgehakt = !!g?.checks.includes(today);
    let meilenstein = false;
    update(toggleGewohnheit(id, (streak, gName) => { meilenstein = true; showToast(`🔥 ${streak} Tage Streak – "${gName}"! Weiter so!`); }));
    // 500er #372/#373: klares Feedback — Rückgängig-Hinweis bzw. dezentes Tageszitat
    if (warAbgehakt) showToast(`↩️ „${g?.name}" für heute wieder offen.`);
    else if (!meilenstein) showToast(`✅ ${g?.name} — „${zitatDesTages()}“`);
  }

  function handleDelete(id: string) {
    if (!window.confirm("Gewohnheit löschen?")) return;
    update(deleteGewohnheit(id));
  }

  function handleRename(id: string, currentName: string) {
    const n = window.prompt("Neuer Name:", currentName);
    if (n) update(renameGewohnheit(id, n));
  }

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#34d399" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Health · Habits</p>
          <h1>🏅 Gewohnheiten</h1>
          <p>Tägliche Routinen mit Serien (Streaks) und 30-Tage-Quote.</p>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <strong>
            Heute: {done}/{gwh.length} erledigt
          </strong>
          <span>{pct}%</span>
        </div>
        <div style={{ background: "#e5e4e7", borderRadius: 99, height: 8 }}>
          <div style={{ background: "#962fbf", width: `${pct}%`, height: 8, borderRadius: 99 }} />
        </div>
        {pct === 100 && gwh.length > 0 && (
          <div style={{ textAlign: "center", fontSize: 20, marginTop: 8 }}>🎉 Alle erledigt! Super gemacht!</div>
        )}
      </div>

      {gwh.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>📊 Diese Woche</h3>
          <div style={{ display: "flex", gap: 4, justifyContent: "space-around" }}>
            {stats.map((d) => (
              <div key={d.ds} style={{ textAlign: "center", flex: 1 }}>
                <div style={{ height: 40, display: "flex", alignItems: "flex-end", justifyContent: "center", marginBottom: 4 }}>
                  <div
                    style={{
                      width: 20,
                      background: d.pct >= 100 ? "#22c55e" : d.pct >= 50 ? "#962fbf" : "#e5e4e7",
                      borderRadius: "4px 4px 0 0",
                      height: Math.max(3, d.pct * 0.4),
                    }}
                  />
                </div>
                <div style={{ fontSize: 9 }}>{d.day}</div>
                <div style={{ fontSize: 10, fontWeight: 700 }}>{d.pct}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {gwh.length > 0 && (
        <div style={{ display: "flex", gap: 8 }}>
          <strong>{gwh.length} Gewohnheiten</strong>
          <span>
            · {done} heute erledigt · 🔥 Top-Streak: {topStreak} Tage
          </span>
        </div>
      )}

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Neue Gewohnheit</h3>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="z.B. Sport, Wasser trinken"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <input placeholder="🏃" maxLength={4} value={ico} onChange={(e) => setIco(e.target.value)} style={{ maxWidth: 60 }} />
          <button onClick={handleAdd}>＋ Hinzufügen</button>
        </div>
      </div>

      {gwh.length === 0 && <p>Noch keine Gewohnheiten. Starte mit einer kleinen Gewohnheit.</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
        {[...gwh]
          .sort((a, b) => {
            const ac = a.checks.includes(today) ? 1 : 0;
            const bc = b.checks.includes(today) ? 1 : 0;
            return ac - bc;
          })
          .map((g) => {
            const checked = g.checks.includes(today);
            const streak = calcStreak(g);
            const lastCheck = [...g.checks].sort().slice(-1)[0];
            return (
              <div
                key={g.id}
                style={{
                  border: `2px solid ${checked ? "#22c55e" : "#e5e4e7"}`,
                  borderRadius: 16,
                  padding: 12,
                  textAlign: "center",
                  cursor: "pointer",
                }}
                onClick={() => handleToggle(g.id)}
              >
                <div style={{ fontSize: 24 }}>{g.ico}</div>
                <div style={{ fontWeight: 700, margin: "6px 0" }}>{g.name}</div>
                <div style={{ fontSize: 24 }}>{checked ? "✅" : "⬜"}</div>
                <div>🔥 {streak} Tage</div>
                <div style={{ fontSize: 11 }}>
                  {rate30(g)}% (30T) · {g.checks.length}× ges.
                </div>
                <div style={{ fontSize: 10 }}>🏆 Best: {bestStreak(g)} Tage</div>
                {lastCheck && <div style={{ fontSize: 9 }}>📅 {fmtDate(lastCheck)}</div>}
                <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 6 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRename(g.id, g.name);
                    }}
                  >
                    ✏️
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(g.id);
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
