import { lazy, Suspense, useEffect, useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../../components/wow/WowBits";
import { useDB } from "../../../../hooks/useDB";
import { useDebounce } from "../../../../hooks/useDebounce";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisNiveau, LexisWort, LexisWortart } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { LEXIS_SPRACHEN, lexisSprachMeta } from "../data/lexisSprachen";
import { LEXIKON_KURMANCI } from "../data/lexikonKurmanci";
import {
  addEigenesWort, heutePlan,
  leseLernConfig, leseLexis, lexisStats, migriereSprachenAltbestand,
  setzeAktiveSprache, setzeFavoritBulk, setzeThemaBulk, sucheWoerter,
} from "../services/LexisService";
import { LexisStarterKarten } from "./LexisStarterKarten";
import { WortSeite } from "./WortSeite";
import { AlphabetTrainer } from "./AlphabetTrainer";
import { LexisTraining } from "./LexisTraining";
import { FamilienQuiz, HoerQuiz, LexisMemory, LexisQuiz, LexisUebungsStudio } from "./LexisSpiele";
import { HawarLeiste, SatzTraining, SatzbauPuzzle, SchreibDiktat } from "./LexisSchreiben";
import { VerbKonjugator } from "./VerbKonjugator";
import { MinimalPaare } from "./MinimalPaare";
import { ZahlenTrainer } from "./ZahlenTrainer";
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
import { LexisSprechen } from "./LexisSprechen";
import { LexisSammlungen } from "./LexisSammlungen";
import { LexisLernpfad } from "./LexisLernpfad";
import { LexisZiele } from "./LexisZiele";
import { LexisKollokationen } from "./LexisKollokationen";
import { WissensKarte } from "./WissensKarte";
import { VokabelTabelle } from "./VokabelTabelle";
/* Grammatik-Studio lazy: die GRAMM-Daten bleiben aus dem LexisView-Chunk (Audit D3) */
const GrammatikStudio = lazy(() => import("./GrammatikStudio").then((m) => ({ default: m.GrammatikStudio })));
import { basisLexikonSync, importiereEigeneListe, ladeBasisLexikon, parseEigeneListe } from "../services/LexikonService";
import type { LexikonEintrag, LexikonRichtung } from "../services/LexikonService";

/* 📖 RED LEXIS — „Lernen. Verstehen. Denken. Leben."
 * v1: Wörterbuch mit Wortseiten, Hawar-Alphabet, SM-2-Training, eigene
 * Wörter — sprachagnostisch (Registry), Kurmancî als erste Sprache.
 * Stufe 2 bringt den RED-Lexis-Assistenten, Wörter im Universum-Graph, Quiz & Missionen. */

type LexisTab = "woerterbuch" | "tabelle" | "karte" | "grammatik" | "alphabet" | "verben" | "training" | "reber" | "kultur" | "reader" | "statistik" | "pruefung" | "audio" | "sprechen" | "sammlungen" | "lernpfad" | "ziele" | "kollokationen" | "neu";
type TrainModus = "karten" | "quiz" | "memory" | "schreiben" | "satz" | "hoeren" | "duell" | "puzzle" | "zahlen";

/* LEXIS-AUFTRAG P0: fünf Hauptbereiche statt einer 19-Tab-Wolke. Der Bereich
 * wird vom aktiven Tab ABGELEITET (kein zweiter State) — alle bestehenden
 * setTab-Aufrufe und Direktsprünge funktionieren unverändert weiter. */
type LexisBereich = "heute" | "kurs" | "ueben" | "entdecken" | "fortschritt";
const BEREICHE: [LexisBereich, string][] = [
  ["heute", "🌅 Heute"],
  ["kurs", "🪜 Kurs"],
  ["ueben", "🎯 Üben"],
  ["entdecken", "🔎 Entdecken"],
  ["fortschritt", "📊 Fortschritt"],
];
const TAB_BEREICH: Record<LexisTab, LexisBereich> = {
  training: "heute",
  lernpfad: "kurs", grammatik: "kurs", reber: "kurs",
  audio: "ueben", sprechen: "ueben", alphabet: "ueben", verben: "ueben",
  woerterbuch: "entdecken", tabelle: "entdecken", karte: "entdecken", reader: "entdecken",
  kultur: "entdecken", kollokationen: "entdecken", sammlungen: "entdecken", neu: "entdecken",
  statistik: "fortschritt", ziele: "fortschritt", pruefung: "fortschritt",
};

