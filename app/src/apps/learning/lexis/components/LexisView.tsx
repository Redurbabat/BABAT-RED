import { lazy, Suspense, useEffect, useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../../components/wow/WowBits";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisNiveau, LexisWort, LexisWortart } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { LEXIS_SPRACHEN, lexisSprachMeta } from "../data/lexisSprachen";
import { LEXIKON_KURMANCI, LEXIKON_KURMANCI_ANZAHL } from "../data/lexikonKurmanci";
import {
  addEigenesWort, benenneThemaUm, heutePlan,
  leseLernConfig, leseLexis, lexisStats, migriereSprachenAltbestand,
  setzeAktiveSprache, setzeFavoritFuerWoerter, setzeThemaEmoji, setzeThemaFuerWoerter, sprachFortschritt, sucheWoerter, themaEmoji,
} from "../services/LexisService";
import { LexisStarterKarten } from "./LexisStarterKarten";
import { WortSeite } from "./WortSeite";
import { AlphabetTrainer } from "./AlphabetTrainer";
import { LexisTraining } from "./LexisTraining";
import { FamilienQuiz, HoerQuiz, LexisMemory, LexisQuiz, LexisUebungsStudio } from "./LexisSpiele";
import { HawarLeiste, SatzTraining, SatzbauPuzzle, SchreibDiktat } from "./LexisSchreiben";
import { VerbKonjugator } from "./VerbKonjugator";
import { MinimalPaare } from "./MinimalPaare";
import { FALSCHE_FREUNDE } from "../data/falscheFreunde";
import { StimmenWahl } from "../../../ai/voice/StimmenWahl";
import { ReberChat } from "./ReberChat";
import { KulturBereich } from "./KulturBereich";
import { BasisTreffer, BasisWortSeite } from "./LexikonPanel";
import { LernEinstellungen } from "./LernEinstellungen";
import { NotizScanner } from "./NotizScanner";
import { KampagnenPanel } from "./KampagnenPanel";
import { LexisReader } from "./LexisReader";
import { LexisStatsPanel } from "./LexisStatsPanel";
import { LexisPruefung } from "./LexisPruefung";
import { LexisAudio } from "./LexisAudio";
import { langCode } from "../services/AudioService";
import { WissensKarte } from "./WissensKarte";
/* Grammatik-Studio lazy: die GRAMM-Daten bleiben aus dem LexisView-Chunk (Audit D3) */
const GrammatikStudio = lazy(() => import("./GrammatikStudio").then((m) => ({ default: m.GrammatikStudio })));
import { basisLexikonSync, importiereEigeneListe, ladeBasisLexikon, parseEigeneListe } from "../services/LexikonService";
import type { LexikonEintrag, LexikonRichtung } from "../services/LexikonService";

/* 📖 RED LEXIS — „Lernen. Verstehen. Denken. Leben."
 * v1: Wörterbuch mit Wortseiten, Hawar-Alphabet, SM-2-Training, eigene
 * Wörter — sprachagnostisch (Registry), Kurmancî als erste Sprache.
 * Stufe 2 bringt den RED-Lexis-Assistenten, Wörter im Universum-Graph, Quiz & Missionen. */

type LexisTab = "woerterbuch" | "karte" | "grammatik" | "alphabet" | "verben" | "training" | "reber" | "kultur" | "reader" | "statistik" | "pruefung" | "audio" | "neu";
type TrainModus = "karten" | "quiz" | "memory" | "schreiben" | "satz" | "hoeren" | "duell" | "puzzle";

/** max. gerenderte Wörterbuch-Einträge (Rest per Suche verfeinern). */
const LISTE_KAPPE = 120;

interface LexisViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
  /** App-Navigation (optional): „Notiz öffnen" springt in den Wissens-Bereich. */
  onNavigate?: (ziel: "knowledge") => void;
}

