import { useEffect, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseMusic, setzeLautstaerkeDb, setzeKlangDb, setzeAutoPauseKarten, setzeNachtLeiser, nachtFaktor, quellenSplit, setzeNachtRuhe, istNachtRuheZeit } from "./services/MusicService";
import { playerStatus, playerPause, playerWeiter } from "./services/PlayerEngine";
import { tageszeitVorschlag } from "./services/DjService";
import {
  KLANGWELTEN, spiele, pausiere, weiter, stoppe, setzeSleep, setzeLautstaerke, starteZyklus,
  subscribe, type SoundStatus, type KlangId,
} from "./services/SoundEngine";
import { fokusMinutenHeute, musikStreak, fokusWoche, verbucheKlangStart, baueHoerAnalyse, klangVerlauf } from "./services/FokusStatistik";
import { SoundVisualizer } from "./components/SoundVisualizer";
import { PulsAmbient } from "./components/PulsAmbient";
import { QuellenKarten } from "./components/QuellenKarten";
import { GestenPanel } from "./components/GestenPanel";
import { LokalPanel } from "./components/LokalPanel";
import { YouTubePanel } from "./components/YouTubePanel";
import { TelegramPanel } from "./components/TelegramPanel";
import { AudioKiPanel } from "./components/AudioKiPanel";
import { GrenzenPanel } from "./components/GrenzenPanel";
import { StatistikPanel } from "./components/StatistikPanel";
import { SpielePanel } from "./components/SpielePanel";
import { StimmgeraetPanel } from "./components/StimmgeraetPanel";
import { TheoriePanel } from "./components/TheoriePanel";
import { RhythmusPanel } from "./components/RhythmusPanel";
import { AkkordfolgePanel } from "./components/AkkordfolgePanel";
import { KlavierPanel } from "./components/KlavierPanel";
import { NotenLeser } from "./components/NotenLeser";
import { GriffLibrary } from "./components/GriffLibrary";

/** MEGA-500: Bereichs-Tabs im Musik-Modul (view-intern, kein Router-Tab). */
type MusikBereich = "klang" | "player" | "youtube" | "audioki" | "statistik" | "spiele" | "rhythmus" | "stimmgeraet" | "theorie" | "akkordfolge" | "klavier" | "noten" | "griffe" | "telegram" | "grenzen";
const BEREICHE: { id: MusikBereich; label: string }[] = [
  { id: "klang", label: "🎧 Klangwelten" },
  { id: "player", label: "📚 Player & Bibliothek" },
  { id: "youtube", label: "▶ YouTube" },
  { id: "audioki", label: "🐦 Audio-KI" },
  { id: "statistik", label: "📊 Statistik" },
  { id: "spiele", label: "🎮 Spiele" },
  { id: "rhythmus", label: "🥁 Rhythmus" },
  { id: "stimmgeraet", label: "🎤 Stimmgerät" },
  { id: "theorie", label: "🎼 Theorie" },
  { id: "akkordfolge", label: "🎹 Akkordfolge" },
  { id: "klavier", label: "🎹 Klavier" },
  { id: "noten", label: "🎼 Noten lesen" },
  { id: "griffe", label: "🎸 Griffe" },
  { id: "telegram", label: "🤖 Telegram" },
  { id: "grenzen", label: "ℹ️ Grenzen" },
];

const AKZENT = "#1ed760"; // eigenes RED-Grün (nahe Spotify, aber eigenständig)

/* ============================================================
 * 🎵 RED Musik — Welle 1 der 100er-Liste: der SPIELENDE lokale Kern.
 * Klangwelten (#43, lokal synthetisiert = lizenzfrei), Visualizer (#56/#57),
 * globaler Mini-Player (#1), Lautstärke (#3), Sleep-Timer (#9, Ausblenden #47),
 * Space=Play (#10), Lern-Modus (#41), Auto-Pause bei Karteikarten-Frage (#42),
 * Fokus-Statistik (#51) + Musik-Streak (#55), Media Session (#92).
 * Spotify/YouTube (Block 2/3) docken später an DENSELBEN Player an.
 * ============================================================ */
