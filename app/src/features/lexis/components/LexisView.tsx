import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { useDB } from "../../../hooks/useDB";
import type { useToast } from "../../../hooks/useToast";
import type { LexisNiveau, LexisWort, LexisWortart } from "../../../database/schema";
import { LEXIS_SPRACHEN, lexisSprachMeta } from "../data/lexisSprachen";
import { LEXIKON_KURMANCI, LEXIKON_KURMANCI_ANZAHL } from "../data/lexikonKurmanci";
import {
  addEigenesWort, heutePlan, importiereStarterLexikon, leseLexis, lexisStats,
  setzeAktiveSprache, starterStatus, sucheWoerter,
} from "../services/LexisService";
import { WortSeite } from "./WortSeite";
import { AlphabetTrainer } from "./AlphabetTrainer";
import { LexisTraining } from "./LexisTraining";
import { LexisMemory, LexisQuiz, LexisUebungsStudio } from "./LexisSpiele";
import { ReberChat } from "./ReberChat";
import { KulturBereich } from "./KulturBereich";

/* 📖 RED LEXIS — „Lernen. Verstehen. Denken. Leben."
 * v1: Wörterbuch mit Wortseiten, Hawar-Alphabet, SM-2-Training, eigene
 * Wörter — sprachagnostisch (Registry), Kurmancî als erste Sprache.
 * Stufe 2 bringt den RED-Lexis-Assistenten, Wörter im Universum-Graph, Quiz & Missionen. */

type LexisTab = "woerterbuch" | "alphabet" | "training" | "reber" | "kultur" | "neu";
type TrainModus = "karten" | "quiz" | "memory";

interface LexisViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function LexisView({ showToast }: LexisViewProps) {
  const [db, update] = useDB();
  const [tab, setTab] = useState<LexisTab>("woerterbuch");
  const [suche, setSuche] = useState("");
  const [thema, setThema] = useState<string>("alle");
  const [gewaehlt, setGewaehlt] = useState<LexisWort | null>(null);
  const [trainStart, setTrainStart] = useState<string | null>(null);
  const [trainModus, setTrainModus] = useState<TrainModus>("karten");
  // Formular „eigenes Wort"
  const [neuWort, setNeuWort] = useState("");
  const [neuUebers, setNeuUebers] = useState("");
  const [neuArt, setNeuArt] = useState<LexisWortart>("substantiv");
  const [neuNiveau, setNeuNiveau] = useState<LexisNiveau>("A1");
  const [neuThema, setNeuThema] = useState("");
  const [neuBsp, setNeuBsp] = useState("");
  const [neuBspUe, setNeuBspUe] = useState("");

  // Bewusst ohne useMemo: der Store mutiert Arrays in place.
  const lexis = leseLexis(db);
  const meta = lexisSprachMeta(lexis.aktiv);
  const woerter = lexis.sprachen[lexis.aktiv]?.woerter ?? [];
  const stats = lexisStats(db);
  const starter = starterStatus(db);
  const plan = heutePlan(db);
  const themen = [...new Set(woerter.map((w) => w.thema))];

  const gefiltert = sucheWoerter(
    thema === "alle" ? woerter : woerter.filter((w) => w.thema === thema),
    suche,
  );

  const startTraining = (wortId?: string) => {
    setTrainStart(wortId ?? null);
    setGewaehlt(null);
    setTab("training");
  };

  const wortHinzufuegen = () => {
    if (!neuWort.trim() || !neuUebers.trim()) {
      showToast("Wort und Übersetzung ausfüllen.");
      return;
    }
    if (woerter.some((w) => w.wort.trim().toLowerCase() === neuWort.trim().toLowerCase())) {
      showToast(`„${neuWort.trim()}" gibt es schon im Wörterbuch.`);
      return;
    }
    update(addEigenesWort({
      wort: neuWort, uebers: neuUebers, art: neuArt, niveau: neuNiveau,
      thema: neuThema || "Eigene Wörter", bsp: neuBsp, bspUebers: neuBspUe,
    }));
    showToast(`✅ „${neuWort.trim()}" ins Wörterbuch aufgenommen.`);
    setNeuWort(""); setNeuUebers(""); setNeuBsp(""); setNeuBspUe(""); setNeuThema("");
  };

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#f59e0b" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#f59e0b" }}>📖 RED LEXIS · SPRACH-ÖKOSYSTEM</p>
          <h1 style={{ margin: 0 }}>Lernen. Verstehen. Denken. Leben.</h1>
          <p style={{ margin: "6px 0 0" }}>
            {meta.name} · {stats.gesamt} Wörter im Wörterbuch · {stats.gelernt} gelernt ·
            {" "}🔥 {stats.streak} Tage Serie · {stats.xp} XP
          </p>
        </div>
      </section>

