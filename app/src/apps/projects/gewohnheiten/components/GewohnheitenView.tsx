import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { fmtDate, iso } from "../../../../utils/date";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { zitatDesTages } from "../../../home/home/services/HomeService";
import { addErinnerung } from "../../erinnerungen/services/ErinnerungenService";
import {
  addGewohnheit,
  bestStreak,
  calcStreak,
  deleteGewohnheit,
  entferneSkipHeute,
  istAktivAm,
  naechsteInKette,
  rate30,
  renameGewohnheit,
  setzeNach,
  skipGrundHeute,
  skipHeute,
  toggleGewohnheit,
  verschiebeGewohnheit,
  weekStats,
  wochentagQuoten,
} from "../services/GewohnheitenService";

const TAGE_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

interface GewohnheitenViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function GewohnheitenView({ showToast }: GewohnheitenViewProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [ico, setIco] = useState("");
  const [tage, setTage] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]); // 500er #352

  // Altdaten-Schutz: fehlt checks, mit leerem Array anzeigen (Mutationen laufen
  // ohnehin per id über den Service, der die echte DB heilt).
  const gwh = (db.gewohnheiten || []).map((g) => (g.checks ? g : { ...g, checks: [] }));
  const today = iso(new Date());
  // Heute-Zählung nur über heute aktive Gewohnheiten (#352)
  const heuteAktive = gwh.filter((g) => istAktivAm(g));
  const done = heuteAktive.filter((g) => g.checks.includes(today)).length;
  const pct = heuteAktive.length ? Math.round((done / heuteAktive.length) * 100) : 0;
  const topStreak = gwh.length ? Math.max(0, ...gwh.map((g) => calcStreak(g))) : 0;
  const stats = weekStats(gwh);
  // Gewohnheits-Stapeln (500er #353): „nach X folgt Y"-Hinweise für heute
  const kette = naechsteInKette(gwh);

  // 500er #353: Nachfolger per nummerierter Auswahl setzen (kompakt, kein Extra-Dialog)
  function handleKette(id: string) {
    const andere = gwh.filter((x) => x.id !== id);
    if (!andere.length) { showToast("Dafür braucht es mindestens zwei Gewohnheiten."); return; }
    const liste = andere.map((x, i) => `${i + 1} = ${x.ico} ${x.name}`).join("\n");
    const input = window.prompt(`Nach welcher Gewohnheit folgt diese? (0 = keine Kette)\n${liste}`, "0");
    if (input === null) return;
    const n = parseInt(input, 10);
    update(setzeNach(id, n >= 1 && n <= andere.length ? andere[n - 1].id : null));
  }

  function handleAdd() {
    if (!name) {
      showToast("Bitte Namen eingeben.");
      return;
    }
    if (tage.length === 0) {
      showToast("Mindestens einen Wochentag wählen.");
      return;
    }
    update(addGewohnheit(name, ico, tage));
    setName("");
    setIco("");
    setTage([0, 1, 2, 3, 4, 5, 6]);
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
            Heute: {done}/{heuteAktive.length} erledigt
          </strong>
          <span>{pct}%</span>
        </div>
        <div style={{ background: "#e5e4e7", borderRadius: 99, height: 8 }}>
          <div style={{ background: "#962fbf", width: `${pct}%`, height: 8, borderRadius: 99 }} />
        </div>
        {pct === 100 && gwh.length > 0 && (
          <div style={{ textAlign: "center", fontSize: 20, marginTop: 8 }}>🎉 Alle erledigt! Super gemacht!</div>
        )}
        {kette.length > 0 && (
          <div style={{ marginTop: 8, fontSize: 12.5, color: "#34d399" }} data-e2e="ketten-hinweis">
            🔗 Als Nächstes dran: {kette.map((k) => `${k.g.ico} ${k.g.name} (nach ${k.nach.name})`).join(" · ")}
          </div>
        )}
        {/* Streak-Gefahr-Wecker (500er #366, opt-in): abends 20 Uhr erinnern */}
        {gwh.length > 0 && (
          <button
            style={{ fontSize: 12, marginTop: 8 }}
            title="Tägliche Erinnerung um 20:00, falls abends noch Gewohnheiten offen sind"
            onClick={() => {
              update(addErinnerung("🔥 Streak-Gefahr: Gewohnheiten heute schon abgehakt?", today, "20:00", "taeglich"));
              showToast("⏰ Abend-Erinnerung (täglich 20:00) angelegt.");
            }}
          >⏰ Abend-Wecker (20:00)</button>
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
        {/* 500er #352: aktive Wochentage — alle an = tägliche Gewohnheit */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10, alignItems: "center" }}>
          <span style={{ fontSize: 12, opacity: 0.65 }}>An diesen Tagen:</span>
          {[1, 2, 3, 4, 5, 6, 0].map((t) => (
            <button key={t} className="wow-chip" aria-pressed={tage.includes(t)} data-e2e={`tag-${t}`}
              onClick={() => setTage((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))}
              style={{ cursor: "pointer", fontSize: 12, ...(tage.includes(t) ? { outline: "2px solid #34d399", fontWeight: 700 } : { opacity: 0.55 }) }}>
              {TAGE_KURZ[t]}
            </button>
          ))}
          {tage.length < 7 && <span style={{ fontSize: 11, opacity: 0.55 }}>freie Tage brechen die Serie nicht</span>}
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
            const heuteFrei = !istAktivAm(g);
            const skipGrund = skipGrundHeute(g);
            const quoten = wochentagQuoten(g);
            const nach = g.nachId ? gwh.find((x) => x.id === g.nachId) : null;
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
                {(g.tage?.length ?? 0) > 0 && (
                  <div style={{ fontSize: 10, opacity: 0.7 }} data-e2e="tage-label">
                    📅 {[1, 2, 3, 4, 5, 6, 0].filter((t) => g.tage?.includes(t)).map((t) => TAGE_KURZ[t]).join(" ")}
                    {heuteFrei && <span style={{ color: "#34d399" }}> · heute frei</span>}
                  </div>
                )}
                <div style={{ fontSize: 24 }}>{skipGrund && !checked ? "🤒" : heuteFrei && !checked ? "💤" : checked ? "✅" : "⬜"}</div>
                {skipGrund && !checked && (
                  <div style={{ fontSize: 10, color: "#e8b339" }} data-e2e="skip-label">⏭ heute pausiert ({skipGrund})</div>
                )}
                <div>🔥 {streak} Tage</div>
                <div style={{ fontSize: 11 }}>
                  {rate30(g)}% (30T) · {g.checks.length}× ges.
                </div>
                <div style={{ fontSize: 10 }}>🏆 Best: {bestStreak(g)} Tage</div>
                {/* Habit-Insights (500er #371): stärkster/schwächster Wochentag (8 Wochen) */}
                {quoten.length >= 2 && quoten[0].pct !== quoten[quoten.length - 1].pct && (
                  <div style={{ fontSize: 10, opacity: 0.75 }} data-e2e="insight-label">
                    📊 Stark: {TAGE_KURZ[quoten[0].tag]} ({quoten[0].pct}%) · Schwach: {TAGE_KURZ[quoten[quoten.length - 1].tag]} ({quoten[quoten.length - 1].pct}%)
                  </div>
                )}
                {nach && <div style={{ fontSize: 10, opacity: 0.7 }}>🔗 nach {nach.ico} {nach.name}</div>}
                {lastCheck && <div style={{ fontSize: 9 }}>📅 {fmtDate(lastCheck)}</div>}
                <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 6 }}>
                  {/* 500er #370: Reihenfolge (stabile Sortierung — wirkt innerhalb offen/erledigt) */}
                  <button aria-label="Nach vorn" data-e2e="gwh-hoch"
                    onClick={(e) => { e.stopPropagation(); update(verschiebeGewohnheit(g.id, -1)); }}>↑</button>
                  <button aria-label="Nach hinten"
                    onClick={(e) => { e.stopPropagation(); update(verschiebeGewohnheit(g.id, 1)); }}>↓</button>
                  {/* Skip-Grund (500er #354): Serie fair pausieren */}
                  {!checked && !heuteFrei && (
                    <button
                      title={skipGrund ? "Pause für heute zurücknehmen" : "Heute aussetzen (krank/Reise) — Serie bleibt"}
                      data-e2e="gwh-skip"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (skipGrund) { update(entferneSkipHeute(g.id)); return; }
                        const grund = window.prompt("Grund fürs Aussetzen (z. B. krank, Reise):", "krank");
                        if (grund === null) return;
                        update(skipHeute(g.id, grund));
                        showToast(`⏭ "${g.name}" heute pausiert — die Serie bleibt.`);
                      }}
                    >
                      {skipGrund ? "↩" : "⏭"}
                    </button>
                  )}
                  <button
                    title="Kette: nach welcher Gewohnheit folgt diese?"
                    onClick={(e) => { e.stopPropagation(); handleKette(g.id); }}
                  >
                    🔗
                  </button>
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