export function RedMusic({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const m = leseMusic(db);
  const [s, setS] = useState<SoundStatus | null>(null);
  const [bereich, setBereich] = useState<MusikBereich>("klang");
  useEffect(() => subscribe(setS), []);

  // K9 #216: Ablenkungs-Warnung (Engine zählt, die View spricht)
  useEffect(() => {
    const warne = () => showToast("🌀 5 Skips in 10 Minuten — vielleicht lieber einen ruhigen Klang statt Suchen?");
    window.addEventListener("red-musik-ablenkung", warne);
    return () => window.removeEventListener("red-musik-ablenkung", warne);
  }, [showToast]);

  // Persistierte Lautstärke beim ersten Öffnen an die Engine geben.
  useEffect(() => {
    if (typeof m.lautstaerke === "number") setzeLautstaerke(m.lautstaerke / 100);
    // bewusst nur beim Mount — danach steuert der Slider beide Seiten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // #10: Space = Play/Pause (nur wenn kein Eingabefeld fokussiert ist).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const t = e.target as HTMLElement | null;
      if (t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      const st = s;
      if (st?.klang) {
        e.preventDefault();
        if (st.spielt) pausiere(); else weiter();
        return;
      }
      // K1 #17: Space steuert auch den Titel-Player (wenn keine Klangwelt läuft)
      const p = playerStatus();
      if (p.index >= 0) {
        e.preventDefault();
        if (p.spielt) playerPause(); else playerWeiter();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [s]);

  const starteKlang = (id: KlangId) => {
    spiele(id);
    // #88: abends leiser starten (Opt-in) — wirkt nur auf die Engine, der
    // gemerkte Slider-Wert bleibt unverändert.
    if (m.nachtLeiser) {
      const f = nachtFaktor(new Date().getHours());
      if (f < 1) { setzeLautstaerke(((typeof m.lautstaerke === "number" ? m.lautstaerke : 60) / 100) * f); showToast("🌙 Nacht: leiser gestartet"); }
    }
    update(setzeKlangDb(id));
    update(verbucheKlangStart(id)); // #83/#15: Höranalyse + Verlauf
    // K15 #361: Nachtruhe — spät gestartet = automatisch mit 30-Min-Sleep
    if (m.nachtRuhe && istNachtRuheZeit(new Date().getHours())) {
      setzeSleep(30);
      showToast("🌙 Nachtruhe: stoppt in 30 Min (blendet aus)");
    }
  };

  // #41 Lern-Modus: Klang + Timer zusammen; am Ende blendet die Musik aus (#47 = Signal).
  // #46: optional mit Stille-Pausen (Arbeit mit Klang → Pause in Stille → nächste Runde).
  const [lernMin, setLernMin] = useState(25);
  const [mitPausen, setMitPausen] = useState(false);
  // #69 Minimal-Modus: nur Klangwelten + Visualizer (gemerkt, geräte-lokal)
  const [minimal, setMinimal] = useState(() => localStorage.getItem("redOs.musikMinimal") === "1");
  const toggleMinimal = () => {
    setMinimal((v) => {
      localStorage.setItem("redOs.musikMinimal", v ? "0" : "1");
      return !v;
    });
  };
  const starteLernModus = () => {
    const id = (m.klang as KlangId) || "regen";
    if (mitPausen) {
      starteZyklus(id, lernMin, 5, 4);
      update(setzeKlangDb(id));
      update(verbucheKlangStart(id));
      showToast(`📚 Lern-Zyklus: 4 × ${lernMin} Min ${KLANGWELTEN.find((k) => k.id === id)?.name ?? "Klang"} + 5 Min Stille`);
      return;
    }
    starteKlang(id);
    setzeSleep(lernMin);
    showToast(`📚 Lern-Modus: ${lernMin} Min ${KLANGWELTEN.find((k) => k.id === id)?.name ?? "Klang"} — Ausblenden ist dein Signal`);
  };

  const vol = typeof m.lautstaerke === "number" ? m.lautstaerke : 60;
  const heuteMin = fokusMinutenHeute(db);
  const streak = musikStreak(db);
  const woche = fokusWoche(db);
  const wocheMax = Math.max(1, ...woche.map((w) => w.minuten));
  // #58: die aktive Klangwelt färbt das Modul (Cover-Farben folgen mit Spotify)
  const aktiveWelt = KLANGWELTEN.find((k) => k.id === s?.klang);
  const akzent = aktiveWelt?.farbe ?? AKZENT;
  const analyse = baueHoerAnalyse(db);
  const verlauf = klangVerlauf(db);
  const kName = (id: string) => KLANGWELTEN.find((k) => k.id === id)?.name ?? id;
  const kIcon = (id: string) => KLANGWELTEN.find((k) => k.id === id)?.icon ?? "🎵";

  return (
    <div style={{ position: "relative", minHeight: "60vh" }} data-akzent={akzent}>
      <AuroraBackground accent={akzent} />
      {s?.klang && <PulsAmbient farbe={akzent} />}
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14, display: "flex", alignItems: "flex-start", gap: 8 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: 24 }}>🎵 RED Musik</h1>
            {!minimal && (
              <div style={{ fontSize: 12.5, opacity: 0.65 }}>
                Klangwelten zum Lernen &amp; Arbeiten — lokal erzeugt, sofort spielbar. Spotify &amp; YouTube
                docken über die offiziellen APIs an (Block 2/3).
              </div>
            )}
          </div>
          {/* #69 Minimal-Modus: nur Klangwelten + Visualizer */}
          <button className="wow-chip" data-e2e="minimal-toggle" onClick={toggleMinimal}
            title="Minimal-Modus: nur Klangwelten + Visualizer"
            style={{ fontSize: 10.5, background: minimal ? "rgba(30,215,96,.18)" : undefined }}>
            {minimal ? "⬛ Voll" : "⬜ Minimal"}
          </button>
        </div>

        {/* MEGA-500: Bereichs-Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
          {BEREICHE.map((b) => (
            <button key={b.id} className="wow-chip" data-bereich={b.id}
              style={{ fontSize: 11, background: bereich === b.id ? `${akzent}2e` : undefined }}
              onClick={() => setBereich(b.id)}>
              {b.label}
            </button>
          ))}
        </div>

        {bereich === "player" && <LokalPanel akzent={akzent} showToast={showToast} />}
        {bereich === "youtube" && <YouTubePanel akzent={akzent} showToast={showToast} />}
        {bereich === "telegram" && <TelegramPanel akzent={akzent} showToast={showToast} />}
        {bereich === "audioki" && <AudioKiPanel akzent={akzent} showToast={showToast} />}
        {bereich === "grenzen" && <GrenzenPanel showToast={showToast} />}
        {bereich === "statistik" && <StatistikPanel akzent={akzent} showToast={showToast} />}
        {bereich === "spiele" && <SpielePanel akzent={akzent} showToast={showToast} />}
        {bereich === "rhythmus" && <RhythmusPanel akzent={akzent} />}
        {bereich === "stimmgeraet" && <StimmgeraetPanel akzent={akzent} showToast={showToast} />}
        {bereich === "theorie" && <TheoriePanel akzent={akzent} showToast={showToast} />}
        {bereich === "akkordfolge" && <AkkordfolgePanel akzent={akzent} />}
        {bereich === "klavier" && <KlavierPanel akzent={akzent} />}
        {bereich === "noten" && <NotenLeser akzent={akzent} />}
        {bereich === "griffe" && <GriffLibrary akzent={akzent} />}

        {bereich === "klang" && <>
        {/* 🎧 Klangwelten (#43) — spielen JETZT, ohne Keys */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
            <b style={{ fontSize: 13 }}>🎧 Klangwelten</b>
            <span style={{ fontSize: 10.5, opacity: 0.55 }}>lokal synthetisiert (Web Audio) — lizenzfrei, offline, kein Download</span>
            {s?.klang && (
              <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 10.5 }} onClick={() => stoppe()}>⏹ Stopp</button>
            )}
          </div>
          {/* K11 #252/#265: Tageszeit-Vorschlag (erklärbar) + K19 #463 Erster-Klang-Ritual */}
          {!s?.klang && (() => {
            const v = tageszeitVorschlag(new Date().getHours());
            const kw = KLANGWELTEN.find((k) => k.id === v.klang);
            const ersterHeute = verlauf.find((x) => x.zeit.slice(0, 10) === new Date().toISOString().slice(0, 10));
            return (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                <button className="wow-chip" data-e2e="tageszeit-tipp" style={{ fontSize: 11, border: `1px solid ${kw?.farbe ?? akzent}55` }}
                  onClick={() => starteKlang(v.klang)} title={v.grund}>
                  🤖 Jetzt passt: {kw?.icon} {kw?.name} — {v.grund}
                </button>
                {!ersterHeute && <span className="wow-chip" style={{ fontSize: 10.5, opacity: 0.7 }}>🌅 Noch kein Klang heute — starte dein Tages-Ritual</span>}
              </div>
            );
          })()}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8 }}>
            {KLANGWELTEN.map((k) => {
              const aktiv = s?.klang === k.id;
              return (
                <button key={k.id} className="wow-card" data-klang={k.id} title={k.hinweis}
                  onClick={() => (aktiv && s?.spielt ? pausiere() : aktiv ? weiter() : starteKlang(k.id))}
                  style={{
                    padding: "12px 8px", cursor: "pointer", textAlign: "center", color: "inherit", font: "inherit",
                    border: aktiv ? `1px solid ${k.farbe}` : "1px solid rgba(255,255,255,.1)",
                    background: aktiv ? `${k.farbe}1f` : undefined,
                  }}>
                  <div style={{ fontSize: 22 }}>{k.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{k.name}</div>
                  <div style={{ fontSize: 10, opacity: 0.6 }}>{aktiv ? (s?.spielt ? "⏸ Pause" : "▶ Weiter") : "▶ Spielen"}</div>
                </button>
              );
            })}
          </div>

          {/* Lautstärke (#3) + Sleep (#9) */}
          <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5 }}>
              🔊
              <input type="range" min={0} max={100} value={vol} aria-label="Lautstärke"
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setzeLautstaerke(v / 100);
                  update(setzeLautstaerkeDb(v));
                }} />
              {vol} %
            </label>
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11.5 }}>
              💤 Sleep:
              {[0, 15, 30, 60].map((min) => (
                <button key={min} className="wow-chip" style={{ fontSize: 10 }}
                  onClick={() => { setzeSleep(min); showToast(min ? `💤 stoppt in ${min} Min (blendet aus)` : "Sleep-Timer aus"); }}>
                  {min === 0 ? "aus" : `${min}m`}
                </button>
              ))}
              {s?.sleepBis && <span style={{ fontSize: 10, opacity: 0.6 }}>bis {new Date(s.sleepBis).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}</span>}
            </span>
            <span style={{ fontSize: 10.5, opacity: 0.5 }}>Leertaste = Play/Pause</span>
          </div>
        </div>

        {/* 🎇 Visualizer (#56/#57) — mit Musik live, ohne Musik Demo-Modus (#150) */}
        <div style={{ marginBottom: 12 }}><SoundVisualizer akzent={akzent} showToast={showToast} /></div>

        {/* 📚 Lern-Modus (#41/#42) — das Alleinstellungsmerkmal */}
        {!minimal && <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <b style={{ fontSize: 13 }}>📚 Lern-Modus</b>
            <span style={{ fontSize: 10.5, opacity: 0.55 }}>Klang + Timer zusammen — am Ende blendet die Musik aus (dein Signal)</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
            {[25, 45, 90].map((min) => (
              <button key={min} className="wow-chip" style={{ fontSize: 11, background: lernMin === min ? "rgba(30,215,96,.18)" : undefined }} onClick={() => setLernMin(min)}>
                {min} Min
              </button>
            ))}
            <button className="wow-btn" data-lernmodus="1" onClick={starteLernModus}>▶ Lern-Modus starten</button>
            <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => onNavigate("fokus")}>🍅 Fokus-Modul öffnen</button>
          </div>
          {s?.zyklus && (
            <div className="wow-chip" data-e2e="zyklus-anzeige" style={{ marginTop: 8, fontSize: 11 }}>
              {s.zyklus.phase === "arbeit" ? "🔊 Arbeit" : "🤫 Stille-Pause"} · Runde {s.zyklus.runde}/{s.zyklus.runden} · bis {new Date(s.zyklus.bis).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}
            </div>
          )}
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, marginTop: 10, cursor: "pointer" }}>
            <input type="checkbox" data-e2e="mit-pausen" checked={mitPausen} onChange={(e) => setMitPausen(e.target.checked)} />
            🤫 Mit Stille-Pausen (4 Runden à {lernMin} Min Klang + 5 Min Stille) — Pausen festigen das Gelernte
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, marginTop: 6, cursor: "pointer" }}>
            <input type="checkbox" checked={m.autoPauseKarten !== false} onChange={(e) => update(setzeAutoPauseKarten(e.target.checked))} />
            🃏 Musik pausiert automatisch bei der Karteikarten-Frage (Recall) — aktives Erinnern in Stille
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, marginTop: 6, cursor: "pointer" }}>
            <input type="checkbox" data-e2e="nacht-leiser" checked={!!m.nachtLeiser} onChange={(e) => update(setzeNachtLeiser(e.target.checked))} />
            🌙 Abends automatisch leiser starten (21–7 Uhr: 70 % der Lautstärke)
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, marginTop: 6, cursor: "pointer" }}>
            <input type="checkbox" data-e2e="nacht-ruhe" checked={!!m.nachtRuhe} onChange={(e) => update(setzeNachtRuhe(e.target.checked))} />
            😴 Nachtruhe: zwischen 23 und 5 Uhr startet der Klang automatisch mit 30-Min-Sleep-Timer
          </label>
        </div>}

        {/* 🖐 Freihand-Steuerung (Teil B, Gesten-W1) */}
        {!minimal && <GestenPanel showToast={showToast} />}

        {/* 📊 Fokus-Statistik (#51) + Streak (#55) */}
        {!minimal && <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <b style={{ fontSize: 13 }}>📊 Fokus mit Musik</b>
            <span className="wow-chip" style={{ fontSize: 11 }} data-fokus-heute={heuteMin}>heute {heuteMin} Min</span>
            <span className="wow-chip" style={{ fontSize: 11 }}>🔥 Streak {streak} Tag{streak === 1 ? "" : "e"}</span>
            <span style={{ display: "flex", gap: 3, alignItems: "flex-end", marginLeft: "auto", height: 26 }} aria-label="Letzte 7 Tage">
              {woche.map((w) => (
                <span key={w.datum} title={`${w.datum}: ${w.minuten} Min`}
                  style={{ width: 9, height: Math.max(3, (w.minuten / wocheMax) * 26), background: akzent, opacity: w.minuten ? 0.85 : 0.2, borderRadius: 2 }} />
              ))}
            </span>
          </div>
        </div>}

        {/* 🎧 Höranalyse (#83) + „Gerade eben gespielt" (#15) — rein abgeleitet */}
        {!minimal && (analyse.startsGesamt > 0 || verlauf.length > 0) && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="hoeranalyse">
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: verlauf.length ? 8 : 0 }}>
              <b style={{ fontSize: 13 }}>🎧 Deine Höranalyse</b>
              {analyse.lieblingsKlang && (
                <span className="wow-chip" style={{ fontSize: 11 }} data-e2e="lieblings-klang">
                  ❤️ Lieblings-Klang: {kIcon(analyse.lieblingsKlang)} {kName(analyse.lieblingsKlang)}
                </span>
              )}
              <span className="wow-chip" style={{ fontSize: 11 }}>▶ {analyse.startsGesamt} Starts</span>
              <span className="wow-chip" style={{ fontSize: 11 }}>⏱ {analyse.minutenGesamt} Min gesamt</span>
              {analyse.besterTag && (
                <span className="wow-chip" style={{ fontSize: 11 }} title={analyse.besterTag.datum}>
                  🏆 Bester Tag: {analyse.besterTag.minuten} Min
                </span>
              )}
              {/* K13 #310: Quellen-Split (rein abgeleitet) */}
              {(() => { const q = quellenSplit(db); const ges = q.lokal + q.youtube + q.klangwelten; return ges > 0 ? (
                <span className="wow-chip" style={{ fontSize: 11 }} data-e2e="quellen-split" title="Aus welchen Quellen du hörst">
                  📊 🎧{q.klangwelten} · 📚{q.lokal} · ▶{q.youtube}
                </span>
              ) : null; })()}
            </div>
            {verlauf.length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: 10.5, opacity: 0.55 }}>Gerade eben:</span>
                {verlauf.slice(0, 5).map((v, i) => (
                  <span key={i} className="wow-chip" style={{ fontSize: 10.5, opacity: 0.85 }}>
                    {kIcon(v.klang)} {kName(v.klang)} · {new Date(v.zeit).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 🔗 Externe Quellen (Block 1 — Login/Playback folgen in Block 2/3) */}
        {!minimal && <QuellenKarten db={db} update={update} showToast={showToast} akzent={AKZENT} />}
        </>}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 8 }}>
          Klangwelten: im Browser erzeugt (keine Samples, keine Lizenzfrage) · Spotify/YouTube: nur offizielle APIs,
          Tokens bleiben lokal · Vollwiedergabe bei Spotify braucht Premium (API-Vorgabe).
        </div>
      </div>
    </div>
  );
}