      {/* Sprachen (Registry): eine bereit, weitere ehrlich als „vorbereitet" */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {LEXIS_SPRACHEN.map((s) => (
          <button key={s.code}
            disabled={s.status !== "bereit"}
            aria-pressed={lexis.aktiv === s.code}
            title={s.status === "bereit" ? s.name : `${s.name} — Inhalte folgen`}
            onClick={() => update(setzeAktiveSprache(s.code))}
            style={{
              fontSize: 13, opacity: s.status === "bereit" ? 1 : 0.4,
              outline: lexis.aktiv === s.code ? "2px solid #f59e0b" : "none",
            }}>
            {s.ico} {s.eigenname}{s.status !== "bereit" ? " · bald" : ""}
          </button>
        ))}
      </div>

      {/* Starter-Import + Tagesplan */}
      {starter.neu > 0 && (
        <div className="wow-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 22 }}>📦</span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <strong>Starter-Lexikon Kurmancî</strong>
            <div style={{ fontSize: 12.5, opacity: 0.75 }}>
              {LEXIKON_KURMANCI_ANZAHL} kuratierte Wörter in {LEXIKON_KURMANCI.length} Themen — mit Beispielsätzen,
              Aussprache-Hinweisen und Soranî-Varianten. Import ist additiv & duplikatsicher.
            </div>
          </div>
          <button style={{ fontWeight: 600, borderColor: "#f59e0b" }}
            onClick={() => {
              update(importiereStarterLexikon());
              showToast(`✅ ${starter.neu} Wörter importiert — dein Wörterbuch lebt!`);
            }}>
            ⬇️ {starter.neu} Wörter importieren
          </button>
        </div>
      )}

      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <GlowRing value={Math.min(stats.gelernt, stats.gesamt)} max={Math.max(1, stats.gesamt)}
          size={92} color="#f59e0b" label={`${stats.gelernt}`} sub="gelernt" />
        <div className="wow-grid" style={{ flex: 1, minWidth: 260, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
          <div className="wow-stat"><div className="wow-stat-label">Heute fällig</div><div className="wow-stat-value">{plan.wdh.length}</div><div className="wow-stat-detail">Wiederholungen</div></div>
          <div className="wow-stat"><div className="wow-stat-label">Heute neu</div><div className="wow-stat-value">{plan.neu.length}</div><div className="wow-stat-detail">Tagesziel {lexis.tagesziel}</div></div>
          <div className="wow-stat"><div className="wow-stat-label">Aktiver Wortschatz</div><div className="wow-stat-value">{stats.aktiv}</div><div className="wow-stat-detail">sitzt (≥2 Wdh.)</div></div>
          <div className="wow-stat"><div className="wow-stat-label">Favoriten</div><div className="wow-stat-value">{stats.favoriten}</div><div className="wow-stat-detail">⭐ markiert</div></div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {([
          ["woerterbuch", "📖 Wörterbuch"],
          ["alphabet", "🔤 Alphabet"],
          ["training", "🎯 Training"],
          ["reber", "🦁 RED Lexis"],
          ["kultur", "🎭 Kultur"],
          ["neu", "➕ Eigenes Wort"],
        ] as [LexisTab, string][]).map(([t, label]) => (
          <button key={t} aria-pressed={tab === t}
            onClick={() => { setTab(t); setGewaehlt(null); if (t === "training") setTrainStart(null); }}
            style={tab === t ? { outline: "2px solid #f59e0b", fontWeight: 600 } : undefined}>
            {label}
          </button>
        ))}
      </div>

      {tab === "woerterbuch" && (gewaehlt ? (
        <WortSeite wort={woerter.find((w) => w.id === gewaehlt.id) ?? gewaehlt}
          alleWoerter={woerter}
          onWaehle={setGewaehlt}
          onUeben={() => startTraining(gewaehlt.id)}
          onZurueck={() => setGewaehlt(null)} />
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          <input value={suche} onChange={(e) => setSuche(e.target.value)}
            placeholder="🔍 Suche: Wort, Übersetzung, Thema, Beispiel …"
            aria-label="Wörterbuch durchsuchen"
            style={{ padding: "10px 14px", borderRadius: 12, fontSize: 14 }} />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button aria-pressed={thema === "alle"} onClick={() => setThema("alle")}
              style={thema === "alle" ? { outline: "2px solid #f59e0b" } : undefined}>
              Alle ({woerter.length})
            </button>
            {themen.map((t) => {
              const ico = LEXIKON_KURMANCI.find((x) => x.thema === t)?.ico ?? "🏷";
              return (
                <button key={t} aria-pressed={thema === t} onClick={() => setThema(t)}
                  style={{ fontSize: 13, ...(thema === t ? { outline: "2px solid #f59e0b" } : {}) }}>
                  {ico} {t}
                </button>
              );
            })}
          </div>
          {woerter.length === 0 ? (
            <p style={{ opacity: 0.7, textAlign: "center", padding: 24 }}>
              Noch leer — importiere oben das Starter-Lexikon 📦 oder leg eigene Wörter an.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 6 }}>
              {gefiltert.slice(0, 120).map((w) => (
                <button key={w.id} className="wow-card"
                  onClick={() => setGewaehlt(w)}
                  style={{ padding: "10px 14px", textAlign: "left", cursor: "pointer", display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong>{w.wort}</strong>
                    <span style={{ opacity: 0.65 }}> — {w.uebers}</span>
                  </div>
                  <span style={{ fontSize: 11, opacity: 0.55 }}>{w.niveau}</span>
                  {w.favorit && <span>⭐</span>}
                  {w.srsWdh !== undefined && <span style={{ fontSize: 11, color: "#34d399" }}>✓</span>}
                </button>
              ))}
              {gefiltert.length > 120 && (
                <p style={{ fontSize: 12, opacity: 0.6, textAlign: "center" }}>
                  {gefiltert.length - 120} weitere — Suche verfeinern.
                </p>
              )}
              {gefiltert.length === 0 && (
                <p style={{ fontSize: 13, opacity: 0.65, textAlign: "center", padding: 12 }}>
                  Kein Treffer für „{suche}" — leg es unter ➕ als eigenes Wort an.
                </p>
              )}
            </div>
          )}
        </div>
      ))}

      {tab === "alphabet" && <AlphabetTrainer />}

      {tab === "training" && (
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {([["karten", "🎴 Karten (SM-2)"], ["quiz", "❓ Quiz"], ["memory", "🃏 Memory"]] as [TrainModus, string][]).map(([m, label]) => (
              <button key={m} aria-pressed={trainModus === m}
                onClick={() => setTrainModus(m)}
                style={{ fontSize: 13, ...(trainModus === m ? { outline: "2px solid #f59e0b" } : {}) }}>
                {label}
              </button>
            ))}
          </div>
          {trainModus === "karten" && <LexisTraining key={trainStart ?? "plan"} startWortId={trainStart} onFertig={() => setTab("woerterbuch")} />}
          {trainModus === "quiz" && <LexisQuiz onFertig={() => setTrainModus("karten")} />}
          {trainModus === "memory" && <LexisMemory onFertig={() => setTrainModus("karten")} />}
          <LexisUebungsStudio />
        </div>
      )}

      {tab === "reber" && <ReberChat showToast={showToast} />}

      {tab === "kultur" && (
        <KulturBereich woerter={woerter}
          onWort={(w) => { setGewaehlt(w); setTab("woerterbuch"); }} />
      )}

      {tab === "neu" && (
        <div className="wow-card" style={{ padding: 16, display: "grid", gap: 10, maxWidth: 560 }}>
          <strong>➕ Eigenes Wort ins Wörterbuch</strong>
          <input value={neuWort} onChange={(e) => setNeuWort(e.target.value)} placeholder={`Wort (${meta.eigenname})`} aria-label="Neues Wort" />
          <input value={neuUebers} onChange={(e) => setNeuUebers(e.target.value)} placeholder="Deutsche Übersetzung" aria-label="Übersetzung" />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <select value={neuArt} onChange={(e) => setNeuArt(e.target.value as LexisWortart)} aria-label="Wortart">
              {(["substantiv", "verb", "adjektiv", "adverb", "phrase", "zahl", "pronomen", "partikel"] as LexisWortart[])
                .map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <select value={neuNiveau} onChange={(e) => setNeuNiveau(e.target.value as LexisNiveau)} aria-label="Niveau">
              {(["A1", "A2", "B1", "B2", "C1", "C2"] as LexisNiveau[]).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <input value={neuThema} onChange={(e) => setNeuThema(e.target.value)} placeholder="Thema (optional)" style={{ flex: 1, minWidth: 140 }} aria-label="Thema" />
          </div>
          <input value={neuBsp} onChange={(e) => setNeuBsp(e.target.value)} placeholder="Beispielsatz (optional)" aria-label="Beispielsatz" />
          <input value={neuBspUe} onChange={(e) => setNeuBspUe(e.target.value)} placeholder="Beispiel-Übersetzung (optional)" aria-label="Beispiel-Übersetzung" />
          <button onClick={wortHinzufuegen} style={{ fontWeight: 600, justifySelf: "start" }}>Speichern</button>
        </div>
      )}
    </div>
  );
}
