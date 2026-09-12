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
  entferneSkip,
  istAktivAm,
  istGeskippt,
  rate30,
  renameGewohnheit,
  setzeSkip,
  toggleGewohnheit,
  verschiebeGewohnheit,
  weekStats,
} from "../services/GewohnheitenService";
import { addErinnerung } from "../../erinnerungen/services/ErinnerungenService";
import { SammlungAnsicht } from "../../datenbank/SammlungAnsicht";
import { findeSammlung } from "../../datenbank/services/collections";
import { GewohnheitenTabelle } from "./GewohnheitenTabelle";

const TAGE_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
type GwhAnsicht = "karten" | "statistik" | "datenbank";
const GWH_ANSICHT_KEY = "redOs.gewohnheitenAnsicht";

function ladeGwhAnsicht(): GwhAnsicht {
  try {
    const gespeichert = localStorage.getItem(GWH_ANSICHT_KEY);
    if (gespeichert === "statistik" || gespeichert === "datenbank") return gespeichert;
  } catch {
    // Lokaler Speicher kann im privaten Browsermodus gesperrt sein.
  }
  return "karten";
}

interface GewohnheitenViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function GewohnheitenView({ showToast }: GewohnheitenViewProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [ico, setIco] = useState("");
  const [tage, setTage] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]); // 500er #352
  const [ansicht, setAnsicht] = useState<GwhAnsicht>(ladeGwhAnsicht);
  const gwhSammlung = findeSammlung("gewohnheiten");

  function waehleAnsicht(naechsteAnsicht: GwhAnsicht) {
    setAnsicht(naechsteAnsicht);
    try {
      localStorage.setItem(GWH_ANSICHT_KEY, naechsteAnsicht);
    } catch {
      // Die Ansicht funktioniert auch ohne persistente Browser-Einstellungen.
    }
  }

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
            Heute: {done}/{gwh.length} erledigt
          </strong>
          <span>{pct}%</span>
        </div>
        <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Gewohnheiten-Fortschritt" style={{ background: "#e5e4e7", borderRadius: 99, height: 8 }}>
          <div style={{ background: "#e0404d", width: `${pct}%`, height: 8, borderRadius: 99 }} />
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
                      background: d.pct >= 100 ? "#22c55e" : d.pct >= 50 ? "#e0404d" : "#e5e4e7",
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
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <strong>{gwh.length} Gewohnheiten</strong>
          <span>
            · {done} heute erledigt · 🔥 Top-Streak: {topStreak} Tage
          </span>
          {/* 500er #366: Streak-Gefahr-Hinweis abends — opt-in übers Erinnerungs-System */}
          <button data-e2e="streak-erinnerung" style={{ fontSize: 12 }}
            onClick={() => {
              if (db.erinnerungen.some((e) => !e.erledigt && e.text.includes("Gewohnheiten offen"))) {
                showToast("⏰ Abend-Erinnerung existiert schon.");
                return;
              }
              update(addErinnerung("🔥 Streak-Check: noch Gewohnheiten offen?", today, "20:00", "taeglich"));
              showToast("⏰ Täglicher Streak-Check um 20:00 angelegt.");
            }}>
            ⏰ 20-Uhr-Streak-Check
          </button>
        </div>
      )}

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Neue Gewohnheit</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="z.B. Sport, Wasser trinken"
            aria-label="Gewohnheit"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <input placeholder="🏃" aria-label="Emoji" maxLength={4} value={ico} onChange={(e) => setIco(e.target.value)} style={{ maxWidth: 60 }} />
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

      {gwh.length > 0 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 2, flexWrap: "wrap" }} role="group" aria-label="Gewohnheiten-Ansicht wählen">
          <button className={`wow-chip${ansicht === "karten" ? " active" : ""}`} aria-pressed={ansicht === "karten"} onClick={() => waehleAnsicht("karten")} title="Karten zum täglichen Abhaken">🗂 Karten</button>
          <button className={`wow-chip${ansicht === "statistik" ? " active" : ""}`} aria-pressed={ansicht === "statistik"} onClick={() => waehleAnsicht("statistik")} title="Streaks und 30-Tage-Quote">▤ Statistik</button>
          <button className={`wow-chip${ansicht === "datenbank" ? " active" : ""}`} aria-pressed={ansicht === "datenbank"} onClick={() => waehleAnsicht("datenbank")} title="Sortierbare RED-Datenbankansicht">▦ Datenbank</button>
        </div>
      )}

      {ansicht === "statistik" && <GewohnheitenTabelle gwh={gwh} heute={today} />}
      {ansicht === "datenbank" && gwhSammlung && <SammlungAnsicht sammlung={gwhSammlung} showToast={showToast} />}
      {ansicht === "karten" && (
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
                    {heuteFrei && <span style={{ color: "var(--red-ink-gut)" }}> · heute frei</span>}
                  </div>
                )}
                <div style={{ fontSize: 24 }}>{istGeskippt(g, today) ? "⏭" : heuteFrei && !checked ? "💤" : checked ? "✅" : "⬜"}</div>
                {/* 500er #354: heute bewusst überspringen — Streak bleibt fair */}
                {!checked && !heuteFrei && !istGeskippt(g, today) && (
                  <select defaultValue="" data-e2e="skip-grund" aria-label="Heute überspringen"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      e.stopPropagation();
                      if (!e.target.value) return;
                      update(setzeSkip(g.id, today, e.target.value));
                      showToast(`⏭ „${g.name}" heute übersprungen (${e.target.value}) — Streak bleibt.`);
                    }}
                    style={{ fontSize: 10, marginBottom: 4 }}>
                    <option value="">⏭ heute überspringen…</option>
                    <option value="krank">🤒 krank</option>
                    <option value="reise">✈️ Reise</option>
                    <option value="frei">🌴 bewusst frei</option>
                  </select>
                )}
                {istGeskippt(g, today) && (
                  <div style={{ fontSize: 10, opacity: 0.75 }} data-e2e="skip-label">
                    übersprungen ({g.skips?.find((s) => s.datum === today)?.grund})
                    <button style={{ fontSize: 9, marginLeft: 4 }} aria-label="Skip zurücknehmen" title="Skip zurücknehmen"
                      onClick={(e) => { e.stopPropagation(); update(entferneSkip(g.id, today)); }}>↩</button>
                  </div>
                )}
                <div>🔥 {streak} Tage</div>
                <div style={{ fontSize: 11 }}>
                  {rate30(g)}% (30T) · {g.checks.length}× ges.
                </div>
                <div style={{ fontSize: 10 }}>🏆 Best: {bestStreak(g)} Tage</div>
                {lastCheck && <div style={{ fontSize: 9 }}>📅 {fmtDate(lastCheck)}</div>}
                <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 6 }}>
                  {/* 500er #370: Reihenfolge (stabile Sortierung — wirkt innerhalb offen/erledigt) */}
                  <button aria-label="Nach vorn" title="Nach vorn" data-e2e="gwh-hoch"
                    onClick={(e) => { e.stopPropagation(); update(verschiebeGewohnheit(g.id, -1)); }}>↑</button>
                  <button aria-label="Nach hinten" title="Nach hinten"
                    onClick={(e) => { e.stopPropagation(); update(verschiebeGewohnheit(g.id, 1)); }}>↓</button>
                  <button aria-label="Umbenennen" title="Umbenennen"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRename(g.id, g.name);
                    }}
                  >
                    ✏️
                  </button>
                  <button aria-label="Löschen" title="Löschen"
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
      )}
    </div>
  );
}