export function LexisView({ showToast, onNavigate }: LexisViewProps) {
  const [db, update] = useDB();
  const [tab, setTab] = useState<LexisTab>("woerterbuch");
  const [suche, setSuche] = useState("");
  const [thema, setThema] = useState<string>("alle");
  const [gewaehlt, setGewaehlt] = useState<LexisWort | null>(null);
  const [trainStart, setTrainStart] = useState<string | null>(null);
  const [trainModus, setTrainModus] = useState<TrainModus>("karten");
  // 📚 Basis-Lexikon (Zwei-Schichten): Richtung + geöffneter Basis-Eintrag
  const [richtung, setRichtung] = useState<LexikonRichtung>("ku");
  const [basisGewaehlt, setBasisGewaehlt] = useState<LexikonEintrag | null>(null);
  const [importText, setImportText] = useState("");
  // 🎚 Wörterbuch-Filter (persönliche Schicht)
  const [fNiveau, setFNiveau] = useState("alle");
  const [fArt, setFArt] = useState("alle");
  const [fStatus, setFStatus] = useState("alle");
  const [sortier, setSortier] = useState<"standard" | "alpha" | "neueste" | "faellig">("standard"); // 500er #69
  // Formular „eigenes Wort"
  const [neuWort, setNeuWort] = useState("");
  const [neuUebers, setNeuUebers] = useState("");
  const [neuArt, setNeuArt] = useState<LexisWortart>("substantiv");
  const [neuNiveau, setNeuNiveau] = useState<LexisNiveau>("A1");
  const [neuThema, setNeuThema] = useState("");
  const [neuBsp, setNeuBsp] = useState("");
  const [neuBspUe, setNeuBspUe] = useState("");
  const [neuAussprache, setNeuAussprache] = useState(""); // 500er #59
  const [bulkModus, setBulkModus] = useState(false); // 500er #56
  const [bulkThema, setBulkThema] = useState("");
  // TL-Feature: echte Mehrfachauswahl — leer = alle gefilterten (Alt-Verhalten),
  // sonst genau die angehakten Wörter (die Bulk-Services nehmen beliebige id-Listen).
  const [auswahl, setAuswahl] = useState<Set<string>>(new Set());
  const toggleAuswahl = (id: string) => setAuswahl((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });
  const [themaUmbenennen, setThemaUmbenennen] = useState(""); // 500er #55

  // 📚 Basis-Lexikon-Ladezustand — PROMINENT sichtbar (Nutzer-Feedback:
  // „ich sehe keine 10'000 Wörter"). Dazu einmalige Übernahme der eigenen
  // Vokabeln aus dem früheren Bereich „Sprachen" (idempotent).
  const [basisStatus, setBasisStatus] = useState<"laedt" | "ok" | "fehler">("laedt");
  const ladeBasis = () => {
    setBasisStatus("laedt");
    Promise.all([ladeBasisLexikon("ku"), ladeBasisLexikon("de"), ladeBasisLexikon("tr")])
      .then(([ku, de, tr]) => setBasisStatus(ku && de && tr ? "ok" : "fehler"));
  };
  useEffect(() => {
    update(migriereSprachenAltbestand());
    ladeBasis();
    // 500er #101: Deep-Link aus dem Lern-Graph (Wortseite/Grammatik-Studio öffnen)
    try {
      const roh = localStorage.getItem("redOs.lexisSprung");
      if (roh) {
        localStorage.removeItem("redOs.lexisSprung");
        const ziel = JSON.parse(roh) as { art?: string; refId?: string };
        if (ziel.art === "grammatik") setTab("grammatik");
        else if (ziel.art === "wort" && ziel.refId) {
          for (const sp of Object.values(leseLexis(db).sprachen)) {
            const w = sp?.woerter.find((x) => x.id === ziel.refId);
            if (w) { setGewaehlt(w); setTab("woerterbuch"); break; }
          }
        }
      }
    } catch { /* kaputter Sprung-Eintrag — normal starten */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const basisKu = basisLexikonSync("ku")?.meta.anzahl ?? 0;
  const basisDe = basisLexikonSync("de")?.meta.anzahl ?? 0;
  const basisTr = basisLexikonSync("tr")?.meta.anzahl ?? 0;

  // Bewusst ohne useMemo: der Store mutiert Arrays in place.
  const lexis = leseLexis(db);
  const meta = lexisSprachMeta(lexis.aktiv);
  const woerter = lexis.sprachen[lexis.aktiv]?.woerter ?? [];
  const stats = lexisStats(db);
  // Kurdisch-spezifische Bausteine (Basis-Lexikon, Alphabet, Kultur, Assistent,
  // Scanner) erscheinen nur für Kurmancî — Deutsch nutzt dieselbe Engine + Grammatik.
  const istKurmanci = lexis.aktiv === "kurmanci";
  // 🇹🇷 Türkisch hat ein eigenes Basis-Lexikon (TR→DE) — gleiche Zwei-Schichten-UI
  const istTuerkisch = lexis.aktiv === "tr";
  const aktivLang = langCode(lexis.aktiv); // A11y: Wortliste in der Lernsprache auszeichnen
  const basisRichtung: LexikonRichtung = istTuerkisch ? "tr" : richtung;
  const plan = heutePlan(db);
  const themen = [...new Set(woerter.map((w) => w.thema))];
  const fortschritt = sprachFortschritt(db); // 500er #67

  const heuteIso = iso(new Date());
  const statusPasst = (w: LexisWort): boolean => {
    switch (fStatus) {
      case "neu": return w.srsWdh === undefined;
      case "gelernt": return w.srsWdh !== undefined;
      case "faellig": return w.srsWdh !== undefined && (!w.srsFaellig || w.srsFaellig <= heuteIso);
      case "heute": return plan.neu.some((x) => x.id === w.id) || plan.wdh.some((x) => x.id === w.id);
      case "favoriten": return w.favorit;
      case "schwer": return (w.srsEf ?? 2.5) < 2.3;
      case "drill": return !!w.drill; // 500er #99
      case "eigene": return w.quelle === "eigen";
      default: return true;
    }
  };
  const vorsortiert = sucheWoerter(
    (thema === "alle" ? woerter : woerter.filter((w) => w.thema === thema))
      .filter((w) => (fNiveau === "alle" || w.niveau === fNiveau)
        && (fArt === "alle" || w.art === fArt)
        && statusPasst(w)),
    suche,
  );
  // 500er #69: Sortierung wählbar (Standard = Anlage-Reihenfolge)
  const gefiltert = sortier === "alpha" ? [...vorsortiert].sort((a, b) => a.wort.localeCompare(b.wort, "de"))
    : sortier === "neueste" ? [...vorsortiert].reverse()
    : sortier === "faellig" ? [...vorsortiert].sort((a, b) => (a.srsFaellig ?? "9999") < (b.srsFaellig ?? "9999") ? -1 : 1)
    : vorsortiert;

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
      aussprache: neuAussprache, // 500er #59
    }));
    showToast(`✅ „${neuWort.trim()}" ins Wörterbuch aufgenommen.`);
    setNeuWort(""); setNeuUebers(""); setNeuBsp(""); setNeuBspUe(""); setNeuThema(""); setNeuAussprache("");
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
          {istKurmanci && <p style={{ margin: "4px 0 0", fontSize: 13.5, opacity: 0.9 }}>
            📚 Basis-Lexikon: {basisStatus === "ok"
              ? <strong>{basisKu.toLocaleString("de-CH")} Kurmancî- + {basisDe.toLocaleString("de-CH")} Deutsch-Einträge an Bord</strong>
              : basisStatus === "laedt" ? "lädt …" : "⚠️ gerade nicht ladbar — unten neu laden"}
          </p>}
          {istTuerkisch && <p style={{ margin: "4px 0 0", fontSize: 13.5, opacity: 0.9 }}>
            📚 Basis-Lexikon: {basisStatus === "ok"
              ? <strong>{basisTr.toLocaleString("de-CH")} Türkisch-Einträge an Bord (TR→DE)</strong>
              : basisStatus === "laedt" ? "lädt …" : "⚠️ gerade nicht ladbar — unten neu laden"}
          </p>}
        </div>
      </section>

      {/* Sprachen (Registry): eine bereit, weitere ehrlich als „vorbereitet" */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {LEXIS_SPRACHEN.map((s) => {
          const waehlbar = s.status === "bereit" || (lexis.sprachen[s.code]?.woerter?.length ?? 0) > 0;
          // 500er #67: Fortschritt je Sprache (Wörter · gefestigt)
          const fs = fortschritt[s.code];
          return (
          <button key={s.code}
            disabled={!waehlbar}
            aria-pressed={lexis.aktiv === s.code}
            title={waehlbar ? (fs && fs.woerter ? `${s.name} · ${fs.woerter} Wörter, ${fs.gefestigt} gefestigt` : s.name) : `${s.name} — Inhalte folgen`}
            onClick={() => {
              update(setzeAktiveSprache(s.code));
              setTab("woerterbuch"); setGewaehlt(null); setBasisGewaehlt(null); setThema("alle");
            }}
            style={{
              fontSize: 13, opacity: waehlbar ? 1 : 0.4,
              outline: lexis.aktiv === s.code ? "2px solid #f59e0b" : "none",
            }}>
            {s.ico} {s.eigenname}{waehlbar ? "" : " · bald"}
            {waehlbar && fs && fs.woerter > 0 && (
              <span style={{ fontSize: 10.5, opacity: 0.6, marginLeft: 4 }}>· {fs.woerter}<span style={{ color: "#34d399" }}> ✓{fs.gefestigt}</span></span>
            )}
          </button>
          );
        })}
      </div>

      {/* 📦 Starter-Import je Sprache (ausgelagert: LexisStarterKarten.tsx) */}
      <LexisStarterKarten showToast={showToast} basisBereit={basisStatus === "ok"} />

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
          ["karte", "🗺 Karte"],
          ...(lexis.aktiv === "de" ? [["grammatik", "📐 Grammatik"]] : []),
          ...(istKurmanci ? [["alphabet", "🔤 Alphabet"], ["verben", "🔀 Verben"]] : []),
          ["training", "🎯 Training"],
          /* Reader/Statistik/Prüfung/Audio: nach Parallel-Merge verloren gegangene
           * Tabs (Commit c8f9c5c) — hier wieder verdrahtet. */
          ["reader", "📖 Reader"],
          ["statistik", "📊 Statistik"],
          ["pruefung", "🎓 Prüfung"],
          ["audio", "🎧 Audio"],
          ...(istKurmanci ? [["reber", "🦁 RED Lexis"], ["kultur", "🎭 Kultur"]] : []),
          ["neu", "➕ Eigenes Wort"],
        ] as [LexisTab, string][]).map(([t, label]) => (
          <button key={t} aria-pressed={tab === t}
            onClick={() => { setTab(t); setGewaehlt(null); if (t === "training") setTrainStart(null); }}
            style={tab === t ? { outline: "2px solid #f59e0b", fontWeight: 600 } : undefined}>
            {label}
          </button>
        ))}
      </div>

      {tab === "woerterbuch" && basisGewaehlt && !gewaehlt && (
        <BasisWortSeite eintrag={basisGewaehlt} richtung={basisRichtung}
          onZurueck={() => setBasisGewaehlt(null)}
          onWaehleBasis={(e) => setBasisGewaehlt(e)}
          onGelernt={(kuLemma) => {
            const w = (lexis.sprachen[lexis.aktiv]?.woerter ?? woerter).find((x) => x.wort.toLowerCase() === kuLemma.toLowerCase());
            showToast(`✅ „${kuLemma}" übernommen — Training startet.`);
            setBasisGewaehlt(null);
            startTraining(w?.id);
          }} />
      )}
      {/* 🗺 Wissenskarte (Vision 2.0, Säule 14): Themen-Inseln → Wort-Sterne */}
      {tab === "karte" && woerter.length === 0 && (
        <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.75 }}>
          🗺 Die Wissenskarte wächst mit deinen Wörtern — starte im 📖 Wörterbuch
          (Starter-Lexikon importieren oder eigenes Wort anlegen).
        </div>
      )}
      {tab === "karte" && woerter.length > 0 && (
        <WissensKarte woerter={woerter} mitBasis={istKurmanci}
          onWort={(w) => { setGewaehlt(w); setBasisGewaehlt(null); setTab("woerterbuch"); }}
          onBasisWort={(e) => { setBasisGewaehlt(e); setGewaehlt(null); setTab("woerterbuch"); }} />
      )}

      {tab === "woerterbuch" && !basisGewaehlt && (gewaehlt ? (
        <WortSeite wort={woerter.find((w) => w.id === gewaehlt.id) ?? gewaehlt}
          alleWoerter={woerter}
          onWaehle={setGewaehlt}
          onUeben={() => startTraining(gewaehlt.id)}
          onZurueck={() => setGewaehlt(null)} />
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {/* 📡 Wort-Scanner: kurdische Wörter aus den Wissens-Notizen */}
          {istKurmanci && <NotizScanner showToast={showToast}
            onWaehle={(e) => { setBasisGewaehlt(e); setGewaehlt(null); }}
            onNotiz={onNavigate ? () => onNavigate("knowledge") : undefined} />}
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input value={suche} onChange={(e) => setSuche(e.target.value)}
              placeholder="🔍 Suche: Wort, Übersetzung, Thema, Beispiel …"
              aria-label="Wörterbuch durchsuchen"
              style={{ padding: "10px 14px", borderRadius: 12, fontSize: 14, flex: 1, minWidth: 220 }} />
            {/* Richtungs-Schalter fürs Basis-Lexikon (Kurmancî) */}
            {istKurmanci && <>
              <button aria-pressed={richtung === "ku"} onClick={() => setRichtung("ku")}
                style={{ fontSize: 12.5, ...(richtung === "ku" ? { outline: "2px solid #f59e0b", fontWeight: 600 } : {}) }}>
                ☀️ KU→DE
              </button>
              <button aria-pressed={richtung === "de"} onClick={() => setRichtung("de")}
                style={{ fontSize: 12.5, ...(richtung === "de" ? { outline: "2px solid #f59e0b", fontWeight: 600 } : {}) }}>
                🇩🇪 DE→KU
              </button>
            </>}
          </div>
          {/* 📚 Status-Karte: macht das grosse Basis-Lexikon UNÜBERSEHBAR */}
          {istKurmanci && (
            <div className="wow-card" style={{ padding: "10px 14px", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap",
              border: basisStatus === "fehler" ? "1px solid rgba(248,113,113,0.6)" : "1px solid rgba(245,158,11,0.35)" }}>
              <span style={{ fontSize: 18 }}>📚</span>
              {basisStatus === "ok" && (
                <span style={{ fontSize: 13, flex: 1, minWidth: 220 }}>
                  <strong>{(basisKu + basisDe).toLocaleString("de-CH")} Basis-Einträge geladen</strong>
                  {" "}({basisKu.toLocaleString("de-CH")} KU→DE · {basisDe.toLocaleString("de-CH")} DE→KU) —
                  die 🔍 Suche findet ALLES: dein Wörterbuch und das grosse Basis-Lexikon (Treffer unten).
                </span>
              )}
              {basisStatus === "laedt" && <span style={{ fontSize: 13, opacity: 0.75 }}>Basis-Lexikon lädt …</span>}
              {basisStatus === "fehler" && (<>
                <span style={{ fontSize: 13, color: "#f87171", flex: 1, minWidth: 220 }}>
                  Basis-Lexikon konnte nicht geladen werden (offline? alter Cache?) — Seite hart neu laden oder:
                </span>
                <button style={{ fontSize: 12.5, fontWeight: 600 }} onClick={ladeBasis}>🔄 Neu laden</button>
              </>)}
            </div>
          )}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button aria-pressed={thema === "alle"} onClick={() => setThema("alle")}
              style={thema === "alle" ? { outline: "2px solid #f59e0b" } : undefined}>
              Alle ({woerter.length})
            </button>
            {themen.map((t) => {
              // 500er #74: frei gewähltes Thema-Emoji gewinnt vor dem Lexikon-Fallback
              const ico = themaEmoji(db, t) ?? LEXIKON_KURMANCI.find((x) => x.thema === t)?.ico ?? "🏷";
              // LX-022: Gefestigt-Anteil (srsWdh ≥ 3) direkt am Themen-Chip
              const imThema = woerter.filter((w) => w.thema === t);
              const fest = imThema.filter((w) => (w.srsWdh ?? 0) >= 3).length;
              const pz = imThema.length ? Math.round((fest / imThema.length) * 100) : 0;
              return (
                <button key={t} aria-pressed={thema === t} onClick={() => setThema(t)} data-e2e="thema-chip"
                  title={`${fest}/${imThema.length} gefestigt`}
                  style={{ fontSize: 13, ...(thema === t ? { outline: "2px solid #f59e0b" } : {}) }}>
                  {ico} {t}
                  <span style={{ fontSize: 10, marginLeft: 4, color: pz >= 80 ? "#34d399" : pz > 0 ? "#fbbf24" : "inherit", opacity: pz > 0 ? 0.9 : 0.45 }}>{pz}%</span>
                </button>
              );
            })}
          </div>
          {/* 🎚 Filter: Niveau · Wortart · Status (kombinierbar mit Thema/Suche) */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <select value={fNiveau} onChange={(e) => setFNiveau(e.target.value)} aria-label="Niveau-Filter" style={{ fontSize: 12.5 }}>
              <option value="alle">Niveau: alle</option>
              {["A1", "A2", "B1", "B2", "C1", "C2"].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <select value={fArt} onChange={(e) => setFArt(e.target.value)} aria-label="Wortart-Filter" style={{ fontSize: 12.5 }}>
              <option value="alle">Wortart: alle</option>
              {["substantiv", "verb", "adjektiv", "adverb", "phrase", "zahl", "pronomen", "partikel"].map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} aria-label="Status-Filter" style={{ fontSize: 12.5 }}>
              <option value="alle">Status: alle</option>
              <option value="neu">🆕 ungelernt</option>
              <option value="gelernt">✅ gelernt</option>
              <option value="faellig">🔁 wiederholen (fällig)</option>
              <option value="heute">📅 heute lernen</option>
              <option value="favoriten">⭐ Favoriten</option>
              <option value="schwer">🧗 schwer</option>
              <option value="drill">🔥 Härtefall-Stapel</option>
              <option value="eigene">✍️ eigene Wörter</option>
            </select>
            {/* 500er #69: Sortierung wählbar */}
            <select value={sortier} onChange={(e) => setSortier(e.target.value as typeof sortier)} aria-label="Sortierung" style={{ fontSize: 12.5 }}>
              <option value="standard">Sortierung: Standard</option>
              <option value="alpha">🔤 alphabetisch</option>
              <option value="neueste">🆕 neueste zuerst</option>
              <option value="faellig">⏰ fälligste zuerst</option>
            </select>
            {(fNiveau !== "alle" || fArt !== "alle" || fStatus !== "alle") && (
              <span style={{ fontSize: 12, opacity: 0.65 }}>{gefiltert.length} Treffer
                <button style={{ fontSize: 11.5, marginLeft: 6 }}
                  onClick={() => { setFNiveau("alle"); setFArt("alle"); setFStatus("alle"); }}>✕ zurücksetzen</button>
              </span>
            )}
          </div>
          {/* 📚 LX-063: Themen-Dossier, sobald ein Thema gewählt ist */}
          {thema !== "alle" && woerter.length > 0 && (() => {
            const imThema = woerter.filter((w) => w.thema === thema);
            const fest = imThema.filter((w) => (w.srsWdh ?? 0) >= 3).length;
            const faellig = imThema.filter((w) => w.srsFaellig && w.srsFaellig <= heuteIso).length;
            const mitBsp = imThema.filter((w) => w.bsp).length;
            return (
              <div className="wow-card" style={{ padding: 12, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }} data-e2e="dossier">
                <b style={{ fontSize: 13 }}>📚 Dossier „{thema}“</b>
                <span style={{ fontSize: 12, opacity: 0.7 }}>{imThema.length} Wörter · ✅ {fest} gefestigt · 🔁 {faellig} fällig · 📝 {mitBsp} mit Beispielsatz</span>
                {/* 500er #55: Thema umbenennen / zusammenführen */}
                <input value={themaUmbenennen} onChange={(e) => setThemaUmbenennen(e.target.value)} placeholder="umbenennen in …"
                  aria-label="Thema umbenennen" data-e2e="thema-umbenennen-input" style={{ fontSize: 12, width: 140 }} />
                <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="thema-umbenennen" onClick={() => {
                  const neu = themaUmbenennen.trim();
                  if (!neu || neu === thema) { showToast("Neuen Themen-Namen eingeben."); return; }
                  const mische = themen.includes(neu);
                  update(benenneThemaUm(thema, neu));
                  setThema(neu); setThemaUmbenennen("");
                  showToast(mische ? `🔀 „${thema}" mit „${neu}" zusammengeführt` : `✏️ Thema in „${neu}" umbenannt`);
                }}>✏️ Umbenennen</button>
                {/* 500er #74: Thema-Emoji frei wählen */}
                <input value={themaEmoji(db, thema) ?? ""} onChange={(e) => update(setzeThemaEmoji(thema, e.target.value))}
                  placeholder="🏷" maxLength={4} aria-label="Thema-Emoji" data-e2e="thema-emoji"
                  style={{ width: 52, textAlign: "center", fontSize: 16 }} />
                <button className="wow-btn" style={{ fontSize: 11.5, marginLeft: "auto" }} onClick={() => startTraining(imThema.find((w) => !w.srsWdh)?.id ?? imThema[0]?.id)}>🎯 Thema üben</button>
              </div>
            );
          })()}
          {/* 500er #56 + TL-Feature: Bulk-Aktion auf die AUSGEWÄHLTEN Wörter
              (leer = alle gefilterten, rückwärtskompatibel). */}
          {gefiltert.length > 1 && (() => {
            const zielIds = auswahl.size > 0 ? gefiltert.filter((w) => auswahl.has(w.id)).map((w) => w.id) : gefiltert.map((w) => w.id);
            const zielN = zielIds.length;
            const wort = (n: number) => (n === 1 ? "Wort" : "Wörter");
            return (
            <div className="wow-card" style={{ padding: 10, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }} data-e2e="bulk">
              <button className="wow-chip" aria-pressed={bulkModus} onClick={() => { setBulkModus(!bulkModus); if (bulkModus) setAuswahl(new Set()); }}
                style={{ cursor: "pointer", fontSize: 12 }}>⚙️ Bulk ({gefiltert.length})</button>
              {bulkModus && <>
                <span style={{ fontSize: 11.5, opacity: 0.7 }} data-e2e="bulk-auswahl">
                  {auswahl.size > 0 ? `${auswahl.size} ausgewählt` : "keine Auswahl → alle gefilterten"}
                </span>
                <button className="wow-chip" style={{ fontSize: 11, cursor: "pointer" }} data-e2e="bulk-alle"
                  onClick={() => setAuswahl(new Set(gefiltert.map((w) => w.id)))}>☑ Alle</button>
                <button className="wow-chip" style={{ fontSize: 11, cursor: "pointer" }} data-e2e="bulk-keine"
                  onClick={() => setAuswahl(new Set())}>☐ Keine</button>
                <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="bulk-favorit" onClick={() => {
                  update(setzeFavoritFuerWoerter(zielIds, true));
                  showToast(`⭐ ${zielN} ${wort(zielN)} favorisiert`);
                }}>⭐ Favorit ({zielN})</button>
                <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="bulk-unfavorit" onClick={() => {
                  update(setzeFavoritFuerWoerter(zielIds, false));
                  showToast(`☆ Favorit bei ${zielN} ${wort(zielN)} entfernt`);
                }}>☆ Entfernen</button>
                <input value={bulkThema} onChange={(e) => setBulkThema(e.target.value)} placeholder="Thema setzen …"
                  aria-label="Bulk-Thema" style={{ fontSize: 12, width: 140 }} />
                <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="bulk-thema" onClick={() => {
                  if (!bulkThema.trim()) { showToast("Thema-Namen eingeben."); return; }
                  update(setzeThemaFuerWoerter(zielIds, bulkThema));
                  showToast(`🏷 ${zielN} ${wort(zielN)} → Thema „${bulkThema.trim()}"`);
                  setBulkThema("");
                }}>🏷 Thema zuweisen ({zielN})</button>
              </>}
            </div>
            );
          })()}
          {woerter.length === 0 ? (
            /* 🧭 LX-083: geführter 3-Schritte-Start statt leerem Hinweis */
            <div className="wow-card" style={{ padding: 20, display: "grid", gap: 10 }} data-e2e="onboarding">
              <b style={{ fontSize: 15 }}>🧭 In 3 Schritten loslegen</b>
              <div style={{ fontSize: 13, lineHeight: 1.7 }}>
                <b>1.</b> 📦 Starter-Lexikon importieren (Knopf oben) — {istKurmanci ? `${LEXIKON_KURMANCI_ANZAHL} Kurmancî-Wörter` : "kuratierte Wörter"} mit Beispielen.<br />
                <b>2.</b> 🎛 Im 🎯 Training das Tagesziel prüfen (Standard passt für den Anfang).<br />
                <b>3.</b> 🕸 Im Lern-Graph das Startnetz laden — dann weiß RED, was worauf aufbaut.
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button className="wow-btn" onClick={() => setTab("neu")}>✍️ Oder erstes eigenes Wort anlegen</button>
                {onNavigate && <button className="wow-btn" onClick={() => onNavigate("knowledge")}>🧠 Zu den Notizen</button>}
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 6 }}>
              {gefiltert.slice(0, LISTE_KAPPE).map((w) => (
                <div key={w.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {/* TL-Feature: Auswahl-Häkchen nur im Bulk-Modus (Sibling, nicht im Button) */}
                  {bulkModus && (
                    <input type="checkbox" checked={auswahl.has(w.id)} onChange={() => toggleAuswahl(w.id)}
                      aria-label={`„${w.wort}" auswählen`} data-e2e="bulk-check"
                      style={{ width: 18, height: 18, flexShrink: 0, cursor: "pointer" }} />
                  )}
                  <button className="wow-card"
                    onClick={() => setGewaehlt(w)}
                    style={{ flex: 1, minWidth: 0, padding: "10px 14px", textAlign: "left", cursor: "pointer", display: "flex", gap: 10, alignItems: "center",
                      ...(bulkModus && auswahl.has(w.id) ? { outline: "2px solid #f59e0b" } : {}) }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong>{w.emoji ? w.emoji + " " : ""}<span lang={aktivLang}>{w.wort}</span></strong>
                      <span style={{ opacity: 0.65 }}> — {w.uebers}</span>
                    </div>
                    {/* 🗣 LX-065: Soranî-Variante direkt in der Liste */}
                    {istKurmanci && w.dialekt?.sorani && <span style={{ fontSize: 10.5, opacity: 0.5 }} title="Soranî-Variante">so. {w.dialekt.sorani}</span>}
                    <span style={{ fontSize: 11, opacity: 0.55 }}>{w.niveau}</span>
                    {w.favorit && <span>⭐</span>}
                    {w.srsWdh !== undefined && <span style={{ fontSize: 11, color: "#34d399" }}>✓</span>}
                  </button>
                </div>
              ))}
              {gefiltert.length > LISTE_KAPPE && (
                <p style={{ fontSize: 12, opacity: 0.6, textAlign: "center" }}>
                  {gefiltert.length - 120} weitere — Suche verfeinern.
                </p>
              )}
              {gefiltert.length === 0 && (
                <p style={{ fontSize: 13, opacity: 0.65, textAlign: "center", padding: 12 }}>
                  Kein Treffer in deinem Wörterbuch — unten im 📚 Basis-Lexikon suchen
                  oder unter ➕ als eigenes Wort anlegen.
                </p>
              )}
            </div>
          )}
          {/* 📚 Basis-Lexikon: read-only, DB-schonend (Kurmancî + Türkisch) */}
          {(istKurmanci || istTuerkisch) && <BasisTreffer suche={suche} richtung={basisRichtung} onWaehle={setBasisGewaehlt} />}
        </div>
      ))}

      {tab === "grammatik" && (
        <Suspense fallback={<p style={{ opacity: 0.6, padding: 16 }}>📐 Grammatik lädt …</p>}>
          <GrammatikStudio showToast={showToast} />
        </Suspense>
      )}

      {tab === "alphabet" && (
        <div style={{ display: "grid", gap: 12 }}>
          <AlphabetTrainer />
          <MinimalPaare />
        </div>
      )}

      {tab === "verben" && <VerbKonjugator />}

      {/* 📖/📊/🎓/🎧 — wieder verdrahtete Bausteine (waren nach Parallel-Merge verwaist) */}
      {tab === "reader" && <LexisReader showToast={showToast} sprache={lexis.aktiv} istKurmanci={istKurmanci} />}
      {tab === "statistik" && <LexisStatsPanel />}
      {tab === "pruefung" && <LexisPruefung showToast={showToast} sprache={lexis.aktiv} />}
      {tab === "audio" && <LexisAudio showToast={showToast} sprache={lexis.aktiv} onZumWoerterbuch={() => setTab("woerterbuch")} />}

      {tab === "training" && (
        <div style={{ display: "grid", gap: 12 }}>
          <LernEinstellungen showToast={showToast} />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {([["karten", "🎴 Karten (SM-2)"], ["quiz", "❓ Quiz"], ["memory", "🃏 Memory"], ["schreiben", "✍️ Diktat"], ["satz", "📝 Sätze"], ["hoeren", "🔊 Hören"], ["duell", "🤝 Duell"], ["puzzle", "🧩 Satzbau"]] as [TrainModus, string][]).map(([m, label]) => (
              <button key={m} aria-pressed={trainModus === m}
                onClick={() => setTrainModus(m)}
                style={{ fontSize: 13, ...(trainModus === m ? { outline: "2px solid #f59e0b" } : {}) }}>
                {label}
              </button>
            ))}
          </div>
          {trainModus === "karten" && (() => {
            // Session startet neu, wenn Wörter dazukommen ODER die 🎛-Config
            // sich ändert (die Warteschlange ist bewusst eingefroren)
            const lc = leseLernConfig(db);
            const lcKey = [lc.niveaus.join(","), lc.themen.join(","), lc.wortarten.join(","), lc.maxWdhProTag, lexis.tagesziel].join("|");
            return <LexisTraining key={`${trainStart ?? "plan"}-${woerter.length}-${lcKey}`} startWortId={trainStart} onFertig={() => setTab("woerterbuch")} />;
          })()}
          {trainModus === "quiz" && <LexisQuiz onFertig={() => setTrainModus("karten")} />}
          {trainModus === "memory" && <LexisMemory onFertig={() => setTrainModus("karten")} />}
          {trainModus === "schreiben" && <SchreibDiktat onFertig={() => setTrainModus("karten")} />}
          {trainModus === "satz" && <SatzTraining onFertig={() => setTrainModus("karten")} />}
          {trainModus === "hoeren" && <HoerQuiz onFertig={() => setTrainModus("karten")} />}
          {trainModus === "duell" && <FamilienQuiz onFertig={() => setTrainModus("karten")} />}
          {trainModus === "puzzle" && <SatzbauPuzzle onFertig={() => setTrainModus("karten")} />}
          <LexisUebungsStudio />
          {/* 🔊 LX-078: gilt für alle Vorlese-Buttons der App */}
          <StimmenWahl />
        </div>
      )}

      {tab === "reber" && (
        <div style={{ display: "grid", gap: 12 }}>
          <KampagnenPanel showToast={showToast} />
          <ReberChat showToast={showToast} />
        </div>
      )}

      {tab === "kultur" && (
        <div style={{ display: "grid", gap: 12 }}>
          <KulturBereich woerter={woerter}
            onWort={(w) => { setGewaehlt(w); setTab("woerterbuch"); }} />
          {/* 🎭 LX-039: Falsche Freunde — sieht deutsch aus, heißt was anderes */}
          <div className="wow-card" style={{ padding: 14 }} data-e2e="falsche-freunde">
            <b style={{ fontSize: 13 }}>🎭 Falsche Freunde (KU ↔ DE)</b>
            <div style={{ fontSize: 11.5, opacity: 0.6, margin: "4px 0 8px" }}>Diese Wörter sehen deutsch aus — bedeuten aber etwas ganz anderes.</div>
            <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))" }}>
              {FALSCHE_FREUNDE.map((f) => (
                <div key={f.wort} className="wow-card" style={{ padding: 10, fontSize: 12.5 }}>
                  <b>{f.wort}</b> = {f.kuBedeutung}
                  <div style={{ opacity: 0.65, marginTop: 2 }}>≠ dt. „{f.deWort}“ ({f.deBedeutung})</div>
                  {f.hinweis && <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>{f.hinweis}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "neu" && (
        <div className="wow-card" style={{ padding: 16, display: "grid", gap: 10, maxWidth: 560 }}>
          <strong>➕ Eigenes Wort ins Wörterbuch</strong>
          <input value={neuWort} onChange={(e) => setNeuWort(e.target.value)} placeholder={`Wort (${meta.eigenname})`} aria-label="Neues Wort" />
          {istKurmanci && <HawarLeiste onZeichen={(z) => setNeuWort((v) => v + z)} />}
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
          {/* 500er #59: Aussprache-Feld auch für eigene Wörter */}
          <input value={neuAussprache} onChange={(e) => setNeuAussprache(e.target.value)} placeholder="🗣 Aussprache (optional)" aria-label="Aussprache" />
          <button onClick={wortHinzufuegen} style={{ fontWeight: 600, justifySelf: "start" }}>Speichern</button>

          {/* 📥 Datei-/Listen-Import: eigene Quellen in Masse (additiv, duplikatsicher) */}
          <div style={{ marginTop: 10, paddingTop: 12, borderTop: "1px dashed rgba(148,163,184,0.35)" }}>
            <strong style={{ fontSize: 14 }}>📥 Liste importieren</strong>
            <p style={{ fontSize: 12, opacity: 0.7, margin: "4px 0 8px" }}>
              CSV/TSV (wort;übersetzung;thema) oder JSON-Array — Duplikate werden übersprungen.
            </p>
            <textarea value={importText} rows={4}
              onChange={(e) => setImportText(e.target.value)}
              aria-label="Import-Liste"
              placeholder={"av;Wasser;Essen\nnan;Brot;Essen"}
              style={{ width: "100%", fontFamily: "ui-monospace, monospace", fontSize: 12.5 }} />
            {/* 500er #65: Import-Vorschau — erste 5 erkannte Zeilen vor dem Import */}
            {importText.trim() && (() => {
              const vorschau = parseEigeneListe(importText);
              if (vorschau.length === 0) return <p style={{ fontSize: 11.5, color: "#f87171", margin: "4px 0 0" }} data-e2e="import-vorschau">⚠️ Kein gültiges Wortpaar erkannt (Format: wort;übersetzung).</p>;
              return (
                <div style={{ fontSize: 11.5, opacity: 0.8, margin: "6px 0 0" }} data-e2e="import-vorschau">
                  👁 Vorschau ({vorschau.length} erkannt): {vorschau.slice(0, 5).map((v, i) => (
                    <span key={i}>{i > 0 ? " · " : ""}<b>{v.wort}</b>→{v.uebers}{v.thema ? ` (${v.thema})` : ""}</span>
                  ))}{vorschau.length > 5 ? " …" : ""}
                </div>
              );
            })()}
            <div style={{ display: "flex", gap: 8, marginTop: 6, alignItems: "center", flexWrap: "wrap" }}>
              <button style={{ fontWeight: 600 }} onClick={() => {
                const liste = parseEigeneListe(importText);
                if (!liste.length) { showToast("Nichts erkannt — Format: wort;übersetzung je Zeile."); return; }
                const vorher = woerter.length;
                update(importiereEigeneListe(liste));
                const neu = (lexis.sprachen[lexis.aktiv]?.woerter.length ?? vorher) - vorher;
                showToast(`✅ ${neu} neue Wörter importiert (${liste.length - neu} Duplikate übersprungen).`);
                setImportText("");
              }}>⬆️ Importieren</button>
              <label style={{ fontSize: 12.5, cursor: "pointer", opacity: 0.85 }}>
                📄 Datei wählen…
                <input type="file" accept=".csv,.tsv,.txt,.json" style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    const r = new FileReader();
                    r.onload = () => setImportText(String(r.result ?? ""));
                    r.readAsText(f);
                  }} />
              </label>
            </div>
          </div>

          {/* 500er #73: Sammel-Duplikatsprüfer — eigene Wörter, die auch im Basis-Lexikon stehen */}
          {(istKurmanci || istTuerkisch) && woerter.length > 0 && (() => {
            const basis = basisLexikonSync(istTuerkisch ? "tr" : "ku");
            if (!basis) return null;
            const basisLemmata = new Set(basis.eintraege.map((e) => e.w.toLowerCase()));
            const auchImBasis = woerter.filter((w) => w.quelle === "eigen" && basisLemmata.has(w.wort.toLowerCase()));
            if (auchImBasis.length === 0) return null;
            return (
              <div style={{ marginTop: 10, paddingTop: 12, borderTop: "1px dashed rgba(148,163,184,0.35)" }} data-e2e="dup-pruefer">
                <strong style={{ fontSize: 14 }}>🔍 {auchImBasis.length} eigene Wörter stehen auch im Basis-Lexikon</strong>
                <p style={{ fontSize: 12, opacity: 0.7, margin: "4px 0 0" }}>
                  Das ist kein Fehler — dein eigener Eintrag (mit deinem Lernstand) bleibt maßgeblich.
                  Für diese Wörter gibt es im Basis-Lexikon aber oft zusätzliche Beispiele/Aussprache:
                  {" "}{auchImBasis.slice(0, 8).map((w) => w.wort).join(", ")}{auchImBasis.length > 8 ? " …" : ""}
                </p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
