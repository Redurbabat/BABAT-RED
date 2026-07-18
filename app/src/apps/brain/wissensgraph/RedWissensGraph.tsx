import { useEffect, useMemo, useRef, useState } from "react";
import { glaettung, hash } from "../../../utils/canvas";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueUniversum, GRAPH_PALETTEN, GRAPH_STILE, UNI_FARBEN, UNI_TYP_BESCHREIBUNG, UNI_TYP_ICON, UNI_TYP_LABEL } from "./UniversumGraph";
import type { GraphPalette, GraphStil, UniKante, UniKnoten, UniTyp } from "./UniversumGraph";
import { layoutNeueWelt } from "./graphLayouts";
import type { TabId } from "../../../app/redOsSpaces";
import { ladeBlobHerunter, ladeCsvHerunter } from "../../../utils/portabel";
import { CountUp } from "../../../components/CountUp";
import { leseBesuche, lesePaare, maxBesuch, paarSchluessel, type Besuche } from "../wissen/services/NotizBesuche";
import { GRAPH_MARKIERE_KEY } from "../wissen/services/GraphPflegeService";
import { BrainGraphCockpit } from "./BrainGraphCockpit";
import { analyzeGraph } from "./GraphInsights";
import { SynapseLab } from "./SynapseLab";
import type { GraphWorkspace } from "./GraphWorkspaceService";
import { WeltenHub } from "./WeltenHub";
import { berechneMemoryRank } from "../memoryrank/services/MemoryRankService";

/* ============================================================
 * 🌌 RED Universum-Graph — das zweite Gehirn in echtem 3D.
 * ALLE Daten (Notizen, Tags, Ziele, Fächer, Karten, Gewohnheiten,
 * Bücher, Rezepte, Kontakte, Orte) als eine verbundene Galaxie:
 * Zentrum „RED OS" → Space-Hubs → Einträge, plus echte Querkanten
 * ([[Wikilinks]], #tags, Tag↔Eintrag-Treffer quer durch die Spaces).
 *
 * Echtes 3D ohne WebGL/Pakete: deterministisches Cluster-Layout auf
 * Kugeln + 3D-Kräfte-Entspannung (einmal vorberechnet), dann
 * Perspektiv-Projektion auf Canvas 2D mit Tiefen-Nebel und Glow.
 * Ziehen dreht (mit Schwung), Mausrad zoomt, Klick springt in den
 * Bereich. Auto-Rotation aus bei prefers-reduced-motion.
 * ============================================================ */

type P3 = { x: number; y: number; z: number };

/* 🧵 Einstellbare Linien (TEAM SYNAPSE 3D-Ausbau): der Nutzer regelt Stärke,
 * Kurvenform, Fluss-Partikel, Glow und Strichart selbst — live über einen Ref. */
type KantenStil = { staerke: number; kurve: number; fluss: boolean; glow: number; strich: "solid" | "dash" | "dot" | "beam" };
const KANTEN_STD: KantenStil = { staerke: 1, kurve: 1, fluss: true, glow: 0, strich: "solid" };

/* 500er #229: Ein lernknoten führt in den Lern-Graph — dabei den konkreten
 * Knoten mitgeben, damit der Lern-Graph direkt darauf fokussiert (Handoff über
 * sessionStorage, vom Lern-Graph beim Mount gelesen und geleert). */
export const LEXISGRAPH_FOKUS_KEY = "redOs.lexisgraph.fokus";
function merkeGraphFokus(k: UniKnoten): void {
  if (k.typ === "lernknoten" && k.id.startsWith("lernknoten:")) {
    try { sessionStorage.setItem(LEXISGRAPH_FOKUS_KEY, k.id.slice("lernknoten:".length)); } catch { /* egal */ }
  }
}