interface LexisViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
  /** App-Navigation (optional): Wissens-Bereich, Lern-Netz und die per P0
   * verlinkten Sprach-Werkzeuge (Foto-Vokabeln, Word-Galaxy, Statistik-Studio). */
  onNavigate?: (ziel: "knowledge" | "lexisgraph" | "fotovokabeln" | "wordgalaxy" | "lexisstats") => void;
}

export function LexisView({ showToast, onNavigate }: LexisViewProps) {
  const [db, update] = useDB();
  // P0.3: Standard ist „Heute" (Training/Tagesplan) — ein Wörterbuch ist ein
  // Hilfsmittel, nicht der Start einer Lern-App.
  const [tab, setTab] = useState<LexisTab>("training");
  const [suche, setSuche] = useState("");
  // 500er #454: Tippen bleibt fluessig — gefiltert wird mit dem verzoegerten Wert
  const sucheAktiv = useDebounce(suche);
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
  const basisRichtung: LexikonRichtung = istTuerkisch ? "tr" : richtung;
  const plan = heutePlan(db);
  const themen = [...new Set(woerter.map((w) => w.thema))];

  const heuteIso = iso(new Date());
  const statusPasst = (w: LexisWort): boolean => {
    switch (fStatus) {
      case "neu": return w.srsWdh === undefined;
      case "gelernt": return w.srsWdh !== undefined;
      case "faellig": return w.srsWdh !== undefined && (!w.srsFaellig || w.srsFaellig <= heuteIso);
      case "heute": return plan.neu.some((x) => x.id === w.id) || plan.wdh.some((x) => x.id === w.id);
      case "favoriten": return w.favorit;
      case "schwer": return (w.srsEf ?? 2.5) < 2.3;
      case "eigene": return w.quelle === "eigen";
      default: return true;
    }
  };
  const vorsortiert = sucheWoerter(
    (thema === "alle" ? woerter : woerter.filter((w) => w.thema === thema))
      .filter((w) => (fNiveau === "alle" || w.niveau === fNiveau)
        && (fArt === "alle" || w.art === fArt)
        && statusPasst(w)),
    sucheAktiv,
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
      aussprache: neuAussprache,
    }));
    showToast(`✅ „${neuWort.trim()}" ins Wörterbuch aufgenommen.`);
    setNeuWort(""); setNeuUebers(""); setNeuBsp(""); setNeuBspUe(""); setNeuThema(""); setNeuAussprache("");
  };

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#f59e0b" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "var(--red-ink-warn)" }}>📖 RED LEXIS · SPRACH-ÖKOSYSTEM</p>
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
          const sp = lexis.sprachen[s.code];
          const waehlbar = s.status === "bereit" || (sp?.woerter?.length ?? 0) > 0;
          // 500er #67: Fortschritt je Sprache direkt am Wähler (x Wörter · y sitzen)
          const anzahl = sp?.woerter?.length ?? 0;
          const gefestigt = sp?.woerter?.filter((w) => (w.srsWdh ?? 0) >= 2).length ?? 0;
          return (
          <button key={s.code}
            disabled={!waehlbar}
            aria-pressed={lexis.aktiv === s.code}
            title={waehlbar ? s.name : `${s.name} — Inhalte folgen`}
            onClick={() => {
              update(setzeAktiveSprache(s.code));
              setTab("woerterbuch"); setGewaehlt(null); setBasisGewaehlt(null); setThema("alle");
            }}
            style={{
              fontSize: 13, opacity: waehlbar ? 1 : 0.4,
              outline: lexis.aktiv === s.code ? "2px solid #f59e0b" : "none",
            }}>
            {s.ico} {s.eigenname}{waehlbar ? "" : " · bald"}
            {anzahl > 0 && <span style={{ fontSize: 10.5, opacity: 0.65 }} data-e2e="sprache-stand"> · {anzahl} W · {gefestigt} sitzen</span>}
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

      {/* P0.2: Zwei-Ebenen-Navigation — 5 Hauptbereiche, darunter nur die
       * Funktionen des aktiven Bereichs (statt 19 Tabs auf einmal). */}
      {(() => {
        const bereich = TAB_BEREICH[tab];
        const bereichTabs: Record<LexisBereich, [LexisTab, string][]> = {
          heute: [["training", "🎯 Training"]],
          kurs: [
            ["lernpfad", "🪜 Lernpfad"],
            ...(lexis.aktiv === "de" ? [["grammatik", "📐 Grammatik"] as [LexisTab, string]] : []),
            ...(istKurmanci ? [["reber", "🦁 Kampagnen"] as [LexisTab, string]] : []),
          ],
          ueben: [
            ["audio", "🎧 Hören"],
            ["sprechen", "🎙 Aussprache"],
            ...(istKurmanci ? [["alphabet", "🔤 Alphabet"] as [LexisTab, string], ["verben", "🔀 Verben"] as [LexisTab, string]] : []),
          ],
          entdecken: [
            ["woerterbuch", "📖 Wörterbuch"],
            ["tabelle", "📋 Tabelle"],
            ["karte", "🗺 Karte"],
            ["reader", "📖 Reader"],
            ...(istKurmanci ? [["kultur", "🎭 Kultur"] as [LexisTab, string]] : []),
            ["kollokationen", "🔗 Kollokationen"],
            ["sammlungen", "🗂 Sammlungen"],
            ["neu", "➕ Eigenes Wort"],
          ],
          fortschritt: [
            ["statistik", "📊 Statistik"],
            ["ziele", "🎯 Ziele"],
            // P0.7: ehrlicher Name — geprüft wird Wortschatz, kein volles Sprachniveau.
            ["pruefung", "🎓 Wortschatz-Check"],
          ],
        };
        // P0.4: verlinkte Sprach-Werkzeuge (bleiben eigene Module, erreichbar aus Lexis)
        const bereichLinks: Partial<Record<LexisBereich, [Parameters<NonNullable<LexisViewProps["onNavigate"]>>[0], string][]>> = {
          ueben: [["fotovokabeln", "📸 Foto-Vokabeln ↗"]],
          entdecken: [["lexisgraph", "🕸 Lern-Netz ↗"], ["wordgalaxy", "🌌 Word-Galaxy ↗"]],
          fortschritt: [["lexisstats", "📈 Statistik-Studio ↗"]],
        };
        return (
          <>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="tablist" aria-label="Lexis-Bereiche">
              {BEREICHE.map(([b, label]) => (
                <button key={b} aria-pressed={bereich === b}
                  onClick={() => { const erster = bereichTabs[b][0]?.[0] ?? "woerterbuch"; setTab(erster); setGewaehlt(null); if (erster === "training") setTrainStart(null); }}
                  style={bereich === b ? { outline: "2px solid #f59e0b", fontWeight: 700 } : undefined}>
                  {label}
                </button>
              ))}
            </div>
            {(bereichTabs[bereich].length > 1 || bereichLinks[bereich]) && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} aria-label={`Funktionen im Bereich ${bereich}`}>
                {bereichTabs[bereich].map(([t, label]) => (
                  <button key={t} className="wow-chip" aria-pressed={tab === t}
                    onClick={() => { setTab(t); setGewaehlt(null); }}
                    style={{ cursor: "pointer", ...(tab === t ? { outline: "2px solid #f59e0b", fontWeight: 600 } : {}) }}>
                    {label}
                  </button>
                ))}
                {onNavigate && (bereichLinks[bereich] ?? []).map(([ziel, label]) => (
                  <button key={ziel} className="wow-chip" style={{ cursor: "pointer", opacity: 0.85 }} onClick={() => onNavigate(ziel)}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </>
        );
      })()}

      {tab === "woerterbuch" && basisGewaehlt && !gewaehlt && (
        <BasisWortSeite eintrag={basisGewaehlt} richtung={basisRichtung}
          onWaehle={(e) => setBasisGewaehlt(e)}
          onZurueck={() => setBasisGewaehlt(null)}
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

      {/* 📋 Vokabel-Tabelle (Notion-artige Datenbank-Ansicht der persönlichen Wörter) */}
      {tab === "tabelle" && (
        <VokabelTabelle sprache={lexis.aktiv}
          onWortOeffnen={(w) => { setGewaehlt(w); setBasisGewaehlt(null); setTab("woerterbuch"); }} />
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
                <span style={{ fontSize: 13, color: "var(--red-ink-schlecht)", flex: 1, minWidth: 220 }}>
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
              const ico = LEXIKON_KURMANCI.find((x) => x.thema === t)?.ico ?? "🏷";
              // LX-022: Gefestigt-Anteil (srsWdh ≥ 3) direkt am Themen-Chip
              const imThema = woerter.filter((w) => w.thema === t);
              const fest = imThema.filter((w) => (w.srsWdh ?? 0) >= 3).length;
              const pz = imThema.length ? Math.round((fest / imThema.length) * 100) : 0;
              return (
                <button key={t} aria-pressed={thema === t} onClick={() => setThema(t)} data-e2e="thema-chip"
                  title={`${fest}/${imThema.length} gefestigt`}
                  style={{ fontSize: 13, ...(thema === t ? { outline: "2px solid #f59e0b" } : {}) }}>
                  {ico} {t}
                  <span style={{ fontSize: 10, marginLeft: 4, color: pz >= 80 ? "var(--red-ink-gut)" : pz > 0 ? "var(--red-ink-warn)" : "inherit", opacity: pz > 0 ? 0.9 : 0.45 }}>{pz}%</span>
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
          {/* 500er #56: Bulk-Aktion auf die aktuell gefilterte Auswahl */}
          {(fNiveau !== "alle" || fArt !== "alle" || fStatus !== "alle" || thema !== "alle" || suche.trim() !== "") && gefiltert.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", fontSize: 12.5 }} data-e2e="bulk-aktionen">
              <span style={{ opacity: 0.6 }}>Auswahl ({gefiltert.length}):</span>
              <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="bulk-favorit"
                onClick={() => { update(setzeFavoritBulk(gefiltert.map((w) => w.id), true)); showToast(`⭐ ${gefiltert.length} Wörter als Favorit markiert.`); }}>
                ⭐ Alle → Favorit
              </button>
              <select defaultValue="" aria-label="Thema für Auswahl setzen" data-e2e="bulk-thema" style={{ fontSize: 12 }}
                onChange={(e) => {
                  const z = e.target.value;
                  if (!z) return;
                  update(setzeThemaBulk(gefiltert.map((w) => w.id), z));
                  showToast(`🏷 ${gefiltert.length} Wörter → Thema „${z}".`);
                  e.target.value = "";
                }}>
                <option value="">→ Thema setzen…</option>
                {themen.filter((t) => t && t !== thema).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}
          {/* 📚 LX-063: Themen-Dossier, sobald ein Thema gewählt ist */}
          {thema !== "alle" && woerter.length > 0 && (() => {
            const imThema = woerter.filter((w) => w.thema === thema);
            const fest = imThema.filter((w) => (w.srsWdh ?? 0) >= 3).length;
            const faellig = imThema.filter((w) => w.srsFaellig && w.srsFaellig <= iso(new Date())).length;
            const mitBsp = imThema.filter((w) => w.bsp).length;
            return (
              <div className="wow-card" style={{ padding: 12, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }} data-e2e="dossier">
                <b style={{ fontSize: 13 }}>📚 Dossier „{thema}“</b>
                <span style={{ fontSize: 12, opacity: 0.7 }}>{imThema.length} Wörter · ✅ {fest} gefestigt · 🔁 {faellig} fällig · 📝 {mitBsp} mit Beispielsatz</span>
                <button className="wow-btn" style={{ fontSize: 11.5, marginLeft: "auto" }} onClick={() => startTraining(imThema.find((w) => !w.srsWdh)?.id ?? imThema[0]?.id)}>🎯 Thema üben</button>
              </div>
            );
          })()}
          {woerter.length === 0 ? (
            /* 🧭 LX-083: geführter 3-Schritte-Start statt leerem Hinweis */
            <div className="wow-card" style={{ padding: 20, display: "grid", gap: 10 }} data-e2e="onboarding">
              <b style={{ fontSize: 15 }}>🧭 In 3 Schritten loslegen</b>
              <div style={{ fontSize: 13, lineHeight: 1.7 }}>
                <b>1.</b> 📦 Starter-Lexikon importieren (Knopf oben) — {istKurmanci ? "303 Kurmancî-Wörter" : "kuratierte Wörter"} mit Beispielen.<br />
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
              {gefiltert.slice(0, 120).map((w) => (
                <button key={w.id} className="wow-card"
                  onClick={() => setGewaehlt(w)}
                  style={{ padding: "10px 14px", textAlign: "left", cursor: "pointer", display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong>{w.emoji ? w.emoji + " " : ""}{w.wort}</strong>
                    <span style={{ opacity: 0.65 }}> — {w.uebers}</span>
                  </div>
                  {/* 🗣 LX-065: Soranî-Variante direkt in der Liste */}
                  {istKurmanci && w.dialekt?.sorani && <span style={{ fontSize: 10.5, opacity: 0.5 }} title="Soranî-Variante">so. {w.dialekt.sorani}</span>}
                  <span style={{ fontSize: 11, opacity: 0.55 }}>{w.niveau}</span>
                  {w.favorit && <span>⭐</span>}
                  {w.srsWdh !== undefined && <span style={{ fontSize: 11, color: "var(--red-ink-gut)" }}>✓</span>}
                </button>
              ))}
              {gefiltert.length > 120 && (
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
          {(istKurmanci || istTuerkisch) && <BasisTreffer suche={sucheAktiv} richtung={basisRichtung} onWaehle={setBasisGewaehlt} />}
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
      {tab === "audio" && <LexisAudio showToast={showToast} sprache={lexis.aktiv} />}
      {tab === "sprechen" && <LexisSprechen showToast={showToast} sprache={lexis.aktiv} />}
      {tab === "sammlungen" && <LexisSammlungen showToast={showToast} sprache={lexis.aktiv} />}
      {tab === "lernpfad" && (
        <LexisLernpfad sprache={lexis.aktiv} onNiveauWaehlen={(n) => { setFNiveau(n); setTab("woerterbuch"); }} />
      )}
      {tab === "ziele" && <LexisZiele showToast={showToast} sprache={lexis.aktiv} />}
      {tab === "kollokationen" && <LexisKollokationen sprache={lexis.aktiv} />}

      {tab === "training" && (
        <div style={{ display: "grid", gap: 12 }}>
          {/* P0.3: Heute-Kopf — Begrüssung + Tagesplan auf einen Blick. */}
          {(() => {
            const stunde = new Date().getHours();
            const gruss = stunde < 5 ? "Gute Nacht" : stunde < 11 ? "Guten Morgen" : stunde < 18 ? "Guten Tag" : "Guten Abend";
            const sprachName = LEXIS_SPRACHEN.find((s) => s.code === lexis.aktiv)?.eigenname ?? lexis.aktiv;
            return (
              <div className="wow-card" style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <p className="red-kicker" style={{ margin: 0 }}>{gruss.toUpperCase()} · {sprachName.toUpperCase()}</p>
                  <strong>{plan.wdh.length} Wiederholungen · {plan.neu.length} neue Wörter</strong>
                </div>
                <span className="red-muted" style={{ fontSize: 12 }}>Tagesziel {lexis.tagesziel} · unten weiterlernen ↓</span>
              </div>
            );
          })()}
          <LernEinstellungen showToast={showToast} />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {([["karten", "🎴 Karten (SM-2)"], ["quiz", "❓ Quiz"], ["memory", "🃏 Memory"], ["schreiben", "✍️ Diktat"], ["satz", "📝 Sätze"], ["hoeren", "🔊 Hören"], ["zahlen", "🔢 Zahlen"], ["duell", "🤝 Duell"], ["puzzle", "🧩 Satzbau"]] as [TrainModus, string][]).map(([m, label]) => (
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
            return <LexisTraining key={`${trainStart ?? "plan"}-${woerter.length}-${lcKey}`} startWortId={trainStart} onFertig={() => setTab("woerterbuch")} onZumNetz={onNavigate ? () => onNavigate("lexisgraph") : undefined} />;
          })()}
          {trainModus === "quiz" && <LexisQuiz onFertig={() => setTrainModus("karten")} />}
          {trainModus === "memory" && <LexisMemory onFertig={() => setTrainModus("karten")} />}
          {trainModus === "schreiben" && <SchreibDiktat onFertig={() => setTrainModus("karten")} />}
          {trainModus === "satz" && <SatzTraining onFertig={() => setTrainModus("karten")} />}
          {trainModus === "hoeren" && <HoerQuiz onFertig={() => setTrainModus("karten")} />}
          {trainModus === "zahlen" && <ZahlenTrainer onFertig={() => setTrainModus("karten")} />}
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
          {/* 500er #59: Aussprache auch für eigene Wörter */}
          <input value={neuAussprache} onChange={(e) => setNeuAussprache(e.target.value)}
            placeholder="Aussprache (optional, z. B. [naːn])" aria-label="Aussprache" data-e2e="neu-aussprache" />
          <input value={neuBsp} onChange={(e) => setNeuBsp(e.target.value)} placeholder="Beispielsatz (optional)" aria-label="Beispielsatz" />
          <input value={neuBspUe} onChange={(e) => setNeuBspUe(e.target.value)} placeholder="Beispiel-Übersetzung (optional)" aria-label="Beispiel-Übersetzung" />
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
        </div>
      )}
    </div>
  );
}