export function RedWissensGraph({ showToast, onNavigate }: {
  showToast: (m: string) => void; onNavigate: (t: TabId) => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  // 500er #232: Knoten-Kappe (Performance-Regler) — wenig/normal/dicht, gemerkt
  const [kappeFaktor, setKappeFaktor] = useState(() => {
    try { const v = Number(localStorage.getItem("redOs.graphKappe")); return v === 0.5 || v === 2 ? v : 1; } catch { return 1; }
  });
  const kappeWechseln = (v: number) => {
    setKappeFaktor(v);
    try { localStorage.setItem("redOs.graphKappe", String(v)); } catch { /* Session-only */ }
  };
  const { knoten, kanten, gekappt } = useMemo(() => baueUniversum(db, kappeFaktor), [db, kappeFaktor]);
  // #245 Kantenstärke = Beziehungsstärke: je Kante ein Gewicht 0..1 aus bereits
  // vorhandenen Signalen — bevorzugt der MemoryRank-Score der verbundenen Notiz
  // (dieselbe Engine wie das Brain-MemoryRank-Modul), sonst der schon in
  // baueUniversum gezählte Knotengrad (Anzahl Verbindungen = Backlinks/Tags).
  // Rein visuell: skaliert Linienbreite, Deckkraft und Pulsstärke — kein Neu-Layout.
  const kantenGewicht = useMemo(() => {
    const rangScore = new Map<string, number>();
    try {
      for (const e of berechneMemoryRank(db).eintraege) rangScore.set(e.notiz.id, e.score / 100);
    } catch { /* MemoryRank optional → Fallback Knotengrad */ }
    const gradMax = Math.max(1, ...knoten.map((k) => k.grad));
    const gradVon = new Map(knoten.map((k) => [k.id, k.grad / gradMax] as const));
    const wert = (id: string) => rangScore.get(id) ?? gradVon.get(id) ?? 0;
    return kanten.map((e) => Math.max(0, Math.min(1, Math.max(wert(e.von), wert(e.zu)))));
  }, [db, knoten, kanten]);
  const gewichtRef = useRef<number[]>(kantenGewicht);
  gewichtRef.current = kantenGewicht;
  // #245 Umschalter: Beziehungsstärke sichtbar machen (Standard an, umkehrbar → Kern-Ansicht bleibt wählbar)
  const [kantenGewichtAn, setKantenGewichtAn] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.graphKantenGewicht") !== "0"; } catch { return true; }
  });
  const kantenGewichtRef = useRef(kantenGewichtAn);
  kantenGewichtRef.current = kantenGewichtAn;
  const kantenGewichtWechseln = () => setKantenGewichtAn((v) => {
    try { localStorage.setItem("redOs.graphKantenGewicht", v ? "0" : "1"); } catch { /* Session-only */ }
    return !v;
  });
  const [aus, setAus] = useState<Set<UniTyp>>(new Set());
  const [relationAus, setRelationAus] = useState<Set<UniKante["art"]>>(new Set());
  const relationAusRef = useRef(relationAus);
  relationAusRef.current = relationAus;
  const [fokusTiefe, setFokusTiefe] = useState(2);
  const fokusTiefeRef = useRef(fokusTiefe);
  fokusTiefeRef.current = fokusTiefe;
  const [hoverInfo, setHoverInfo] = useState<UniKnoten | null>(null);
  const [fokusInfo, setFokusInfo] = useState<UniKnoten | null>(null);
  // ⏸ HUD-Steuerung (wie in der Referenz: PAUSE / CENTER)
  const [pausiert, setPausiert] = useState(false);
  const pauseRef = useRef(false);
  pauseRef.current = pausiert;
  const steuerRef = useRef<{ zentrieren: () => void; fliegeZu: (id: string) => void; zoomen: (faktor: number) => void } | null>(null);
  // 🎥 Kamera überlebt Engine-Neustarts: jedes db-Update gibt knoten/kanten neue
  // Identität → der Engine-Effekt startet neu und riss die Kamera auf die
  // Start-Position zurück. Muster avRef aus RED Realm; bei Stil-Wechsel bewusst
  // frische Start-Kamera (DNA/Zeitachse haben eigene Blickwinkel).
  const kameraRef = useRef<{ stil: string; yaw: number; pitch: number; zoom: number; blick: { x: number; y: number; z: number } } | null>(null);
  // 500er #227: Fokus-Historie — "" = Übersicht (kein Fokus), sonst Knoten-Id
  const historieRef = useRef<string[]>([]);
  const zurueckFlugRef = useRef(false);
  const [histLen, setHistLen] = useState(0);
  const fokusZurueck = () => {
    const ziel = historieRef.current.pop();
    setHistLen(historieRef.current.length);
    if (ziel === undefined) return;
    if (ziel === "") { steuerRef.current?.zentrieren(); return; }
    zurueckFlugRef.current = true;
    steuerRef.current?.fliegeZu(ziel);
  };
  // 500er #226: Legende (Typ-Chips) ein-/ausblendbar, gemerkt
  const [legendeAn, setLegendeAn] = useState(() => {
    try { return localStorage.getItem("redOs.graphLegende") !== "0"; } catch { return true; }
  });
  const legendeWechseln = () => {
    setLegendeAn((v) => {
      try { localStorage.setItem("redOs.graphLegende", v ? "0" : "1"); } catch { /* Session-only */ }
      return !v;
    });
  };
  // 500er #231: Canvas → PNG-Screenshot
  const screenshot = () => {
    canvasRef.current?.toBlob((b) => {
      if (!b) { showToast("Screenshot fehlgeschlagen."); return; }
      ladeBlobHerunter(`red-universum-${new Date().toISOString().slice(0, 10)}.png`, b);
      showToast("📸 Universum als PNG gespeichert.");
    });
  };
  // 🗺️ Graph-Stil (RED OS S8): Galaxy (Kräfte), Kugel, Scheibe, Baum
  const [stil, setStil] = useState<GraphStil>(() => {
    try {
      const v = localStorage.getItem("redOs.graphStil") as GraphStil | null;
      return v && GRAPH_STILE.some((s) => s.id === v) ? v : "galaxy";
    } catch { return "galaxy"; }
  });
  const stilWechseln = (v: GraphStil) => {
    setStil(v);
    try {
      localStorage.setItem("redOs.graphStil", v);
      // 500er #250: jede Welt merkt sich ihre letzte Palette
      const map = JSON.parse(localStorage.getItem("redOs.graphPaletteJeStil") ?? "{}");
      const gemerkt = map?.[v];
      if (gemerkt && GRAPH_PALETTEN.some((p) => p.id === gemerkt)) {
        setPalette(gemerkt as GraphPalette);
        localStorage.setItem("redOs.graphPalette", gemerkt);
      }
    } catch { /* Session-only */ }
  };
  // 🌈 Farb-Palette (Wissenswelt): Standard / Neon / Matrix / Mono — färbt
  // Kanten & Knoten live um (per Ref, ohne die Engine neu zu starten)
  const [palette, setPalette] = useState<GraphPalette>(() => {
    try {
      const v = localStorage.getItem("redOs.graphPalette") as GraphPalette | null;
      return v && GRAPH_PALETTEN.some((p) => p.id === v) ? v : "standard";
    } catch { return "standard"; }
  });
  const paletteRef = useRef(palette);
  paletteRef.current = palette;
  const paletteWechseln = (v: GraphPalette) => {
    setPalette(v);
    try {
      localStorage.setItem("redOs.graphPalette", v);
      // 500er #250: Palette unter der aktuellen Welt merken
      const map = JSON.parse(localStorage.getItem("redOs.graphPaletteJeStil") ?? "{}");
      const sauber = map && typeof map === "object" ? map : {};
      sauber[stil] = v;
      localStorage.setItem("redOs.graphPaletteJeStil", JSON.stringify(sauber));
    } catch { /* Session-only */ }
  };
  // 🌊 Bewegungs-Intensität (TEAM SYNAPSE): ruhig ↔ lebendig — skaliert Drift,
  // Pulse, Rotation und das neuronale Feuern. Gemerkt; live per Ref (kein Neustart).
  const [bewegung, setBewegung] = useState<number>(() => {
    try { const v = Number(localStorage.getItem("redOs.graphMotion")); return v === 0.4 || v === 1.8 ? v : 1; } catch { return 1; }
  });
  const bewegungRef = useRef(bewegung);
  bewegungRef.current = bewegung;
  const bewegungWechseln = (v: number) => {
    setBewegung(v);
    try { localStorage.setItem("redOs.graphMotion", String(v)); } catch { /* Session-only */ }
  };
  // 🍃 3D-Aus / Leistungs-Modus (TEAM SYNAPSE): flache (orthografische) Projektion,
  // teure Effekte (Drift, Partikel-Fasern, Pulse, Auto-Rotation) aus — für schwache Geräte.
  const [flach, setFlach] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.graph3d") === "0"; } catch { return false; }
  });
  const flachRef = useRef(flach);
  flachRef.current = flach;
  const flachWechseln = () => setFlach((v) => {
    try { localStorage.setItem("redOs.graph3d", v ? "1" : "0"); } catch { /* Session-only */ }
    return !v;
  });
  // 🧵 Einstellbare Linien: Stärke/Kurve/Fluss/Glow/Strichart (gemerkt, live per Ref)
  const [kantenStil, setKantenStil] = useState<KantenStil>(() => {
    try { const v = JSON.parse(localStorage.getItem("redOs.graphKanten") ?? "null"); return v && typeof v === "object" ? { ...KANTEN_STD, ...v } : KANTEN_STD; } catch { return KANTEN_STD; }
  });
  const kantenRef = useRef(kantenStil);
  kantenRef.current = kantenStil;
  const setzeKante = <K extends keyof KantenStil>(key: K, wert: KantenStil[K]) => {
    setKantenStil((s) => {
      const n = { ...s, [key]: wert };
      try { localStorage.setItem("redOs.graphKanten", JSON.stringify(n)); } catch { /* Session-only */ }
      return n;
    });
  };
  const [kantenOffen, setKantenOffen] = useState(false);
  // 🌌 Ultra-3D: dramatischere Perspektive (mehr Tiefe/Sog) — gemerkt, live per Ref
  const [ultra, setUltra] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.graphUltra") === "1"; } catch { return false; }
  });
  const ultraRef = useRef(ultra);
  ultraRef.current = ultra;
  const ultraWechseln = () => setUltra((v) => {
    try { localStorage.setItem("redOs.graphUltra", v ? "0" : "1"); } catch { /* Session-only */ }
    return !v;
  });
  // 🗺 #13 Mini-Map: kleine Draufsicht-Übersicht in der Ecke (gemerkt, live per Ref)
  const [minimapAn, setMinimapAn] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.graphMinimap") === "1"; } catch { return false; }
  });
  const minimapRef = useRef(minimapAn);
  minimapRef.current = minimapAn;
  const minimapWechseln = () => setMinimapAn((v) => {
    try { localStorage.setItem("redOs.graphMinimap", v ? "0" : "1"); } catch { /* Session-only */ }
    return !v;
  });
  // #244 FPS-Wächter: fällt die Bildrate einige Sekunden unter ~30 fps, drosselt der
  // Loop automatisch die Effekt-Dichte (weniger Pulse/Partikel) — reversibel. Dieses
  // Flag treibt nur den ehrlichen Hinweis; die eigentliche Drosselung lebt im Loop.
  const [gedrosselt, setGedrosselt] = useState(false);
  // ⛶ #24 Vollbild-Graph-Modus (CSS-fixed, überall inkl. Handy) + ESC zum Schließen
  const [vollbild, setVollbild] = useState(false);
  const vollbildRef = useRef(vollbild);
  vollbildRef.current = vollbild;
  const vollbildWechseln = () => { setVollbild((v) => !v); setTimeout(() => window.dispatchEvent(new Event("resize")), 30); };
  useEffect(() => {
    if (!vollbild) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setVollbild(false); setTimeout(() => window.dispatchEvent(new Event("resize")), 30); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [vollbild]);
  const [iconsAn, setIconsAn] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.graphIcons") === "1"; } catch { return false; }
  });
  const iconsRef = useRef(iconsAn);
  iconsRef.current = iconsAn;
  const iconsWechseln = () => setIconsAn((v) => {
    try { localStorage.setItem("redOs.graphIcons", v ? "0" : "1"); } catch { /* Session-only */ }
    return !v;
  });
  const [traum, setTraum] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.graphTraum") === "1"; } catch { return false; }
  });
  const traumRef = useRef(traum);
  traumRef.current = traum;
  const traumWechseln = () => setTraum((v) => {
    try { localStorage.setItem("redOs.graphTraum", v ? "0" : "1"); } catch { /* Session-only */ }
    return !v;
  });
  // 🔥 #21 Heatmap: oft geöffnete Notizen glühen (Besuchszähler aus localStorage)
  const [heatAn, setHeatAn] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.graphHeatmap") === "1"; } catch { return false; }
  });
  const heatRef = useRef(heatAn);
  heatRef.current = heatAn;
  const besucheRef = useRef<{ b: Besuche; max: number }>({ b: {}, max: 1 });
  useEffect(() => {
    if (heatAn) { const b = leseBesuche(); besucheRef.current = { b, max: Math.max(1, maxBesuch(b)) }; }
  }, [heatAn]);
  const heatWechseln = () => setHeatAn((v) => {
    try { localStorage.setItem("redOs.graphHeatmap", v ? "0" : "1"); } catch { /* Session-only */ }
    return !v;
  });
  // 🧩 #67 Bereich fokussieren: nur einen Space/Hub + seine Kinder zeigen
  const [nurBereich, setNurBereich] = useState("");
  const nurBereichRef = useRef(nurBereich);
  nurBereichRef.current = nurBereich;
  // 🩺 Graph-Pflege-Handoff: markierte Knoten (z. B. „alle Waisen im Graph zeigen")
  const [markierIds, setMarkierIds] = useState<Set<string>>(new Set());
  const markierRef = useRef(markierIds);
  markierRef.current = markierIds;
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(GRAPH_MARKIERE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) setMarkierIds(new Set(arr as string[]));
        sessionStorage.removeItem(GRAPH_MARKIERE_KEY);
      }
    } catch { /* egal */ }
  }, []);
  // ℹ️ „Was ist was"-Panel (Typ-Beschreibungen) auf-/zugeklappt
  const [wasistwasOffen, setWasistwasOffen] = useState(false);
  // 🗺 Welt-Wechsler-Panel auf-/zugeklappt
  const [weltOffen, setWeltOffen] = useState(false);
  // 🗂 #242 Welten-Hub-Karte (kategorisierte Gesamtsicht) auf-/zugeklappt
  const [hubOffen, setHubOffen] = useState(false);
  // 🔍 Suche: Treffer leuchten, Rest dimmt; Enter = Fokus-Flug zum besten Treffer
  const [suche, setSuche] = useState("");
  const sucheInputRef = useRef<HTMLInputElement>(null);
  const sucheRef = useRef("");
  sucheRef.current = suche;
  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if (event.key === "/" && !typing) { event.preventDefault(); sucheInputRef.current?.focus(); }
      if (typing) return;
      if (event.key === "0") steuerRef.current?.zentrieren();
      if (event.key === " ") { event.preventDefault(); setPausiert((value) => !value); }
      if (event.key.toLowerCase() === "f") vollbildWechseln();
      if (["1", "2", "3"].includes(event.key)) setFokusTiefe(Number(event.key));
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);
  // ⭐ Nur Favoriten hervorheben (Notizen mit favorit=true)
  const [nurFav, setNurFav] = useState(false);
  const favRef = useRef(false);
  favRef.current = nurFav;
  // 📈 Live-Statistik-Panel
  const [statsOffen, setStatsOffen] = useState(false);
  // 🧭 #11 Kürzester Pfad zwischen zwei Knoten (BFS über die Kanten)
  const [pfadOffen, setPfadOffen] = useState(false);
  const [pfadVon, setPfadVon] = useState("");
  const [pfadBis, setPfadBis] = useState("");
  const [pfadInfo, setPfadInfo] = useState<{ titel: string[]; laenge: number } | { fehler: string } | null>(null);
  const pfadIdsRef = useRef<Set<string>>(new Set());
  const pfadKantenRef = useRef<Set<number>>(new Set());
  const pfadAktivRef = useRef(false);
  // ⏳ Zeitreise: Notizen jünger als der Cutoff werden ausgeblendet —
  // man sieht das Netz wachsen (ehrlich: nur Notizen tragen Datum)
  const [zeitAktiv, setZeitAktiv] = useState(false);
  const [zeitWert, setZeitWert] = useState(100);
  // #7 Zeitreise abspielen: zeitWert 0→100 animieren (das Netz wächst vor deinen Augen)
  const [zeitSpielt, setZeitSpielt] = useState(false);
  useEffect(() => {
    if (!zeitSpielt || reduce) return;
    const id = setInterval(() => {
      setZeitWert((w) => { if (w >= 100) { setZeitSpielt(false); return 100; } return Math.min(100, w + 2); });
    }, 90);
    return () => clearInterval(id);
  }, [zeitSpielt, reduce]);
  const zeitAbspielen = () => {
    if (zeitSpielt) { setZeitSpielt(false); return; }
    if (zeitWert >= 100) setZeitWert(0);
    setZeitSpielt(true);
  };
  const zeitSpanne = useMemo(() => {
    const ts = knoten.map((k) => (k.zeit ? Date.parse(k.zeit) : NaN)).filter((n) => Number.isFinite(n));
    if (ts.length < 2) return null;
    const min = Math.min(...ts), max = Math.max(...ts);
    return max > min ? { min, max } : null;
  }, [knoten]);
  const zeitCutoff = zeitAktiv && zeitSpanne
    ? zeitSpanne.min + ((zeitSpanne.max - zeitSpanne.min) * zeitWert) / 100
    : Number.POSITIVE_INFINITY;
  const zeitRef = useRef(Number.POSITIVE_INFINITY);
  zeitRef.current = zeitCutoff;

  // 🎥 500er #248: „Meine Woche"-Kamera-Tour — die Kamera fliegt nacheinander zu
  // den Knoten der letzten 7 Tage (nur Notizen tragen ein Datum → nichts Privates,
  // dieselbe Quelle wie die Zeitreise). Stoppbar; reduced-motion → sofort zum
  // neuesten Knoten statt animierter Flug-Reihe.
  const wochenKnoten = useMemo(() => {
    const jetzt = Date.now();
    const grenze = jetzt - 7 * 86400000;
    return knoten
      .map((k) => ({ k, ms: k.zeit ? Date.parse(k.zeit) : NaN }))
      .filter((x) => Number.isFinite(x.ms) && x.ms >= grenze && x.ms <= jetzt)
      .sort((a, b) => a.ms - b.ms)
      .map((x) => x.k);
  }, [knoten]);
  const wochenKnotenRef = useRef(wochenKnoten);
  wochenKnotenRef.current = wochenKnoten;
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;
  const [tourAktiv, setTourAktiv] = useState(false);
  const tourWoche = () => {
    if (tourAktiv) { setTourAktiv(false); return; }
    if (!wochenKnotenRef.current.length) { showToast("🎥 Keine Knoten aus den letzten 7 Tagen — schreib ein paar Notizen."); return; }
    setTourAktiv(true);
  };
  useEffect(() => {
    if (!tourAktiv) return;
    const ziele = wochenKnotenRef.current;
    if (!ziele.length) { setTourAktiv(false); return; }
    // reduced-motion: kein animierter Rundflug — direkt zum neuesten Knoten
    if (reduce) {
      steuerRef.current?.fliegeZu(ziele[ziele.length - 1].id);
      showToastRef.current(`🎥 Meine Woche: ${ziele.length} Knoten (Bewegung reduziert → direkt zum neuesten).`);
      setTourAktiv(false);
      return;
    }
    steuerRef.current?.fliegeZu(ziele[0].id);
    showToastRef.current(`🎥 Meine Woche: fliege zu ${ziele.length} Knoten der letzten 7 Tage…`);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      if (i >= ziele.length) {
        window.clearInterval(id);
        setTourAktiv(false);
        showToastRef.current("🎥 Wochen-Tour beendet.");
        return;
      }
      steuerRef.current?.fliegeZu(ziele[i].id);
    }, 2600);
    return () => window.clearInterval(id);
  }, [tourAktiv, reduce]);

  /* ---------- Layout: Cluster-Kugeln + Kräfte-Entspannung (einmalig) ----------
   * Stil-Varianten: galaxy (Kräfte), scheibe (galaxy, flachgedrückt wie eine
   * Akkretionsscheibe), kugel (alle Daten auf einer Fibonacci-Sphäre),
   * baum (Hierarchie: Zentrum → Hubs → Einträge in Ebenen). */
  const positionen = useMemo(() => {
    const pos = new Map<string, P3>();
    // 🪐 Band-Map: Knoten mit Band kreisen live um die Y-Achse (Kepler:
    // innere Bänder schneller) — genutzt von Sonnensystem (Planeten-Systeme)
    // und Atom (Elektronen-Schalen).
    const band = new Map<string, number>();
    const hubs = knoten.filter((k) => k.typ === "hub");
    const gold0 = Math.PI * (1 + Math.sqrt(5));
    const datenAlle = () => knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
    const jeHubMap = () => {
      const m = new Map<string, UniKnoten[]>();
      for (const k of datenAlle()) (m.get(k.hub) ?? m.set(k.hub, []).get(k.hub)!).push(k);
      return m;
    };

    // TEAM SYNAPSE 3D-Ausbau: 14 neue Welten liefert graphLayouts.ts (früher Return)
    const neu = layoutNeueWelt(stil, knoten);
    if (neu) return neu;

    if (stil === "neuronal") {
      // 🧠 Kortikales Netz (TEAM SYNAPSE): Hubs = Areale auf einer Kugelschale,
      // Neuronen dicht darum, dann alle sanft auf eine gefaltete Schale gezogen —
      // wirkt wie ein echtes, dreidimensionales Neuronen-Netz mit Tiefe.
      pos.set("zentrum", { x: 0, y: 0, z: 0 });
      const nH = Math.max(1, hubs.length);
      hubs.forEach((h, i) => {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / nH);
        const phi = gold0 * i;
        pos.set(h.id, { x: Math.sin(theta) * Math.cos(phi) * 0.5, y: Math.cos(theta) * 0.5, z: Math.sin(theta) * Math.sin(phi) * 0.5 });
      });
      for (const [hubId, kinder] of jeHubMap()) {
        const hp = pos.get(hubId) ?? { x: 0, y: 0, z: 0 };
        kinder.forEach((k, i) => {
          const theta = Math.acos(1 - (2 * ((i % 30) + 0.5)) / 30);
          const phi = gold0 * i + hash(k.id) * 6.28;
          const r = 0.2 + hash(k.id + "r") * 0.3;
          let x = hp.x + Math.sin(theta) * Math.cos(phi) * r;
          let y = hp.y + Math.cos(theta) * r;
          let z = hp.z + Math.sin(theta) * Math.sin(phi) * r;
          // auf gefaltete Kugelschale ziehen (Radius 0.78..1.12) → Kortex-Tiefe
          const d = Math.max(0.001, Math.hypot(x, y, z));
          const soll = 0.78 + hash(k.id + "s") * 0.34;
          x += (x / d) * (soll - d) * 0.55;
          y += (y / d) * (soll - d) * 0.55;
          z += (z / d) * (soll - d) * 0.55;
          pos.set(k.id, { x, y, z });
        });
      }
      return { pos, band };
    }

    if (stil === "gehirn") {
      // 🧠 Zwei Hemisphären: Hubs = Hirnareale links/rechts, Zentrum = Hirnstamm
      pos.set("zentrum", { x: 0, y: 0.95, z: 0 });
      const seite = new Map<string, number>();
      hubs.forEach((h, i) => {
        const s = i % 2 === 0 ? -1 : 1;
        seite.set(h.id, s);
        const j = Math.floor(i / 2), n = Math.ceil(hubs.length / 2);
        const wk = ((j + 0.5) / Math.max(1, n)) * Math.PI; // von vorn nach hinten übers Großhirn
        pos.set(h.id, { x: s * (0.35 + 0.25 * Math.sin(wk)), y: -Math.cos(wk) * 0.5 - 0.1, z: Math.sin(wk) * 0.55 - 0.15 });
      });
      datenAlle().forEach((k, i) => {
        const hp = pos.get(k.hub) ?? { x: 0.4, y: 0, z: 0 };
        const s = seite.get(k.hub) ?? 1;
        const theta = Math.acos(1 - (2 * ((i % 40) + 0.5)) / 40);
        const phi = gold0 * i + hash(k.id) * 0.4;
        const r = 0.16 + hash(k.id + "r") * 0.2;
        let x = hp.x + Math.sin(theta) * Math.cos(phi) * r;
        // Hemisphären-Grenze: kein Knoten wechselt die Seite
        if (Math.sign(x) !== s) x = s * (0.08 + Math.abs(x) * 0.4);
        pos.set(k.id, { x, y: hp.y + Math.sin(theta) * Math.sin(phi) * r * 0.8, z: hp.z + Math.cos(theta) * r });
      });
      return { pos, band };
    }

    if (stil === "dna") {
      // 🧬 Doppelhelix entlang X: Einträge alternierend auf zwei Strängen,
      // zwei volle Windungen; Hubs als Beschriftungs-Reihe darüber.
      pos.set("zentrum", { x: -1.45, y: 0, z: 0 });
      hubs.forEach((h, i) => {
        pos.set(h.id, { x: -1.1 + (i / Math.max(1, hubs.length - 1)) * 2.2, y: -0.95, z: 0 });
      });
      const daten = datenAlle();
      const N = Math.max(2, daten.length);
      daten.forEach((k, i) => {
        const u = i / (N - 1);
        const wk = u * Math.PI * 4;
        const strang = i % 2 === 0 ? 1 : -1;
        pos.set(k.id, { x: -1.2 + u * 2.4, y: Math.sin(wk) * 0.42 * strang, z: Math.cos(wk) * 0.42 * strang });
      });
      return { pos, band };
    }

    if (stil === "sonnensystem") {
      // ☀️ Sonne im Zentrum, Hubs = Planeten auf Kreisbahnen, Einträge =
      // Monde ums Planeten-System; das ganze System kreist per Band (Kepler).
      pos.set("zentrum", { x: 0, y: 0, z: 0 });
      hubs.forEach((h, i) => {
        const rr = 0.45 + i * 0.17;
        const wk = hash(h.id) * Math.PI * 2;
        band.set(h.id, i + 1);
        pos.set(h.id, { x: Math.cos(wk) * rr, y: (hash(h.id + "y") - 0.5) * 0.06, z: Math.sin(wk) * rr });
      });
      datenAlle().forEach((k, i) => {
        const hp = pos.get(k.hub) ?? { x: 0.6, y: 0, z: 0 };
        const hubIdx = hubs.findIndex((h) => h.id === k.hub);
        band.set(k.id, (hubIdx < 0 ? hubs.length : hubIdx) + 1);
        const theta = Math.acos(1 - (2 * ((i % 24) + 0.5)) / 24);
        const phi = gold0 * i;
        const r = 0.05 + hash(k.id) * 0.08;
        pos.set(k.id, {
          x: hp.x + Math.sin(theta) * Math.cos(phi) * r,
          y: hp.y + Math.sin(theta) * Math.sin(phi) * r * 0.6,
          z: hp.z + Math.cos(theta) * r,
        });
      });
      return { pos, band };
    }

    if (stil === "spinnennetz") {
      // 🕸 Flaches Netz in der XZ-Ebene: Hubs auf dem Innenring, Einträge auf
      // drei diskreten Außenringen im Winkel-Sektor ihres Hubs.
      pos.set("zentrum", { x: 0, y: 0, z: 0 });
      const nH = Math.max(1, hubs.length);
      hubs.forEach((h, i) => {
        const wk = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(wk) * 0.45, y: 0, z: Math.sin(wk) * 0.45 });
      });
      const RINGE = [0.75, 1.0, 1.25];
      for (const [hubId, kinder] of jeHubMap()) {
        const hi = Math.max(0, hubs.findIndex((h) => h.id === hubId));
        const basis = (hi / nH) * Math.PI * 2;
        const sektor = (Math.PI * 2) / nH;
        const proRing = Math.ceil(kinder.length / RINGE.length);
        kinder.forEach((k, i) => {
          const ring = RINGE[i % RINGE.length];
          const slot = Math.floor(i / RINGE.length);
          const wk = basis - sektor * 0.42 + ((slot + 0.5) / Math.max(1, proRing)) * sektor * 0.84;
          pos.set(k.id, { x: Math.cos(wk) * ring, y: (hash(k.id) - 0.5) * 0.05, z: Math.sin(wk) * ring });
        });
      }
      return { pos, band };
    }

    if (stil === "atom") {
      // ⚛️ Hubs als Kern-Cluster, Einträge als Elektronen auf drei gekippten
      // Schalen — jede Schale kreist mit eigener Geschwindigkeit (Band).
      pos.set("zentrum", { x: 0, y: 0, z: 0 });
      hubs.forEach((h, i) => {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / Math.max(1, hubs.length));
        const phi = gold0 * i;
        pos.set(h.id, { x: Math.sin(theta) * Math.cos(phi) * 0.18, y: Math.sin(theta) * Math.sin(phi) * 0.18, z: Math.cos(theta) * 0.18 });
      });
      const daten = datenAlle();
      const SCHALEN = [0.55, 0.8, 1.05];
      const proSchale = Math.ceil(daten.length / SCHALEN.length);
      daten.forEach((k, i) => {
        const schale = i % SCHALEN.length;
        const r = SCHALEN[schale];
        const kippe = schale * (Math.PI / 3);
        const slot = Math.floor(i / SCHALEN.length);
        const wk = ((slot + 0.5) / Math.max(1, proSchale)) * Math.PI * 2 + hash(k.id) * 0.2;
        // Kreis in XZ, dann um X gekippt → drei gekreuzte Elektronen-Schalen
        const x = Math.cos(wk) * r, z0 = Math.sin(wk) * r;
        band.set(k.id, schale + 1);
        pos.set(k.id, { x, y: -z0 * Math.sin(kippe), z: z0 * Math.cos(kippe) });
      });
      return { pos, band };
    }

    if (stil === "zeitachse") {
      // ⏳ Chronologisch: X = Datum (nur Notizen tragen `zeit`; alles andere
      // reiht sich ehrlich per Reihenfolge ein), eine Spur je Space.
      pos.set("zentrum", { x: -1.5, y: 0, z: 0 });
      const nH = Math.max(1, hubs.length);
      const spurY = (i: number) => (i / Math.max(1, nH - 1) - 0.5) * 1.7;
      hubs.forEach((h, i) => pos.set(h.id, { x: -1.35, y: spurY(i), z: 0 }));
      const zeiten = knoten.filter((k) => k.zeit).map((k) => Date.parse(k.zeit!)).filter((n) => Number.isFinite(n));
      const minZ = Math.min(...zeiten), maxZ = Math.max(...zeiten);
      for (const [hubId, kinder] of jeHubMap()) {
        const hi = Math.max(0, hubs.findIndex((h) => h.id === hubId));
        kinder.forEach((k, i) => {
          const tz = k.zeit ? Date.parse(k.zeit) : NaN;
          const u = Number.isFinite(tz) && zeiten.length > 1 && maxZ > minZ
            ? (tz - minZ) / (maxZ - minZ)
            : (i + 0.5) / Math.max(1, kinder.length);
          pos.set(k.id, {
            x: -1.2 + u * 2.45,
            y: spurY(hi) + (hash(k.id) - 0.5) * 0.18,
            z: (hash(k.id + "z") - 0.5) * 0.1,
          });
        });
      }
      return { pos, band };
    }

    if (stil === "kugel") {
      pos.set("zentrum", { x: 0, y: 0, z: 0 });
      hubs.forEach((h, i) => {
        const phi = (i / Math.max(1, hubs.length)) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(phi) * 0.5, y: (hash(h.id) - 0.5) * 0.4, z: Math.sin(phi) * 0.5 });
      });
      const daten = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
      const N = Math.max(1, daten.length);
      daten.forEach((k, i) => {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / N);
        const phi = gold0 * i;
        pos.set(k.id, { x: Math.sin(theta) * Math.cos(phi) * 1.05, y: Math.sin(theta) * Math.sin(phi) * 1.05, z: Math.cos(theta) * 1.05 });
      });
      return { pos, band };
    }

    if (stil === "baum") {
      pos.set("zentrum", { x: 0, y: -1.05, z: 0 });
      const nHubs = Math.max(1, hubs.length);
      hubs.forEach((h, i) => {
        pos.set(h.id, { x: (i / (nHubs - 1 || 1) - 0.5) * 2.2, y: -0.35, z: (hash(h.id) - 0.5) * 0.3 });
      });
      const jeHub0 = new Map<string, UniKnoten[]>();
      for (const k of knoten) {
        if (k.typ === "hub" || k.typ === "zentrum") continue;
        (jeHub0.get(k.hub) ?? jeHub0.set(k.hub, []).get(k.hub)!).push(k);
      }
      for (const [hubId, kinder] of jeHub0) {
        const hp = pos.get(hubId) ?? { x: 0, y: -0.35, z: 0 };
        const proZeile = 4;
        kinder.forEach((k, i) => {
          const zeile = Math.floor(i / proZeile);
          const spalte = i % proZeile;
          pos.set(k.id, {
            x: hp.x + (spalte / (proZeile - 1) - 0.5) * 0.75,
            y: 0.25 + zeile * 0.28,
            z: hp.z + (hash(k.id) - 0.5) * 0.35,
          });
        });
      }
      return { pos, band };
    }
    const hubPos = new Map<string, P3>();
    hubs.forEach((h, i) => {
      const phi = (i / Math.max(1, hubs.length)) * Math.PI * 2;
      const y = (hash(h.id) - 0.5) * 0.7;
      const p = { x: Math.cos(phi), y, z: Math.sin(phi) };
      hubPos.set(h.id, p);
      pos.set(h.id, p);
    });
    pos.set("zentrum", { x: 0, y: 0, z: 0 });

    // Kinder um ihren Hub streuen (Fibonacci-Kugel, deterministisch)
    const jeHub = new Map<string, UniKnoten[]>();
    for (const k of knoten) {
      if (k.typ === "hub" || k.typ === "zentrum") continue;
      const liste = jeHub.get(k.hub) || [];
      liste.push(k);
      jeHub.set(k.hub, liste);
    }
    const gold = Math.PI * (1 + Math.sqrt(5));
    for (const [hubId, kinder] of jeHub) {
      const zentrumP = hubPos.get(hubId) || { x: 0, y: 0, z: 0 };
      const N = kinder.length;
      kinder.forEach((k, i) => {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / N);
        const phi = gold * i + hash(k.id) * 0.35;
        const r = 0.34 + hash(k.id + "r") * 0.22;
        pos.set(k.id, {
          x: zentrumP.x + Math.sin(theta) * Math.cos(phi) * r,
          y: zentrumP.y + Math.sin(theta) * Math.sin(phi) * r,
          z: zentrumP.z + Math.cos(theta) * r,
        });
      });
    }

    // Kräfte-Entspannung: Federn ziehen Verbundenes zusammen,
    // leichte Abstoßung entzerrt — Querkanten formen so echte Brücken.
    const ids = knoten.map((k) => k.id);
    const index = new Map(ids.map((id, i) => [id, i]));
    const p = ids.map((id) => ({ ...(pos.get(id) || { x: 0, y: 0, z: 0 }) }));
    const fest = new Set([index.get("zentrum") ?? -1]); // Zentrum bleibt im Ursprung
    const kantenIdx = kanten
      .map((e) => [index.get(e.von), index.get(e.zu)] as [number | undefined, number | undefined])
      .filter((e): e is [number, number] => e[0] !== undefined && e[1] !== undefined);
    for (let it = 0; it < 90; it++) {
      // Federn
      for (const [a, b] of kantenIdx) {
        const dx = p[b].x - p[a].x, dy = p[b].y - p[a].y, dz = p[b].z - p[a].z;
        const d = Math.max(0.001, Math.hypot(dx, dy, dz));
        const kraft = (d - 0.42) * 0.02;
        const fx = (dx / d) * kraft, fy = (dy / d) * kraft, fz = (dz / d) * kraft;
        if (!fest.has(a)) { p[a].x += fx; p[a].y += fy; p[a].z += fz; }
        if (!fest.has(b)) { p[b].x -= fx; p[b].y -= fy; p[b].z -= fz; }
      }
      // Abstoßung (alle Paare — n ist gekappt, das bleibt flott);
      // fixierte Knoten (Zentrum) stoßen ab, bewegen sich aber nicht.
      for (let i = 0; i < p.length; i++) {
        for (let j = i + 1; j < p.length; j++) {
          const dx = p[j].x - p[i].x, dy = p[j].y - p[i].y, dz = p[j].z - p[i].z;
          const d2 = Math.max(0.004, dx * dx + dy * dy + dz * dz);
          if (d2 > 1) continue;
          const kraft = 0.0016 / d2;
          const d = Math.sqrt(d2);
          const fx = (dx / d) * kraft, fy = (dy / d) * kraft, fz = (dz / d) * kraft;
          if (!fest.has(i)) { p[i].x -= fx; p[i].y -= fy; p[i].z -= fz; }
          if (!fest.has(j)) { p[j].x += fx; p[j].y += fy; p[j].z += fz; }
        }
      }
      // sanfte Zentrums-Gravitation gegen Wegdriften
      for (let i = 0; i < p.length; i++) {
        if (fest.has(i)) continue;
        p[i].x *= 0.998; p[i].y *= 0.998; p[i].z *= 0.998;
      }
    }
    ids.forEach((id, i) => pos.set(id, p[i]));
    // 💿 Scheibe: das Galaxy-Layout flachdrücken — wie eine Akkretionsscheibe
    if (stil === "scheibe") {
      for (const [id, q] of pos) {
        if (id === "zentrum") continue;
        pos.set(id, { x: q.x * 1.15, y: q.y * 0.1, z: q.z * 1.15 });
      }
    }
    return { pos, band };
  }, [knoten, kanten, stil]);

  /* ---------- Canvas-Renderer mit Interaktion ---------- */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<UniKnoten | null>(null);
  const ausRef = useRef(aus);
  ausRef.current = aus;

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // #244: Drossel-Hinweis beim (Neu-)Start konsistent zurücksetzen (z. B. Welt-Wechsel),
    // damit der Loop-lokale Zustand und das React-Flag nicht auseinanderlaufen.
    setGedrosselt(false);

    let w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth; h = vollbildRef.current ? Math.max(420, window.innerHeight - 96) : Math.max(420, Math.min(640, window.innerHeight - 320));
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // DNA/Zeitachse liest man von der Seite → frontale Start-Kamera
    const seitlich = stil === "dna" || stil === "zeitachse";
    const yaw0 = seitlich ? 0.02 : 0.6, pitch0 = seitlich ? -0.1 : -0.28;
    const kameraMerk = kameraRef.current && kameraRef.current.stil === stil ? kameraRef.current : null;
    let yaw = kameraMerk?.yaw ?? yaw0, pitch = kameraMerk?.pitch ?? pitch0, zoom = kameraMerk?.zoom ?? 1;
    // Sim-Zeit: friert bei ⏸ ein (Kamera/Hover laufen weiter)
    let simT = 0, letztesT = 0;
    // #244 FPS-Wächter: gleitende Bildrate + Drossel-Faktor (1 = volle Dichte,
    // <1 = weniger Pulse/Partikel). Rein visuell, verändert die Struktur nicht.
    let fps = 60, fpsUnter = 0, fpsUeber = 0, fpsFaktor = 1, fpsGedrosselt = false;
    const knotenJeHub = new Map<string, number>();
    for (const k of knoten) {
      if (k.typ !== "hub" && k.typ !== "zentrum") knotenJeHub.set(k.hub, (knotenJeHub.get(k.hub) || 0) + 1);
    }
    const totalKanten = Math.max(1, kanten.length);
    const hexA = (hex: string, a: number) => {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
    };
    // 🧩 #5 Cluster-Färbung: jede Space/Hub-Familie bekommt ihre Hub-Farbe →
    // Themen-Inseln werden auf einen Blick sichtbar.
    const hubFarbe = new Map(knoten.filter((k) => k.typ === "hub").map((h) => [h.id, h.farbe]));
    const paare = lesePaare();
    const paarDicke = (von: string, zu: string) => {
      const n = paare[paarSchluessel(von, zu)] ?? 0;
      return n > 0 ? 1 + Math.min(1.6, n * 0.35) : 1;
    };
    // 🌈 Palette: färbt Knoten/Kanten live um (Ref → kein Engine-Neustart)
    const farbeVon = (k: UniKnoten) => {
      const p = paletteRef.current;
      if (p === "matrix") return k.typ === "hub" || k.typ === "zentrum" ? "#4ade80" : "#86efac";
      if (p === "mono") return "#e2e8f0";
      if (p === "cluster") return k.typ === "zentrum" ? k.farbe : (hubFarbe.get(k.hub) ?? k.farbe);
      return k.farbe;
    };
    const kantenFarbe = (art: UniKante["art"]) => {
      const p = paletteRef.current;
      if (p === "neon") return art === "link" ? "#22d3ee" : art === "tag" ? "#f472b6" : "#818cf8";
      if (p === "matrix") return "#22c55e";
      if (p === "mono") return "#94a3b8";
      return art === "link" ? "#c4b5fd" : art === "tag" ? "#f0abfc" : "#94a3b8";
    };
    let yawVel = 0, pitchVel = 0;
    let dragging = false, lastX = 0, lastY = 0;
    let mausX = -1, mausY = -1;
    // 🎯 Fokus-Flug: Kamera gleitet zu einem Knoten (Look-at + Zoom)
    let fokus: UniKnoten | null = null;
    let blick = kameraMerk ? { ...kameraMerk.blick } : { x: 0, y: 0, z: 0 };
    let blickZiel = kameraMerk ? { ...kameraMerk.blick } : { x: 0, y: 0, z: 0 };
    let zoomZiel = kameraMerk?.zoom ?? 1;

    // ⏳ Zeitreise: Notizen mit Datum jenseits des Cutoffs verschwinden
    const zeitMs = new Map(knoten.filter((k) => k.zeit).map((k) => [k.id, Date.parse(k.zeit!)]));
    const sichtbar = () => knoten.filter((k) => {
      if (ausRef.current.has(k.typ)) return false;
      // 🧩 #67 Bereich-Fokus: nur der gewählte Hub + seine Kinder (Zentrum bleibt)
      if (nurBereichRef.current && k.typ !== "zentrum" && k.hub !== nurBereichRef.current) return false;
      const zms = zeitMs.get(k.id);
      return !(zms !== undefined && Number.isFinite(zms) && zms > zeitRef.current);
    });

    type Proj = { k: UniKnoten; sx: number; sy: number; depth: number; scale: number };
    let projekte: Proj[] = [];

    // 🧠 Neuronales Feuern (TEAM SYNAPSE): Adjazenz je Knoten, Glüh-/Refraktär-
    // Zeitstempel, geplante Folge-Feuerungen (Kaskade) und Datenknoten-Liste
    // fürs spontane Feuern. Nur aktiv im Neuronal-Modus mit eingeschalteter Bewegung.
    const adj = new Map<string, number[]>();
    kanten.forEach((e, i) => {
      (adj.get(e.von) ?? adj.set(e.von, []).get(e.von)!).push(i);
      (adj.get(e.zu) ?? adj.set(e.zu, []).get(e.zu)!).push(i);
    });
    const glut = new Map<string, number>();
    let geplant: { id: string; zeit: number; hop: number }[] = [];
    let naechsteSpontan = 900;
    const datenIds = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum").map((k) => k.id);

    const projiziere = (t: number) => {
      const R = Math.min(w, h) * 0.42 * zoom;
      // 🌌 Ultra-3D: kleineres f = stärkere Perspektive (dramatischer Tiefen-Sog)
      const cx = w / 2, cy = h / 2, f = ultraRef.current ? 2.05 : 2.7;
      // 🌊 Bewegung an/aus + Intensität (0.4/1/1.8); 🍃 flach = orthografisch
      const bewegt = !reduce && !flachRef.current;
      const mo = bewegungRef.current * (traumRef.current ? 0.3 : 1);
      const flachN = flachRef.current;
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const cP = Math.cos(pitch), sP = Math.sin(pitch);
      projekte = [];
      for (const k of sichtbar()) {
        const p = positionen.pos.get(k.id);
        if (!p) continue;
        let x = p.x, y = p.y, z = p.z;
        // 🪐 Band-Rotation (Sonnensystem/Atom): Knoten kreisen um die Y-Achse,
        // innere Bänder schneller (Kepler) — friert mit ⏸/reduced-motion ein.
        const bd = positionen.band.get(k.id);
        if (bd && bewegt) {
          const th = (t * 0.00008 * mo) / Math.pow(bd, 1.5);
          const cB = Math.cos(th), sB = Math.sin(th);
          [x, z] = [x * cB - z * sB, x * sB + z * cB];
        }
        x -= blick.x; y -= blick.y; z -= blick.z;
        // Sanfte Orbital-Drift: alles schwebt minimal ums Zentrum (Intensität skaliert,
        // aus bei reduced-motion und im Leistungs-Modus)
        if (bewegt && k.typ !== "zentrum") {
          const ph = hash(k.id) * Math.PI * 2;
          x += Math.sin(t * 0.00023 + ph) * 0.016 * mo;
          y += Math.cos(t * 0.00019 + ph * 1.7) * 0.012 * mo;
          z += Math.sin(t * 0.00021 + ph * 0.6) * 0.016 * mo;
        }
        [x, z] = [x * cY - z * sY, x * sY + z * cY];
        [y, z] = [y * cP - z * sP, y * sP + z * cP];
        // 🍃 Leistungs-Modus: orthografisch (kein Perspektiv-Scaling) → flach & günstig
        const scale = flachN ? 1 : f / (f - z);
        projekte.push({ k, sx: cx + x * R * scale, sy: cy + y * R * scale, depth: z, scale });
      }
      projekte.sort((a, b) => a.depth - b.depth);
      // Debug-/Test-Handle (wie window.__redAtlasKarte beim Atlas):
      // px/py/pz = rohe Layout-Koordinaten (für messbare Welt-Checks)
      (window as unknown as { __uniGraph?: unknown }).__uniGraph = {
        stil,
        kamera: { blick: { ...blick }, ziel: { ...blickZiel }, zoom, fokusId: fokus?.id ?? null },
        knoten: projekte.map((x) => {
          const p0 = positionen.pos.get(x.k.id);
          return { id: x.k.id, titel: x.k.titel, typ: x.k.typ, hub: x.k.hub, favorit: x.k.favorit, sx: x.sx, sy: x.sy, px: p0?.x, py: p0?.y, pz: p0?.z };
        }),
      };
    };

    const nachbarn = (id: string) => {
      const besucht = new Set<string>([id]);
      let front = [id];
      for (let ebene = 0; ebene < fokusTiefeRef.current; ebene++) {
        const naechste: string[] = [];
        for (const aktuell of front) {
          for (const e of kanten) {
            if (relationAusRef.current.has(e.art)) continue;
            const ziel = e.von === aktuell ? e.zu : e.zu === aktuell ? e.von : null;
            if (ziel && !besucht.has(ziel)) { besucht.add(ziel); naechste.push(ziel); }
          }
        }
        front = naechste;
        if (!front.length) break;
      }
      besucht.delete(id);
      return besucht;
    };

    /* 🕳️ Mini-Gargantua als Galaxie-Zentrum: Aura, gekippte Akkretions-
     * scheibe (rotiert), Photonenring, schwarzer Ereignishorizont. */
    const zeichneSchwarzesLoch = (sx: number, sy: number, r: number, t: number, dimmen: boolean) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.globalAlpha = dimmen ? 0.35 : 1;
      ctx.globalCompositeOperation = "lighter";
      const aura = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 3.2);
      aura.addColorStop(0, "rgba(246,182,75,0.32)");
      aura.addColorStop(0.6, "rgba(214,120,40,0.10)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Akkretionsscheibe (gekippt, rotierend, eine Seite heller = Doppler)
      ctx.save();
      ctx.scale(1, 0.36);
      ctx.rotate(reduce ? 0.6 : t * 0.00035);
      const disk = ctx.createLinearGradient(-r * 2.2, 0, r * 2.2, 0);
      disk.addColorStop(0, "rgba(255,244,214,0.95)");
      disk.addColorStop(0.5, "rgba(214,120,40,0.25)");
      disk.addColorStop(1, "rgba(255,214,140,0.7)");
      ctx.strokeStyle = disk;
      ctx.lineWidth = r * 0.55;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Photonenring
      ctx.lineWidth = Math.max(1, r * 0.09);
      ctx.strokeStyle = "rgba(255,248,225,0.95)";
      ctx.shadowColor = "#ffe9bf";
      ctx.shadowBlur = r * 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      // Ereignishorizont
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    /* ☀️ Sonne als Zentrum (Sonnensystem-Welt): glühender Kern, pulsierende
     * Korona, Protuberanzen-Strahlen — statt des schwarzen Lochs. */
    const zeichneSonne = (sx: number, sy: number, r: number, t: number, dimmen: boolean) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.globalAlpha = dimmen ? 0.35 : 1;
      ctx.globalCompositeOperation = "lighter";
      const puls = reduce ? 1 : 1 + Math.sin(t * 0.0012) * 0.06;
      const korona = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 3.4 * puls);
      korona.addColorStop(0, "rgba(255,240,200,0.9)");
      korona.addColorStop(0.35, "rgba(251,191,36,0.4)");
      korona.addColorStop(0.7, "rgba(249,115,22,0.12)");
      korona.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = korona;
      ctx.beginPath();
      ctx.arc(0, 0, r * 3.4 * puls, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 14; i++) {
        const wk = (i / 14) * Math.PI * 2 + (reduce ? 0 : t * 0.0002);
        const L = r * (1.5 + 0.5 * Math.sin(t * 0.001 + i * 2.3));
        ctx.strokeStyle = "rgba(253,186,116,0.5)";
        ctx.beginPath();
        ctx.moveTo(Math.cos(wk) * r, Math.sin(wk) * r);
        ctx.lineTo(Math.cos(wk) * L, Math.sin(wk) * L);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      const kern = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      kern.addColorStop(0, "#fffbe9");
      kern.addColorStop(1, "#fbbf24");
      ctx.fillStyle = kern;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    /* 🧠 Neuro-Kern (Neuronal-Welt): weich pulsierender violetter Kern statt
     * schwarzem Loch — der „Hirnstamm", von dem das Netz ausgeht. */
    const zeichneNeuroKern = (sx: number, sy: number, r: number, t: number, dimmen: boolean) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.globalAlpha = dimmen ? 0.3 : 1;
      ctx.globalCompositeOperation = "lighter";
      const puls = reduce || flachRef.current ? 1 : 1 + Math.sin(t * 0.0011) * 0.12 * bewegungRef.current;
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3 * puls);
      halo.addColorStop(0, "rgba(233,213,255,0.85)");
      halo.addColorStop(0.4, "rgba(167,139,250,0.32)");
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 3 * puls, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      const kern = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      kern.addColorStop(0, "#f5f3ff");
      kern.addColorStop(1, "#a78bfa");
      ctx.fillStyle = kern;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    /* 🧵 Kanten als gebogene Fasern: deterministische Biegung je Kante,
     * quadratische Bézier-Auswertung für Linie, Partikel und Pulse. */
    const biegung = (i: number) => hash("kante" + i) - 0.5;
    const kurvenPunkt = (a: Proj, b: Proj, i: number, u: number) => {
      const dx = b.sx - a.sx, dy = b.sy - a.sy;
      const d = Math.max(1, Math.hypot(dx, dy));
      const o = biegung(i) * Math.min(70, d * 0.35) * kantenRef.current.kurve;
      const cx2 = (a.sx + b.sx) / 2 + (-dy / d) * o;
      const cy2 = (a.sy + b.sy) / 2 + (dx / d) * o;
      const v = 1 - u;
      return { x: v * v * a.sx + 2 * v * u * cx2 + u * u * b.sx, y: v * v * a.sy + 2 * v * u * cy2 + u * u * b.sy, cx: cx2, cy: cy2 };
    };

    /* 💥 Neuron-Knoten (Nutzer-Referenz „Second Brain"): heller Kern-Glow
     * plus feine Faser-Strahlen, die im Takt der Sim-Zeit atmen. */
    const zeichneNeuron = (pr: Proj, dim: boolean, tSim: number) => {
      const { k, sx, sy, depth, scale } = pr;
      const farbe = farbeVon(k);
      const istHub = k.typ === "hub";
      // 🔥 Feuer-Blitz (seit letztem Feuern) + 🫁 Atmen (Ruhe-Pulsieren, #2⭐)
      const bewegtN = !reduce && !flachRef.current;
      const feuerAlter = tSim - (glut.get(k.id) ?? -1e9);
      const feuert = feuerAlter < 480;
      const atem = bewegtN ? 1 + Math.sin(tSim * 0.0006 + hash(k.id) * 6.28) * 0.05 * bewegungRef.current : 1;
      const r = (istHub ? 7.5 : 3 + Math.min(6, k.grad * 0.8)) * scale * 0.9 * atem
        * (feuert ? 1 + (1 - feuerAlter / 480) * 0.7 : 1);
      const tiefenA = dim ? 0.14 : 0.5 + Math.max(0, depth) * 0.5;
      const ph = hash(k.id) * Math.PI * 2;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const strahlen = istHub ? 16 : k.grad >= 3 ? 10 : 7;
      ctx.lineWidth = 0.8;
      for (let i = 0; i < strahlen; i++) {
        const wk = ph + (i / strahlen) * Math.PI * 2 + Math.sin(tSim * 0.0004 + i) * 0.05;
        const puls = reduce ? 0.75 : 0.55 + 0.45 * Math.sin(tSim * 0.0011 + ph * 3 + i * 1.7);
        const L = r * (1.6 + 1.6 * puls);
        const x2 = sx + Math.cos(wk) * L, y2 = sy + Math.sin(wk) * L;
        ctx.strokeStyle = hexA(farbe, tiefenA * 0.5 * puls);
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(wk) * r * 0.6, sy + Math.sin(wk) * r * 0.6);
        ctx.quadraticCurveTo(sx + Math.cos(wk + 0.18) * L * 0.6, sy + Math.sin(wk + 0.18) * L * 0.6, x2, y2);
        ctx.stroke();
        if (i % 2 === 0) {
          ctx.globalAlpha = tiefenA * puls * 0.9;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x2, y2, 1.2, 1.2);
          ctx.globalAlpha = 1;
        }
      }
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.2);
      g.addColorStop(0, `rgba(255,255,255,${0.85 * tiefenA})`);
      g.addColorStop(0.3, hexA(farbe, 0.75 * tiefenA));
      g.addColorStop(1, hexA(farbe, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      // 🔥 Feuer-Blitz: heller Lichthof, wenn dieses Neuron gerade gefeuert hat
      if (feuert && !dim) {
        const fa = 1 - feuerAlter / 480;
        const fg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.6);
        fg.addColorStop(0, `rgba(255,255,255,${0.8 * fa})`);
        fg.addColorStop(0.4, hexA(farbe, 0.55 * fa));
        fg.addColorStop(1, hexA(farbe, 0));
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (k.typ === "ghost") {
        ctx.globalAlpha = dim ? 0.15 : 0.7;
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = farbe;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sx, sy, r + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
      // ⭐ Favoriten-Notiz: goldener Glow-Ring
      if (k.favorit) {
        ctx.globalAlpha = dim ? 0.2 : 0.95;
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.6;
        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sx, sy, r + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
      // 🔥 #21 Heatmap: oft geöffnete Notizen glühen warm (Intensität ∝ Besuchszahl)
      if (heatRef.current) {
        const c = besucheRef.current.b[k.id] ?? 0;
        if (c > 0 && !dim) {
          const hot = Math.min(1, c / besucheRef.current.max);
          const rad = r * (2.6 + hot * 3.2);
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const hg = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
          hg.addColorStop(0, `rgba(255,${Math.round(190 - hot * 130)},50,${0.18 + 0.5 * hot})`);
          hg.addColorStop(1, "rgba(255,70,0,0)");
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      // 🔎 Verwaiste Notiz (kaum vernetzt): dünner hohler Ring als „verbinde mich"-Hinweis
      if (k.typ === "notiz" && k.grad <= 1 && !k.favorit) {
        ctx.globalAlpha = dim ? 0.12 : 0.45;
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(sx, sy, r + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
      return r;
    };

    /* ✨ Licht-Pulse: kleine Lichtpunkte wandern über die Kanten —
     * sichtbarer „Datenfluss" durch die Galaxie. Deterministisch geseedet. */
    let pulsSeed = 29;
    const pulsRnd = () => { pulsSeed = (pulsSeed * 16807) % 2147483647; return pulsSeed / 2147483647; };
    type Puls = { kante: number; start: number; dauer: number };
    let pulse: Puls[] = [];
    const fuellePulse = (t: number) => {
      // Ambient-Fluss skaliert mit der Bewegungs-Intensität (TEAM SYNAPSE);
      // #244: FPS-Drossel reduziert die Pulszahl zusätzlich, wenn die Bildrate einbricht.
      const ziel = Math.max(0, Math.min(30, Math.ceil((kanten.length / 3) * bewegungRef.current * fpsFaktor)));
      while (pulse.length < ziel) {
        pulse.push({ kante: Math.floor(pulsRnd() * kanten.length), start: t + pulsRnd() * 1200, dauer: 1300 + pulsRnd() * 1800 });
      }
      pulse = pulse.filter((p) => t < p.start + p.dauer);
    };
    /* 🔥 Feuere einen Knoten (TEAM SYNAPSE): seine Synapsen leuchten (Licht-Pulse
     * wandern die Kanten entlang), das Neuron glüht kurz auf, und Nachbarn werden
     * verzögert mit-angeregt → Kaskade (Wahrscheinlichkeit sinkt je Hop + Intensität). */
    const feuere = (id: string, t: number, hop: number) => {
      if (reduce || flachRef.current) return;
      if (t - (glut.get(id) ?? -1e9) < 300) return; // Refraktärzeit
      glut.set(id, t);
      const eIdx = adj.get(id);
      if (!eIdx) return;
      const mo = bewegungRef.current;
      eIdx.forEach((i, n) => {
        pulse.push({ kante: i, start: t + n * 24, dauer: 560 });
        if (hop <= 1) return;
        const e = kanten[i];
        const nb = e.von === id ? e.zu : e.von;
        if (pulsRnd() < 0.5 * mo * (hop / 3)) {
          geplant.push({ id: nb, zeit: t + 210 + pulsRnd() * 190, hop: hop - 1 });
        }
      });
    };
    /* 💥 Klick-Impuls: Aktivierungswelle — beim Fokus-Klick feuert der Knoten.
     * Im Neuronal-Modus als echte Kaskade, sonst schlichte Pulse über seine Kanten. */
    const impulsAuf = (id: string) => {
      if (reduce || flachRef.current) return;
      if (stil === "neuronal") { feuere(id, simT, 3); return; }
      kanten.forEach((e, i) => {
        if (e.von === id || e.zu === id) pulse.push({ kante: i, start: simT + (i % 5) * 70, dauer: 750 });
      });
    };

    const zeichnePulse = (t: number, projMap: Map<string, Proj>, hoverAktiv: boolean) => {
      for (const p of pulse) {
        if (t < p.start) continue;
        const e = kanten[p.kante];
        if (relationAusRef.current.has(e.art)) continue;
        const a = projMap.get(e.von), b = projMap.get(e.zu);
        if (!a || !b) continue;
        const u0 = (t - p.start) / p.dauer;
        const u = u0 * u0 * (3 - 2 * u0); // ease-in-out
        const pkt = kurvenPunkt(a, b, p.kante, u);
        const x = pkt.x, y = pkt.y;
        const tiefe = a.depth + (b.depth - a.depth) * u;
        const farbe = farbeVon(b.k);
        // #245 Pulsintensität nach Beziehungsstärke (neutral 1.0 bei ausgeschaltetem Regler)
        const pG = kantenGewichtRef.current ? 0.6 + (gewichtRef.current[p.kante] ?? 0.5) * 0.8 : 1;
        ctx.globalAlpha = Math.min(1, (hoverAktiv ? 0.25 : 0.75) * (0.35 + Math.max(0, tiefe) * 0.65) * Math.sin(Math.PI * Math.min(1, u0)) * pG);
        ctx.fillStyle = farbe;
        ctx.shadowColor = farbe;
        ctx.shadowBlur = 9 * pG;
        ctx.beginPath();
        ctx.arc(x, y, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const zeichne = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const hintergrund = ctx.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.48, Math.max(w, h) * 0.72);
      hintergrund.addColorStop(0, "rgba(38,30,75,0.16)");
      hintergrund.addColorStop(0.48, "rgba(8,12,28,0.05)");
      hintergrund.addColorStop(1, "rgba(0,0,0,0.34)");
      ctx.fillStyle = hintergrund;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.strokeStyle = "rgba(167,139,250,0.055)";
      ctx.lineWidth = 1;
      for (let ring = 1; ring <= 4; ring++) {
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, ring * Math.min(w, h) * 0.105, ring * Math.min(w, h) * 0.055, -0.24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      const projMap = new Map(projekte.map((p) => [p.k.id, p]));
      const hover = hoverRef.current;
      const anker = hover ?? fokus; // Hover ODER fokussierter Knoten hebt sein Netz hervor
      const nb = anker ? nachbarn(anker.id) : null;
      // 🔍/⭐ Filter: Suchtreffer bzw. Favoriten leuchten, alles andere dimmt
      const q = sucheRef.current.trim().toLowerCase();
      const nurF = favRef.current;
      const passt = (k: UniKnoten) =>
        (!q || k.typ === "zentrum" || k.titel.toLowerCase().includes(q))
        && (!nurF || k.favorit || k.typ === "hub" || k.typ === "zentrum");

      // Kanten: gebogene Fasern + schimmernde Partikel-Strömе entlang der Kurve.
      // 🧵 Nutzer-Einstellungen (Stärke/Strichart/Glow/Fluss) live aus dem Ref.
      const ks = kantenRef.current;
      ctx.setLineDash(ks.strich === "dash" ? [7, 5] : ks.strich === "dot" ? [1.5, 5] : []);
      const beam = ks.strich === "beam";
      const baseBlur = beam ? Math.max(6, ks.glow) : ks.glow;
      ctx.shadowBlur = baseBlur;
      const pfadAn = pfadAktivRef.current;
      kanten.forEach((e, i) => {
        if (relationAusRef.current.has(e.art)) return;
        const a = projMap.get(e.von), b = projMap.get(e.zu);
        if (!a || !b) return;
        const aktiv = anker && (e.von === anker.id || e.zu === anker.id);
        // 🧭 #11 Pfad: die Kanten des kürzesten Pfads leuchten golden, der Rest dimmt
        const aufPfad = pfadAn && pfadKantenRef.current.has(i);
        const tiefe = (a.depth + b.depth) / 2;
        // #245 Beziehungsstärke → dünner/blasser bei schwacher, kräftiger bei starker
        // Verbindung (Gewicht 0..1). Nur auf die Grund-Kante; aktive/Pfad-Kanten
        // behalten ihre Hervorhebung. Bei ausgeschaltetem Regler neutral (1.0).
        const gFaktor = kantenGewichtRef.current ? 0.55 + (gewichtRef.current[i] ?? 0.5) * 0.8 : 1;
        const basisAlpha = aktiv ? 0.8 : Math.max(0.035, 0.055 + tiefe * 0.1) * (anker ? 0.3 : 1);
        const alpha = pfadAn
          ? (aufPfad ? 0.98 : 0.03)
          : basisAlpha * (aktiv ? 1 : gFaktor);
        const farbe = aufPfad ? "#fbbf24" : kantenFarbe(e.art);
        const c = kurvenPunkt(a, b, i, 0.5);
        ctx.strokeStyle = hexA(farbe, alpha * (e.art === "struktur" ? 0.65 : 1));
        if (beam || ks.glow > 0 || aufPfad) ctx.shadowColor = farbe;
        if (aufPfad) ctx.shadowBlur = Math.max(baseBlur, 10);
        // 🧵 Stärke einstellbar; Beam etwas dicker; aktive/Pfad-Kante hervorgehoben;
        // #245: Grund-Kante zusätzlich mit der Beziehungsstärke skaliert.
        ctx.lineWidth = (aufPfad ? 2.4 : aktiv ? 1.4 : 0.7 * gFaktor) * ks.staerke * (beam ? 1.6 : 1)
          * (e.art === "link" ? paarDicke(e.von, e.zu) : 1);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(c.cx, c.cy, b.sx, b.sy);
        ctx.stroke();
        if (aufPfad) ctx.shadowBlur = baseBlur;
        // Partikel-Faser (Referenz: Ströme aus Lichtpünktchen statt Volltonlinie)
        // #244: FPS-Drossel dünnt die Partikel je Faser aus, wenn die Bildrate einbricht.
        const d = Math.hypot(b.sx - a.sx, b.sy - a.sy);
        const n = Math.min(14, Math.floor((d / 22) * fpsFaktor));
        if (n > 1 && !flachRef.current && ks.fluss && (!pfadAn || aufPfad)) {
          ctx.fillStyle = farbe;
          for (let sIdx = 1; sIdx < n; sIdx++) {
            const u = sIdx / n;
            const pkt = kurvenPunkt(a, b, i, u);
            const schimmer = reduce ? 0.5 : 0.3 + 0.7 * Math.abs(Math.sin(t * 0.0016 + i * 2.1 + sIdx * 0.9));
            ctx.globalAlpha = Math.min(1, alpha * 1.7) * schimmer;
            ctx.fillRect(pkt.x, pkt.y, 1.1, 1.1);
          }
          ctx.globalAlpha = 1;
        }
      });
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      // Licht-Pulse über den Kanten (aus bei reduced-motion + Leistungs-Modus; ⏸ friert ein)
      if (!reduce && !flachRef.current) {
        if (!pauseRef.current) fuellePulse(t);
        zeichnePulse(t, projMap, !!anker);
      }

      // Knoten (hinten → vorn)
      const pfadNodeAn = pfadAktivRef.current;
      for (const pr of projekte) {
        const { k, sx, sy, depth, scale } = pr;
        const dim0 = (anker && anker.id !== k.id && !nb!.has(k.id)) || !passt(k)
          || (pfadNodeAn && k.typ !== "zentrum" && !pfadIdsRef.current.has(k.id))
          || (markierRef.current.size > 0 && k.typ !== "zentrum" && !markierRef.current.has(k.id));
        if (k.typ === "zentrum") {
          // Das Zentrum ist ein schwarzes Loch — außer Sonnensystem (Sonne) / Neuronal (Neuro-Kern)
          if (stil === "sonnensystem") zeichneSonne(sx, sy, 13 * scale, t, !!dim0);
          else if (stil === "neuronal") zeichneNeuroKern(sx, sy, 12 * scale, t, !!dim0);
          else zeichneSchwarzesLoch(sx, sy, 15 * scale, t, !!dim0);
          ctx.textAlign = "center";
          ctx.globalAlpha = dim0 ? 0.25 : 0.95;
          ctx.fillStyle = "#f5f7ff";
          ctx.font = "700 12px ui-monospace, SFMono-Regular, monospace";
          ctx.fillText("RED OS", sx, sy - 15 * scale - 30);
          ctx.globalAlpha = dim0 ? 0.15 : 0.55;
          ctx.font = "9px ui-monospace, SFMono-Regular, monospace";
          ctx.fillText(`${knoten.length - 1} KNOTEN · ${kanten.length} FASERN`, sx, sy - 15 * scale - 19);
          ctx.globalAlpha = 1;
          continue;
        }
        const dim = dim0 as boolean;
        const r = zeichneNeuron(pr, !!dim, t);
        if (iconsRef.current && !dim && k.typ !== "hub" && depth > 0.05) {
          ctx.globalAlpha = 0.85;
          ctx.font = `${Math.max(8, 9 * scale)}px system-ui, sans-serif`;
          ctx.textAlign = "left";
          ctx.fillText(UNI_TYP_ICON[k.typ] ?? "•", sx + r + 3, sy - r - 2);
          ctx.globalAlpha = 1;
        }
        // 🔍 Suchtreffer: Cyan-Ring um passende Knoten (Zentrum ist oben schon raus)
        if (q && k.titel.toLowerCase().includes(q)) {
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sx, sy, r + 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        // 🧭 #11 Pfad: goldener Ring um die Knoten des kürzesten Pfads
        if (pfadNodeAn && pfadIdsRef.current.has(k.id)) {
          ctx.globalAlpha = 0.95;
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.shadowColor = "#fbbf24";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(sx, sy, r + 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }
        // 🩺 Graph-Pflege-Markierung: cyaner Ring um die aus dem Dashboard gezeigten Knoten
        if (markierRef.current.size > 0 && markierRef.current.has(k.id)) {
          ctx.globalAlpha = 0.95;
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 2;
          ctx.shadowColor = "#22d3ee";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(sx, sy, r + 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }
        // Labels im Referenz-Stil: Monospace, Hubs mit echter Statistik
        if (k.typ === "hub") {
          const anzahl = knotenJeHub.get(k.id) || 0;
          const akt = ((k.grad / totalKanten) * 100).toFixed(1);
          ctx.textAlign = "center";
          ctx.globalAlpha = dim ? 0.25 : 0.95;
          ctx.fillStyle = farbeVon(k);
          ctx.font = "700 11px ui-monospace, SFMono-Regular, monospace";
          ctx.fillText(k.titel.toUpperCase(), sx, sy - r * 2.2 - 14);
          ctx.globalAlpha = dim ? 0.15 : 0.6;
          ctx.fillStyle = "#e6eaf5";
          ctx.font = "9px ui-monospace, SFMono-Regular, monospace";
          ctx.fillText(`${anzahl} KNOTEN · AKTIVITÄT ${akt}%`, sx, sy - r * 2.2 - 3);
          ctx.globalAlpha = 1;
        } else if (anker?.id === k.id || (!hover && depth > 0.35 && k.grad >= 3)) {
          ctx.textAlign = "center";
          ctx.globalAlpha = dim ? 0.2 : 0.9;
          ctx.fillStyle = "#e6eaf5";
          ctx.font = "10px ui-monospace, SFMono-Regular, monospace";
          const tx = k.titel.length > 24 ? k.titel.slice(0, 23) + "…" : k.titel;
          ctx.fillText(tx, sx, sy - r - 7);
          ctx.globalAlpha = 1;
        }
      }

      if (traumRef.current) {
        const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.72);
        vg.addColorStop(0, "rgba(4,6,18,0)");
        vg.addColorStop(1, "rgba(2,3,12,0.55)");
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(30,41,99,0.06)";
        ctx.fillRect(0, 0, w, h);
      }

      // 🗺 #13 Mini-Map: kompakte Draufsicht (px/pz) unten rechts — Orientierung
      // im großen Netz; Hubs größer, Pfad-Knoten golden. Auf schmalen Screens aus.
      if (minimapRef.current && w > 560) {
        const mw = 132, mh = 96, pad = 12;
        const ox = w - mw - pad, oy = h - mh - pad;
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = "rgba(8,12,24,0.72)";
        ctx.strokeStyle = "rgba(148,163,184,0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.rect(ox, oy, mw, mh);
        ctx.fill();
        ctx.stroke();
        const RR = 1.5;
        const mx = (px: number) => ox + mw / 2 + (px / RR) * (mw / 2 - 6);
        const my = (pz: number) => oy + mh / 2 + (pz / RR) * (mh / 2 - 6);
        for (const k of knoten) {
          if (k.typ === "zentrum" || ausRef.current.has(k.typ)) continue;
          const p = positionen.pos.get(k.id);
          if (!p) continue;
          const aufPfad = pfadAktivRef.current && pfadIdsRef.current.has(k.id);
          ctx.fillStyle = aufPfad ? "#fbbf24" : k.typ === "hub" ? farbeVon(k) : hexA(farbeVon(k), 0.7);
          ctx.beginPath();
          ctx.arc(mx(p.x), my(p.z), aufPfad ? 2.6 : k.typ === "hub" ? 2.4 : 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = "#94a3b8";
        ctx.font = "8px ui-monospace, SFMono-Regular, monospace";
        ctx.textAlign = "left";
        ctx.fillText("MINI-MAP · DRAUFSICHT", ox + 6, oy + 11);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const findeHover = () => {
      if (mausX < 0) return null;
      let best: Proj | null = null;
      let bestD = 169; // 13px²
      for (const pr of projekte) {
        const dx = pr.sx - mausX, dy = pr.sy - mausY;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = pr; }
      }
      return best?.k ?? null;
    };

    // 🎯 Fokus-Flug auf einen Knoten: Kamera gleitet hin (bandbewusst),
    // Netz leuchtet auf, Aktivierungswelle läuft über seine Kanten.
    const fliegeAn = (k: UniKnoten) => {
      // 500er #227: Ausgangspunkt merken ("" = Übersicht) — außer beim Zurück-Flug selbst
      if (!zurueckFlugRef.current && fokus?.id !== k.id) {
        historieRef.current.push(fokus ? fokus.id : "");
        if (historieRef.current.length > 20) historieRef.current.shift();
        setHistLen(historieRef.current.length);
      }
      zurueckFlugRef.current = false;
      fokus = k;
      const p = positionen.pos.get(k.id);
      if (p) {
        const bd = positionen.band.get(k.id);
        if (bd && !reduce) {
          // kreisende Knoten: Ziel = aktuelle (rotierte) Position
          const th = (simT * 0.00008) / Math.pow(bd, 1.5);
          const cB = Math.cos(th), sB = Math.sin(th);
          blickZiel = { x: p.x * cB - p.z * sB, y: p.y, z: p.x * sB + p.z * cB };
        } else blickZiel = { ...p };
      }
      zoomZiel = k.typ === "zentrum" ? 1.15 : 1.85;
      setFokusInfo(k);
      impulsAuf(k.id);
    };

    // HUD: ◎ Zentrieren setzt Kamera + Fokus zurück (Referenz: CENTER);
    // fliegeZu = Fokus-Flug per Suche (Enter)
    steuerRef.current = {
      zentrieren: () => {
        fokus = null;
        setFokusInfo(null);
        blickZiel = { x: 0, y: 0, z: 0 };
        zoomZiel = 1;
        yaw = yaw0; pitch = pitch0; yawVel = 0; pitchVel = 0;
      },
      fliegeZu: (id: string) => {
        const k = knoten.find((x) => x.id === id);
        if (k) fliegeAn(k);
      },
      // neu #11: Zoom-Buttons — gleiche Grenzen wie das Mausrad
      zoomen: (faktor: number) => { zoomZiel = Math.max(0.55, Math.min(2.6, zoomZiel * faktor)); },
    };

    let raf = 0;
    const loop = (t: number) => {
      const dt = letztesT ? Math.min(250, t - letztesT) : 16; // 250: auch bei <10fps läuft die Sim in Echtzeit
      letztesT = t;
      // #244 FPS-Wächter: gleitende Bildrate (EMA) über alle echten Frames; ein einzelner
      // Ruckler (z. B. Tab-Rückkehr) wird durch EMA + 2,5s-Schwelle nicht zur Fehlauslösung.
      // Bleibt sie ~2,5s unter 30 fps → drosseln, erholt sie sich ~4s über 45 fps → zurück.
      if (dt > 0) {
        fps += (1000 / dt - fps) * 0.1;
        if (fps < 30) { fpsUnter += dt; fpsUeber = 0; }
        else if (fps > 45) { fpsUeber += dt; fpsUnter = 0; }
        else { fpsUnter = 0; fpsUeber = 0; }
        if (!fpsGedrosselt && fpsUnter > 2500) { fpsGedrosselt = true; fpsFaktor = 0.4; setGedrosselt(true); }
        else if (fpsGedrosselt && fpsUeber > 4000) { fpsGedrosselt = false; fpsFaktor = 1; setGedrosselt(false); }
      }
      if (!pauseRef.current) simT += dt; // ⏸ friert Drift/Fasern/Pulse ein
      if (!dragging) {
        yaw += yawVel; pitch += pitchVel;
        yawVel *= 0.95; pitchVel *= 0.95;
        // Auto-Rotation, zeitbasiert (fps-unabhängig), Intensität skaliert — aus bei
        // DNA/Zeitachse (Seitenansicht = Lese-Perspektive), reduced-motion, Leistungs-Modus
        if (!reduce && !flachRef.current && !pauseRef.current && Math.abs(yawVel) < 0.0004
          && stil !== "dna" && stil !== "zeitachse") yaw += 0.00014 * dt * bewegungRef.current * (traumRef.current ? 0.45 : 1);
      }
      pitch = Math.max(-1.2, Math.min(1.2, pitch));
      // Kamera gleitet weich zu Fokus-Ziel und Zoom-Ziel — zeitbasiert,
      // damit der Flug auch bei niedriger fps gleich lang dauert
      const glatt = glaettung(dt);
      blick.x += (blickZiel.x - blick.x) * glatt;
      blick.y += (blickZiel.y - blick.y) * glatt;
      blick.z += (blickZiel.z - blick.z) * glatt;
      zoom += (zoomZiel - zoom) * glatt;
      // 🧠 Neuronale Kaskade: fällige Folge-Feuerungen auslösen; im Neuronal-Modus
      // zusätzlich spontan feuern (Ruhe-Aktivität eines lebenden Netzes). Rate skaliert.
      if (!pauseRef.current && !reduce && !flachRef.current) {
        if (geplant.length) {
          const faellig = geplant.filter((g) => g.zeit <= simT);
          if (faellig.length) {
            geplant = geplant.filter((g) => g.zeit > simT);
            for (const g of faellig) feuere(g.id, simT, g.hop);
          }
        }
        if (stil === "neuronal" && simT >= naechsteSpontan && datenIds.length) {
          feuere(datenIds[Math.floor(pulsRnd() * datenIds.length)], simT, 3);
          naechsteSpontan = simT + (850 + pulsRnd() * 1300) / bewegungRef.current;
        }
      }
      projiziere(simT);
      const hv = findeHover();
      if (hv?.id !== hoverRef.current?.id) {
        hoverRef.current = hv;
        setHoverInfo(hv);
      }
      canvas.style.cursor = hv ? "pointer" : dragging ? "grabbing" : "grab";
      zeichne(simT);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onDown = (e: PointerEvent) => {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mausX = e.clientX - rect.left; mausY = e.clientY - rect.top;
      if (dragging) {
        yawVel = (e.clientX - lastX) * 0.005;
        pitchVel = (e.clientY - lastY) * 0.004;
        yaw += yawVel; pitch += pitchVel;
        lastX = e.clientX; lastY = e.clientY;
      }
    };
    const onUp = () => { dragging = false; };
    const onLeave = () => { mausX = -1; mausY = -1; };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomZiel = Math.max(0.55, Math.min(2.6, zoomZiel * (e.deltaY < 0 ? 1.08 : 0.93)));
    };
    const onClick = (e: MouseEvent) => {
      // Ziel direkt aus den Klick-Koordinaten bestimmen (nicht aus dem
      // Hover-Ref: das hinkt einen Frame hinterher, und Touch hat kein Hover)
      const rect = canvas.getBoundingClientRect();
      mausX = e.clientX - rect.left;
      mausY = e.clientY - rect.top;
      const k = findeHover();
      if (!k) {
        // Klick ins Leere → zurückfliegen
        if (fokus) {
          fokus = null;
          blickZiel = { x: 0, y: 0, z: 0 };
          zoomZiel = 1;
          setFokusInfo(null);
        }
        return;
      }
      if (fokus?.id === k.id) {
        // Zweiter Klick auf den fokussierten Knoten → Bereich öffnen
        if (k.typ === "ghost") {
          showToast(`„${k.titel}" existiert noch nicht — leg die Notiz im Wissen an.`);
          onNavigate("knowledge");
          return;
        }
        merkeGraphFokus(k);
        onNavigate(k.tab);
        return;
      }
      // Erster Klick → Fokus-Flug: Kamera gleitet hin, Netz leuchtet auf,
      // 💥 Aktivierungswelle läuft über die Kanten des Knotens
      letzterKlick = k;
      fliegeAn(k);
    };
    // 500er #246: Doppelklick = Fokus + Öffnen in einem. Fällt der zweite
    // Klick wegen des Kamera-Flugs ins Leere, zählt der zuletzt getroffene Knoten.
    let letzterKlick: UniKnoten | null = null;
    const onDblClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mausX = e.clientX - rect.left;
      mausY = e.clientY - rect.top;
      const k = findeHover() ?? letzterKlick;
      if (!k || k.typ === "zentrum") return;
      if (k.typ === "ghost") {
        showToast(`„${k.titel}" existiert noch nicht — leg die Notiz im Wissen an.`);
        onNavigate("knowledge");
        return;
      }
      merkeGraphFokus(k);
      onNavigate(k.tab);
    };
    canvas.addEventListener("dblclick", onDblClick);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("click", onClick);

    return () => {
      kameraRef.current = { stil, yaw, pitch, zoom, blick: { ...blick } }; // Kamera für den Neustart merken
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("dblclick", onDblClick);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("click", onClick);
    };
  }, [knoten, kanten, positionen, stil, reduce, onNavigate, showToast]);

  const datenKnoten = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
  const insights = useMemo(() => analyzeGraph(knoten, kanten), [knoten, kanten]);
  const typenImGraph = [...new Set(datenKnoten.map((k) => k.typ))]
    .filter((t): t is UniTyp => t in UNI_TYP_LABEL || t === "ghost");

  // 📈 Live-Statistik: je Typ, Top-Vernetzte, Notizen ohne Querverbindung
  const stats = useMemo(() => {
    const daten = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
    const jeTyp = new Map<UniTyp, number>();
    for (const k of daten) jeTyp.set(k.typ, (jeTyp.get(k.typ) || 0) + 1);
    const top = [...daten].sort((a, b) => b.grad - a.grad).slice(0, 3);
    const verwaist = daten.filter((k) => k.typ === "notiz" && k.grad <= 1).length;
    return { jeTyp: [...jeTyp.entries()], top, verwaist };
  }, [knoten]);

  // 🔍 Treffer-Liste (500er #247): sortiert Titel-Anfang vor Enthält, dann Grad —
  // seitlich anklickbar; Enter fliegt weiter zum besten Treffer.
  const sucheTreffer = useMemo(() => {
    const q = suche.trim().toLowerCase();
    if (!q) return [];
    return knoten
      .filter((k) => k.typ !== "zentrum" && k.titel.toLowerCase().includes(q))
      .sort((a, b) =>
        (a.titel.toLowerCase().startsWith(q) ? 0 : 1) - (b.titel.toLowerCase().startsWith(q) ? 0 : 1)
        || b.grad - a.grad)
      .slice(0, 8);
  }, [knoten, suche]);
  const sucheAbschicken = () => {
    if (!suche.trim()) return;
    if (!sucheTreffer.length) { showToast(`Kein Treffer für „${suche.trim()}"`); return; }
    steuerRef.current?.fliegeZu(sucheTreffer[0].id);
  };

  // 🧭 #11: besten Knoten zu einem Suchbegriff finden (Titel-Anfang vor Enthält)
  const besterKnoten = (q: string): UniKnoten | null => {
    const qq = q.trim().toLowerCase();
    if (!qq) return null;
    return knoten
      .filter((k) => k.typ !== "zentrum" && k.titel.toLowerCase().includes(qq))
      .sort((a, b) => (a.titel.toLowerCase().startsWith(qq) ? 0 : 1) - (b.titel.toLowerCase().startsWith(qq) ? 0 : 1) || b.grad - a.grad)[0] ?? null;
  };
  const pfadLoeschen = () => {
    pfadAktivRef.current = false;
    pfadIdsRef.current = new Set();
    pfadKantenRef.current = new Set();
    setPfadInfo(null);
  };
  const findePfad = () => {
    const von = besterKnoten(pfadVon), bis = besterKnoten(pfadBis);
    if (!von || !bis) { setPfadInfo({ fehler: "Knoten nicht gefunden — Titel genauer eingeben." }); pfadAktivRef.current = false; return; }
    if (von.id === bis.id) { setPfadInfo({ fehler: "Bitte zwei verschiedene Knoten wählen." }); pfadAktivRef.current = false; return; }
    // Kanten-Adjazenz (ungerichtet) → Breitensuche = kürzester Pfad
    const adj = new Map<string, string[]>();
    for (const e of kanten) {
      (adj.get(e.von) ?? adj.set(e.von, []).get(e.von)!).push(e.zu);
      (adj.get(e.zu) ?? adj.set(e.zu, []).get(e.zu)!).push(e.von);
    }
    const prev = new Map<string, string>();
    const seen = new Set([von.id]);
    const queue: string[] = [von.id];
    while (queue.length) {
      const cur = queue.shift()!;
      if (cur === bis.id) break;
      for (const nb of adj.get(cur) ?? []) if (!seen.has(nb)) { seen.add(nb); prev.set(nb, cur); queue.push(nb); }
    }
    if (!seen.has(bis.id)) {
      pfadLoeschen();
      setPfadInfo({ fehler: `Keine Verbindung zwischen „${von.titel}" und „${bis.titel}".` });
      return;
    }
    const pfad: string[] = [];
    for (let c: string | undefined = bis.id; c; c = prev.get(c)) pfad.unshift(c);
    const kantenSet = new Set<number>();
    for (let i = 0; i < pfad.length - 1; i++) {
      const a = pfad[i], b = pfad[i + 1];
      const idx = kanten.findIndex((e) => (e.von === a && e.zu === b) || (e.von === b && e.zu === a));
      if (idx >= 0) kantenSet.add(idx);
    }
    pfadIdsRef.current = new Set(pfad);
    pfadKantenRef.current = kantenSet;
    pfadAktivRef.current = true;
    setPfadInfo({ titel: pfad.map((id) => knoten.find((k) => k.id === id)?.titel ?? id), laenge: pfad.length - 1 });
    steuerRef.current?.fliegeZu(von.id);
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#c9a76a" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#a78bfa" }}>🌌 UNIVERSUM-GRAPH · ZWEITES GEHIRN IN 3D</p>
          <h1>Alles ist verbunden</h1>
          <p>
            <CountUp value={datenKnoten.length} /> Einträge · <CountUp value={kanten.length} /> Verbindungen — dein ganzes Wissen als
            Welt: 🧠 Neuronal (feuernde Synapsen), Galaxie, Hemisphären, DNA, Sonnensystem, Spinnennetz, Atom oder Zeitachse (🗺 unten).
            Ziehen dreht, Mausrad zoomt — Klick fliegt zum Knoten, zweiter Klick öffnet den Bereich.
            {gekappt.length > 0 && <> (Gezeigt: {gekappt.join(" · ")})</>}
          </p>
        </div>
      </section>

      <BrainGraphCockpit
        insights={insights}
        hiddenRelations={relationAus}
        focusDepth={fokusTiefe}
        onToggleRelation={(relation) => setRelationAus((current) => {
          const next = new Set(current);
          if (next.has(relation)) next.delete(relation); else next.add(relation);
          return next;
        })}
        onFocusDepth={setFokusTiefe}
        onFocusNode={(node) => steuerRef.current?.fliegeZu(node.id)}
        onOpenMaintenance={() => onNavigate("pflege")}
      />

      <div ref={wrapRef} className="uni-scene" data-vollbild={vollbild ? "1" : undefined}
        style={vollbild
          ? { position: "fixed", inset: 0, zIndex: 60, margin: 0, padding: 8, background: "#05070f" }
          : { marginTop: 18, position: "relative" }}>
        <div className="uni-stars" aria-hidden="true" />
        <div className="uni-stars uni-stars-2" aria-hidden="true" />
        <div className="brain-orbit brain-orbit-a" aria-hidden="true" />
        <div className="brain-orbit brain-orbit-b" aria-hidden="true" />
        {/* #244: ehrlicher Hinweis, wenn der FPS-Wächter die Effekt-Dichte gedrosselt hat */}
        {gedrosselt && (
          <div data-e2e="graph-autospar" role="status" style={{
            position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", zIndex: 5,
            padding: "4px 10px", borderRadius: 999, fontSize: 11, fontFamily: "ui-monospace, monospace",
            background: "rgba(9,11,14,0.85)", color: "#c9a76a", border: "1px solid rgba(201,167,106,0.5)",
          }} title="Niedrige Bildrate erkannt — Effekt-Dichte automatisch reduziert. Erholt sich die Rate, kehren die Effekte zurück.">
            ⚡ Auto-Sparmodus
          </div>
        )}
        {/* HUD wie in der Referenz: PAUSE · CENTER · Zoom-Hinweis */}
        {/* maxWidth 42 %: die Chip-Zeile bricht um, statt unter das rechte HUD (Suche) zu geraten */}
        <div style={{ position: "absolute", top: 12, left: 14, zIndex: 4, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", maxWidth: "42%" }}>
          <button className="wow-chip" onClick={() => setPausiert((v) => !v)} aria-pressed={pausiert}>
            {pausiert ? "▶ Weiter" : "⏸ Pause"}
          </button>
          <button className="wow-chip" onClick={() => steuerRef.current?.zentrieren()}>◎ Zentrieren</button>
          {markierIds.size > 0 && (
            <button className="wow-chip active" data-e2e="markierung-loeschen" style={{ borderColor: "#22d3ee" }}
              title="Graph-Pflege-Markierung aufheben"
              onClick={() => setMarkierIds(new Set())}>✕ Markierung ({markierIds.size})</button>
          )}
          {histLen > 0 && (
            <button className="wow-chip" onClick={fokusZurueck} title="Zum vorherigen Fokus zurückfliegen" data-e2e="fokus-zurueck">↩ Zurück</button>
          )}
          <button className="wow-chip" onClick={screenshot} aria-label="Screenshot als PNG" title="Aktuelle Ansicht als PNG speichern">📸</button>
          {/* neu #11: Zoom-Buttons */}
          <button className="wow-chip" onClick={() => steuerRef.current?.zoomen(1.2)} aria-label="Vergrößern" title="Vergrößern">➕</button>
          <button className="wow-chip" onClick={() => steuerRef.current?.zoomen(1 / 1.2)} aria-label="Verkleinern" title="Verkleinern">➖</button>
          {/* 🎥 500er #248: „Meine Woche"-Kamera-Tour (nur wenn Knoten aus den letzten 7 Tagen existieren) */}
          {wochenKnoten.length > 0 && (
            <button className={`wow-chip${tourAktiv ? " active" : ""}`} aria-pressed={tourAktiv}
              data-e2e="woche-tour" onClick={tourWoche}
              style={tourAktiv ? { borderColor: "#c9a76a", color: "#e2c892" } : undefined}
              title={`Kamera-Tour zu den ${wochenKnoten.length} Knoten der letzten 7 Tage`}
              aria-label="Meine Woche — Kamera-Tour der letzten 7 Tage">
              {tourAktiv ? "⏹ Woche" : "🎥 Woche"}
            </button>
          )}
          {/* neu #20: Zufalls-Knoten */}
          <button className="wow-chip" data-e2e="zufalls-knoten" onClick={() => {
            if (!datenKnoten.length) return;
            const k = datenKnoten[Math.floor(Math.random() * datenKnoten.length)];
            steuerRef.current?.fliegeZu(k.id);
          }} aria-label="Zufälliger Knoten" title="Überrasch mich — flieg zu einem zufälligen Knoten">🎲</button>
          {/* neu #25: Knoten-Liste als CSV */}
          <button className="wow-chip" data-e2e="graph-csv" onClick={() => {
            const kopf = ["Titel", "Typ", "Verbindungen", "Bereich"];
            const zeilen = datenKnoten.map((k) => [k.titel, UNI_TYP_LABEL[k.typ] ?? k.typ, String(k.grad), k.tab]);
            ladeCsvHerunter(`red-universum-${new Date().toISOString().slice(0, 10)}.csv`, kopf, zeilen);
            showToast(`⬇️ ${datenKnoten.length} Knoten als CSV exportiert.`);
          }} aria-label="Knoten als CSV" title="Knoten-Liste als CSV herunterladen">⬇ CSV</button>
          <button className={`wow-chip${legendeAn ? " active" : ""}`} aria-pressed={legendeAn}
            onClick={legendeWechseln} aria-label="Legende" title="Farb-Legende (Typ-Filter) ein-/ausblenden">🏷</button>
          {/* 🗺 #13 Mini-Map an/aus */}
          <button className={`wow-chip${minimapAn ? " active" : ""}`} aria-pressed={minimapAn}
            data-e2e="minimap-toggle" onClick={minimapWechseln}
            aria-label="Mini-Karte" title="Mini-Karte (Draufsicht) in der Ecke ein-/ausblenden">🗺</button>
          {/* ⛶ #24 Vollbild-Graph */}
          <button className={`wow-chip${vollbild ? " active" : ""}`} aria-pressed={vollbild}
            data-e2e="vollbild-toggle" onClick={vollbildWechseln}
            title="Graph im Vollbild (ESC schließt)">{vollbild ? "✕ Schließen" : "⛶ Vollbild"}</button>
          {/* neu #23: aktueller Fokus-Knoten benannt im HUD */}
          {fokusInfo && (
            <span className="wow-chip" data-e2e="fokus-name" style={{ color: fokusInfo.farbe, cursor: "default" }}>🎯 {fokusInfo.titel.length > 22 ? fokusInfo.titel.slice(0, 21) + "…" : fokusInfo.titel}</span>
          )}
          <small style={{ color: "var(--wow-muted)", fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "ui-monospace, monospace" }}>
            Ziehen = drehen · Scrollen = zoomen · Doppelklick öffnet
          </small>
        </div>
        {/* 🔍 Suche + ⭐ Favoriten + 📈 Stats + ⏳ Zeitreise (HUD rechts) */}
        <div style={{ position: "absolute", top: 12, right: 14, zIndex: 3, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end", maxWidth: "55%" }}>
          <input
            ref={sucheInputRef}
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") sucheAbschicken(); }}
            placeholder="🔍 Suchen · Enter fliegt hin"
            aria-label="Wissenswelt durchsuchen"
            style={{
              width: 185, padding: "6px 11px", borderRadius: 999, fontSize: 12,
              border: "1px solid rgba(148,163,184,0.35)", background: "rgba(8,12,24,0.6)",
              color: "#e6eaf5", outline: "none",
            }}
          />
          <button className={`wow-chip${nurFav ? " active" : ""}`} aria-pressed={nurFav}
            aria-label="Favoriten hervorheben" title="Nur Favoriten-Notizen hervorheben" onClick={() => setNurFav((v) => !v)}>⭐</button>
          <button className={`wow-chip${statsOffen ? " active" : ""}`} aria-pressed={statsOffen}
            aria-label="Statistik" title="Live-Statistik" onClick={() => setStatsOffen((v) => !v)}>📈</button>
          {zeitSpanne && (
            <button className={`wow-chip${zeitAktiv ? " active" : ""}`} aria-pressed={zeitAktiv}
              aria-label="Zeitreise" title="Zeitreise: das Netz wachsen sehen" onClick={() => setZeitAktiv((v) => !v)}>⏳</button>
          )}
        </div>
        {/* 500er #247: Treffer-Liste seitlich — Klick fliegt hin */}
        {sucheTreffer.length > 0 && (
          <div className="wow-card" data-e2e="such-treffer" style={{
            position: "absolute", top: 52, right: 14, zIndex: 4, padding: "6px 8px",
            width: 225, maxHeight: 240, overflowY: "auto",
          }}>
            {sucheTreffer.map((k) => (
              <button key={k.id} onClick={() => steuerRef.current?.fliegeZu(k.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 7, width: "100%", textAlign: "left",
                  background: "transparent", border: "none", padding: "4px 6px", borderRadius: 7,
                  fontSize: 12, color: "inherit", cursor: "pointer",
                }}>
                <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: 4, background: k.farbe, flexShrink: 0 }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.titel}</span>
                <span style={{ marginLeft: "auto", fontSize: 10, color: "var(--wow-muted)" }}>{k.grad}</span>
              </button>
            ))}
          </div>
        )}
        {statsOffen && (
          <div className="wow-card" style={{
            position: "absolute", top: 52, right: 14, zIndex: 3, padding: "10px 14px",
            width: 235, fontFamily: "ui-monospace, monospace", fontSize: 11, lineHeight: 1.65,
          }}>
            <div style={{ letterSpacing: "0.12em", color: "var(--wow-muted)", fontSize: 9.5 }}>📈 LIVE-STATISTIK</div>
            <div style={{ fontWeight: 700 }}>{datenKnoten.length} KNOTEN · {kanten.length} FASERN</div>
            {stats.jeTyp.map(([t, n]) => (
              <div key={t} style={{ color: UNI_FARBEN[t] }}>{(UNI_TYP_LABEL[t] ?? "GEPLANT").toUpperCase()}: {n}</div>
            ))}
            <div style={{ marginTop: 5, color: "var(--wow-muted)", fontSize: 9.5, letterSpacing: "0.12em" }}>TOP-VERNETZT</div>
            {stats.top.map((k) => (
              <div key={k.id}>· {k.titel.length > 21 ? k.titel.slice(0, 20) + "…" : k.titel} ({k.grad})</div>
            ))}
            <div style={{ marginTop: 5, color: stats.verwaist ? "#fbbf24" : "var(--wow-muted)" }}>
              {stats.verwaist} Notiz{stats.verwaist === 1 ? "" : "en"} ohne Querverbindung
            </div>
          </div>
        )}
        {zeitAktiv && zeitSpanne && (
          <div className="wow-card" style={{ position: "absolute", right: 14, bottom: 14, zIndex: 3, padding: "9px 14px", width: 265 }}>
            <label style={{ fontSize: 10.5, color: "var(--wow-muted)", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "ui-monospace, monospace", display: "block" }}>
              ⏳ Zeitreise (Notizen) · bis {new Date(zeitCutoff).toLocaleDateString("de-CH")}
              <input type="range" min={0} max={100} value={zeitWert}
                aria-label="Zeitreise-Cutoff"
                onChange={(e) => { setZeitWert(Number(e.target.value)); setZeitSpielt(false); }}
                style={{ width: "100%", marginTop: 6, accentColor: "#a78bfa" }} />
            </label>
            {/* #7: Wachstum abspielen */}
            <button className="wow-chip" onClick={zeitAbspielen} data-e2e="zeit-abspielen" style={{ marginTop: 6 }}
              title="Das Wachsen deines Netzes von früh nach heute abspielen">
              {zeitSpielt ? "⏸ Pause" : "▶ Abspielen"}
            </button>
          </div>
        )}
        {datenKnoten.length < 2 ? (
          <p style={{ color: "var(--wow-muted)", zIndex: 2, position: "relative", padding: 40, textAlign: "center" }}>
            Noch fast leer — schreib Notizen mit [[Wikilinks]] und #tags, leg Ziele, Gewohnheiten
            und Bücher an: jede Eingabe wird ein Stern in deiner Galaxie.
            {/* neu #27: Bedienungs-Hinweis auch im Leerzustand */}
            <br /><br /><span style={{ fontSize: 12, opacity: 0.7 }}>💡 Später: Ziehen dreht · Mausrad/➕➖ zoomt · Klick fokussiert · <b>Doppelklick öffnet</b> den Bereich.</span>
          </p>
        ) : (
          <canvas ref={canvasRef} role="img"
            aria-label={`Universum-Graph mit ${datenKnoten.length} Einträgen und ${kanten.length} Verbindungen. Bedienung per Tastatur über die Suche und Filter-Chips.`}
            style={{ width: "100%", display: "block", position: "relative", zIndex: 1, touchAction: "none" }} />
        )}
        {(hoverInfo ?? fokusInfo) && (() => {
          const info = (hoverInfo ?? fokusInfo)!;
          const istFokus = fokusInfo?.id === info.id;
          return (
            <div className="wow-card" style={{
              position: "absolute", left: 14, bottom: 14, zIndex: 3, padding: "10px 14px",
              maxWidth: 340, pointerEvents: "none",
            }}>
              <strong style={{ color: info.farbe }}>{istFokus ? "🎯 " : ""}{info.titel}</strong>
              <div style={{ fontSize: 12, color: "var(--wow-muted)" }}>
                {UNI_TYP_LABEL[info.typ] ?? (info.typ === "hub" ? "Space" : info.typ === "zentrum" ? "Zentrum" : "noch nicht angelegt")}
                {" · "}{info.grad} Verbindung{info.grad === 1 ? "" : "en"}
                {" · "}{istFokus ? "nochmal klicken → öffnen · ins Leere klicken → zurück" : "Klick fliegt hin"}
              </div>
              {/* ℹ️ Daten korrekt beschrieben: was ist dieser Knoten / wofür zuständig */}
              <div style={{ fontSize: 11.5, color: "var(--wow-muted)", marginTop: 4, opacity: 0.85 }}>{UNI_TYP_BESCHREIBUNG[info.typ]}</div>
            </div>
          );
        })()}
      </div>

      <SynapseLab
        insights={insights}
        style={stil}
        palette={palette}
        motion={bewegung}
        focusDepth={fokusTiefe}
        hiddenRelations={relationAus}
        onFocusNode={(node) => steuerRef.current?.fliegeZu(node.id)}
        onApplyWorkspace={(workspace: GraphWorkspace) => {
          stilWechseln(workspace.style);
          paletteWechseln(workspace.palette);
          bewegungWechseln(workspace.motion);
          setFokusTiefe(workspace.focusDepth);
          setRelationAus(new Set(workspace.hiddenRelations));
          showToast(`Ansicht „${workspace.name}" aktiviert.`);
        }}
      />

      {/* 🗺 Welt-Wechsler (Wissenswelt): 10 Welten + Gargantua-Kino + Palette */}
      <div style={{ marginTop: 12 }}>
        <div className="atlas-layerbar" style={{ justifyContent: "center", flexWrap: "wrap" }}>
          <button className={`wow-chip${weltOffen ? " active" : ""}`}
            aria-expanded={weltOffen}
            onClick={() => setWeltOffen((v) => !v)}>
            🗺 Welt wechseln · {GRAPH_STILE.find((s) => s.id === stil)?.ico} {GRAPH_STILE.find((s) => s.id === stil)?.label}
          </button>
          {/* 🗂 #242 Welten-Hub: alle Welten kategorisiert mit Vorschau übersichtlich wählen */}
          <button className={`wow-chip${hubOffen ? " active" : ""}`}
            aria-expanded={hubOffen} data-e2e="welten-hub-toggle"
            title="Welten-Hub: alle Welten gruppiert mit Form-Vorschau — übersichtlich auswählen"
            onClick={() => setHubOffen((v) => !v)}>
            🗂 Welten-Hub
          </button>
          {/* 🎲 Zufalls-Welt: überrasch mich mit einer der 25 Welten */}
          <button className="wow-chip" data-e2e="zufalls-welt"
            title="Zufällige Welt (eine der 25)"
            onClick={() => {
              const andere = GRAPH_STILE.filter((s) => s.id !== stil);
              stilWechseln(andere[Math.floor(Math.random() * andere.length)].id);
            }}>🎲 Welt</button>
          {GRAPH_PALETTEN.map((p) => (
            <button key={p.id} className={`wow-chip${palette === p.id ? " active" : ""}`}
              aria-pressed={palette === p.id}
              style={palette === p.id ? { outline: "2px solid var(--wow-accent)" } : undefined}
              onClick={() => paletteWechseln(p.id)}>
              {p.ico} {p.label}
            </button>
          ))}
          {/* 500er #232: Dichte-Regler (Knoten-Kappe) */}
          {([[0.5, "· wenig"], [1, "·· normal"], [2, "··· dicht"]] as const).map(([f, label]) => (
            <button key={f} className={`wow-chip${kappeFaktor === f ? " active" : ""}`}
              aria-pressed={kappeFaktor === f} data-e2e={`kappe-${f}`}
              title="Wie viele Knoten je Bereich gezeigt werden (Performance-Regler)"
              onClick={() => kappeWechseln(f)}>
              {label}
            </button>
          ))}
          <button className={`wow-chip${iconsAn ? " active" : ""}`} aria-pressed={iconsAn}
            data-e2e="icons-toggle"
            title="Kleines Typ-Emoji an jedem Knoten (Notiz, Ziel, Buch, …)"
            onClick={iconsWechseln}>
            🔤 Icons
          </button>
          <button className={`wow-chip${traum ? " active" : ""}`} aria-pressed={traum}
            data-e2e="traum-modus"
            title="Traum-Modus: der Graph driftet langsam und dunkelt sanft ab"
            onClick={traumWechseln}>
            🌙 Traum
          </button>
          {/* 🌊 Bewegungs-Intensität (TEAM SYNAPSE): ruhig ↔ lebendig */}
          {([[0.4, "🍃 ruhig"], [1, "🌊 normal"], [1.8, "⚡ lebendig"]] as const).map(([v, label]) => (
            <button key={v} className={`wow-chip${bewegung === v ? " active" : ""}`}
              aria-pressed={bewegung === v} data-e2e={`bewegung-${v}`}
              title="Bewegungs-Intensität: Drift, Pulse, Rotation und neuronales Feuern"
              onClick={() => bewegungWechseln(v)}>
              {label}
            </button>
          ))}
          {/* 🧊 3D-Aus / Leistungs-Modus für schwache Geräte */}
          <button className={`wow-chip${flach ? " active" : ""}`} aria-pressed={flach}
            data-e2e="flach-modus"
            title="3D aus (Leistungs-Modus für schwache Geräte): flach, ohne teure Effekte"
            onClick={flachWechseln}>
            {flach ? "▭ 3D aus" : "🧊 3D an"}
          </button>
          {/* 🌌 Ultra-3D: dramatischere Perspektive */}
          <button className={`wow-chip${ultra ? " active" : ""}`} aria-pressed={ultra}
            data-e2e="ultra-3d" disabled={flach}
            title="Ultra-3D: stärkere Perspektive mit mehr Tiefen-Sog (bei 3D-aus ohne Wirkung)"
            onClick={ultraWechseln}>
            🌌 Ultra-3D
          </button>
          {/* 🧵 Linien selbst einstellen */}
          <button className={`wow-chip${kantenOffen ? " active" : ""}`} aria-pressed={kantenOffen}
            aria-expanded={kantenOffen} data-e2e="linien-panel"
            title="Linien (Kanten) selbst einstellen: Stärke, Kurve, Fluss, Glow, Strichart"
            onClick={() => setKantenOffen((v) => !v)}>
            🧵 Linien
          </button>
          {/* 🕸 #245 Kantenstärke = Beziehungsstärke (MemoryRank/Backlinks) sichtbar machen */}
          <button className={`wow-chip${kantenGewichtAn ? " active" : ""}`} aria-pressed={kantenGewichtAn}
            data-e2e="kanten-gewicht"
            title="Kantenstärke = Beziehungsstärke: stark vernetzte Verbindungen (MemoryRank bzw. gemeinsame Tags/Backlinks) erscheinen kräftiger, schwache blasser"
            onClick={kantenGewichtWechseln}>
            🕸 Beziehungsstärke
          </button>
          {/* ℹ️ Was ist was — Daten-Typen erklärt */}
          <button className={`wow-chip${wasistwasOffen ? " active" : ""}`} aria-pressed={wasistwasOffen}
            aria-expanded={wasistwasOffen} data-e2e="wasistwas"
            title="Was bedeutet jeder Knoten-Typ — wofür ist er zuständig?"
            onClick={() => setWasistwasOffen((v) => !v)}>
            ℹ️ Was ist was
          </button>
          {/* 🧭 #11 Kürzester Pfad zwischen zwei Notizen */}
          <button className={`wow-chip${pfadOffen ? " active" : ""}`} aria-pressed={pfadOffen}
            aria-expanded={pfadOffen} data-e2e="pfad-panel"
            title="Kürzesten Weg zwischen zwei Knoten finden und hervorheben"
            onClick={() => setPfadOffen((v) => !v)}>
            🧭 Pfad
          </button>
          {/* 🔥 #21 Heatmap: oft geöffnete Notizen glühen */}
          <button className={`wow-chip${heatAn ? " active" : ""}`} aria-pressed={heatAn}
            data-e2e="heatmap-toggle"
            title="Heatmap: oft geöffnete Notizen glühen warm"
            onClick={heatWechseln}>
            🔥 Heatmap
          </button>
          {/* 🧩 #67 Bereich fokussieren: nur einen Space zeigen */}
          <select value={nurBereich} onChange={(e) => setNurBereich(e.target.value)}
            data-e2e="bereich-fokus" aria-label="Nur einen Bereich zeigen"
            title="Nur einen Bereich (Space) zeigen — Cluster isolieren"
            className="wow-chip" style={{ cursor: "pointer" }}>
            <option value="">🧩 Alle Bereiche</option>
            {knoten.filter((k) => k.typ === "hub").map((h) => (
              <option key={h.id} value={h.id}>🧩 nur {h.titel}</option>
            ))}
          </select>
        </div>

        {/* 🧭 Kürzester-Pfad-Regler: zwei Titel → BFS → goldener Weg im Graph */}
        {pfadOffen && (
          <div className="wow-card" data-e2e="pfad-regler" style={{ marginTop: 10, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <input value={pfadVon} onChange={(e) => setPfadVon(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") findePfad(); }}
                placeholder="Von … (Titel)" aria-label="Pfad von" data-e2e="pfad-von"
                style={{ flex: "1 1 160px", minWidth: 120, padding: "6px 11px", borderRadius: 999, fontSize: 12, border: "1px solid rgba(148,163,184,0.35)", background: "rgba(8,12,24,0.6)", color: "#e6eaf5", outline: "none" }} />
              <span aria-hidden="true" style={{ color: "var(--wow-muted)" }}>→</span>
              <input value={pfadBis} onChange={(e) => setPfadBis(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") findePfad(); }}
                placeholder="… nach (Titel)" aria-label="Pfad nach" data-e2e="pfad-bis"
                style={{ flex: "1 1 160px", minWidth: 120, padding: "6px 11px", borderRadius: 999, fontSize: 12, border: "1px solid rgba(148,163,184,0.35)", background: "rgba(8,12,24,0.6)", color: "#e6eaf5", outline: "none" }} />
              <button className="wow-chip" onClick={findePfad} data-e2e="pfad-finden">🧭 Weg finden</button>
              {pfadInfo && "titel" in pfadInfo && (
                <button className="wow-chip" onClick={pfadLoeschen} data-e2e="pfad-loeschen" aria-label="Pfad löschen" title="Pfad-Hervorhebung entfernen">✕</button>
              )}
            </div>
            {pfadInfo && (
              "fehler" in pfadInfo
                ? <div style={{ fontSize: 12, color: "#fbbf24" }} data-e2e="pfad-ergebnis">{pfadInfo.fehler}</div>
                : <div style={{ fontSize: 12.5, color: "var(--wow-muted)", lineHeight: 1.5 }} data-e2e="pfad-ergebnis">
                    <b style={{ color: "#fbbf24" }}>{pfadInfo.laenge} Schritt{pfadInfo.laenge === 1 ? "" : "e"}:</b>{" "}
                    {pfadInfo.titel.join("  →  ")}
                  </div>
            )}
          </div>
        )}

        {/* 🧵 Linien-Regler (TEAM SYNAPSE): der Nutzer stellt die Kanten selbst ein */}
        {kantenOffen && (
          <div className="wow-card" data-e2e="linien-regler" style={{ marginTop: 10, padding: "12px 14px", display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
            <label style={{ fontSize: 12 }}>
              Linienstärke · {kantenStil.staerke.toFixed(1)}×
              <input type="range" min={0.4} max={3} step={0.1} value={kantenStil.staerke}
                aria-label="Linienstärke" onChange={(e) => setzeKante("staerke", Number(e.target.value))}
                style={{ width: "100%", accentColor: "#a78bfa" }} />
            </label>
            <label style={{ fontSize: 12 }}>
              Kurve · {kantenStil.kurve === 0 ? "gerade" : `${kantenStil.kurve.toFixed(1)}×`}
              <input type="range" min={0} max={2.5} step={0.1} value={kantenStil.kurve}
                aria-label="Kurvenstärke" onChange={(e) => setzeKante("kurve", Number(e.target.value))}
                style={{ width: "100%", accentColor: "#a78bfa" }} />
            </label>
            <label style={{ fontSize: 12 }}>
              Glow · {kantenStil.glow === 0 ? "aus" : kantenStil.glow}
              <input type="range" min={0} max={20} step={1} value={kantenStil.glow}
                aria-label="Kanten-Glow" onChange={(e) => setzeKante("glow", Number(e.target.value))}
                style={{ width: "100%", accentColor: "#a78bfa" }} />
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ fontSize: 12, color: "var(--wow-muted)" }}>Strichart</span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {([["solid", "─ Linie"], ["dash", "╌ Gestrichelt"], ["dot", "· Punkte"], ["beam", "▬ Strahl"]] as const).map(([id, label]) => (
                  <button key={id} className={`wow-chip${kantenStil.strich === id ? " active" : ""}`}
                    aria-pressed={kantenStil.strich === id} data-e2e={`strich-${id}`}
                    onClick={() => setzeKante("strich", id)}>{label}</button>
                ))}
              </div>
              <button className={`wow-chip${kantenStil.fluss ? " active" : ""}`} aria-pressed={kantenStil.fluss}
                data-e2e="fluss-toggle" style={{ alignSelf: "flex-start" }}
                title="Fließende Licht-Partikel entlang der Kanten"
                onClick={() => setzeKante("fluss", !kantenStil.fluss)}>
                {kantenStil.fluss ? "✨ Fluss an" : "✨ Fluss aus"}
              </button>
              <button className="wow-chip" data-e2e="linien-reset" style={{ alignSelf: "flex-start" }}
                title="Linien auf Standard zurücksetzen"
                onClick={() => {
                  setKantenStil(KANTEN_STD);
                  try { localStorage.setItem("redOs.graphKanten", JSON.stringify(KANTEN_STD)); } catch { /* Session-only */ }
                }}>↺ Standard</button>
            </div>
          </div>
        )}

        {/* ℹ️ Was ist was: jeder Daten-Typ erklärt (was macht er, wofür zuständig) */}
        {wasistwasOffen && (
          <div className="wow-card" data-e2e="wasistwas-panel" style={{ marginTop: 10, padding: "12px 14px", display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
            {typenImGraph.map((t) => (
              <div key={t} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 5, background: UNI_FARBEN[t], marginTop: 4, flexShrink: 0 }} />
                <div>
                  <strong style={{ fontSize: 12.5, color: UNI_FARBEN[t] }}>{UNI_TYP_LABEL[t] ?? t}</strong>
                  <div style={{ fontSize: 11.5, color: "var(--wow-muted)", lineHeight: 1.45 }}>{UNI_TYP_BESCHREIBUNG[t]}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {weltOffen && (
          <div style={{
            marginTop: 10, display: "grid", gap: 10,
            gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
          }}>
            {GRAPH_STILE.map((s) => (
              <button key={s.id} className="wow-card"
                aria-pressed={stil === s.id}
                style={{
                  textAlign: "left", cursor: "pointer", padding: "10px 12px",
                  outline: stil === s.id ? "2px solid var(--wow-accent)" : "none",
                }}
                onClick={() => stilWechseln(s.id)}>
                <strong>{s.ico} {s.label}</strong>
                <div style={{ fontSize: 11.5, color: "var(--wow-muted)", marginTop: 3 }}>{s.desc}</div>
              </button>
            ))}
            <button className="wow-card"
              style={{ textAlign: "left", cursor: "pointer", padding: "10px 12px" }}
              onClick={() => onNavigate("gargantua")}>
              <strong>🕳 Black Hole (Kino)</strong>
              <div style={{ fontSize: 11.5, color: "var(--wow-muted)", marginTop: 3 }}>
                Eigener Bereich: Gargantua — deine Daten kreisen um den Ereignishorizont.
              </div>
            </button>
          </div>
        )}
        {/* 🗂 #242 Welten-Hub-Karte: kategorisierte Gesamtsicht mit Vorschau (additiv zum Schnell-Wechsler) */}
        {hubOffen && <WeltenHub current={stil} onWaehle={(s) => stilWechseln(s)} />}
      </div>

      {/* Filter-Chips = Farb-Legende (500er #226: per 🏷 ein-/ausblendbar) */}
      {legendeAn && <div className="atlas-layerbar" style={{ marginTop: 12, justifyContent: "center", flexWrap: "wrap" }}>
        {typenImGraph.map((t) => (
          <button key={t} className={`wow-chip${aus.has(t) ? "" : " active"}`}
            style={{ borderColor: UNI_FARBEN[t] }}
            onClick={() => setAus((s) => {
              const n = new Set(s);
              if (n.has(t)) n.delete(t); else n.add(t);
              return n;
            })}>
            <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 4, background: UNI_FARBEN[t], marginRight: 6 }} />
            {UNI_TYP_LABEL[t] ?? "Geplant"}
          </button>
        ))}
      </div>}
    </div>
  );
}
