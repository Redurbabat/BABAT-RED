import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueUniversum, GRAPH_PALETTEN, GRAPH_STILE, UNI_FARBEN, UNI_TYP_BESCHREIBUNG, UNI_TYP_LABEL } from "./UniversumGraph";
import type { GraphPalette, GraphStil, UniKante, UniKnoten, UniTyp } from "./UniversumGraph";
import { starteGraphEngine, type KantenStil } from "./graphEngine";
import { berechneGraphPositionen } from "./graphPositionen";
import { GraphTraumSchalter } from "./GraphTraumSchalter";
import { leseGraphTraum } from "./graphTraum";
import { GraphKnotenIcons } from "./GraphKnotenIcons";
import { leseGraphIcons } from "./graphIcons";
import type { TabId } from "../../../app/redOsSpaces";
import { ladeBlobHerunter, ladeCsvHerunter } from "../../../utils/portabel";
import { CountUp } from "../../../components/CountUp";
import { leseBesuche, maxBesuch, lesePaare, paarSchluessel, type Besuche } from "../wissen/services/NotizBesuche";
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


/* 🧵 Einstellbare Linien (TEAM SYNAPSE 3D-Ausbau): der Nutzer regelt Stärke,
 * Kurvenform, Fluss-Partikel, Glow und Strichart selbst — live über einen Ref. */
const KANTEN_STD: KantenStil = { staerke: 1, kurve: 1, fluss: true, glow: 0, strich: "solid" };

export { LEXISGRAPH_FOKUS_KEY } from "./graphHandoff";

export function RedWissensGraph({ showToast, onNavigate }: {
  showToast: (m: string) => void; onNavigate: (t: TabId) => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const traumRef = useRef(leseGraphTraum());
  const iconsRef = useRef(leseGraphIcons());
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
    const paare = lesePaare();
    const rangScore = new Map<string, number>();
    try {
      for (const e of berechneMemoryRank(db).eintraege) rangScore.set(e.notiz.id, e.score / 100);
    } catch { /* MemoryRank optional → Fallback Knotengrad */ }
    const gradMax = Math.max(1, ...knoten.map((k) => k.grad));
    const gradVon = new Map(knoten.map((k) => [k.id, k.grad / gradMax] as const));
    const wert = (id: string) => rangScore.get(id) ?? gradVon.get(id) ?? 0;
    return kanten.map((e) => Math.max(0, Math.min(1, Math.max(wert(e.von), wert(e.zu),
      Math.log2(1 + (paare[paarSchluessel(e.von, e.zu)] ?? 0)) / 5))));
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
  const positionen = useMemo(() => berechneGraphPositionen(knoten, kanten, stil), [knoten, kanten, stil]);


  /* ---------- Canvas-Renderer mit Interaktion ---------- */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<UniKnoten | null>(null);
  const ausRef = useRef(aus);
  ausRef.current = aus;

  useEffect(() => starteGraphEngine({
    canvasRef,
    wrapRef,
    setGedrosselt,
    vollbildRef,
    stil,
    kameraRef,
    knoten,
    kanten,
    paletteRef,
    ausRef,
    nurBereichRef,
    zeitRef,
    ultraRef,
    reduce,
    flachRef,
    bewegungRef,
    traumRef,
    iconsRef,
    positionen,
    fokusTiefeRef,
    relationAusRef,
    kantenRef,
    heatRef,
    besucheRef,
    kantenGewichtRef,
    gewichtRef,
    hoverRef,
    sucheRef,
    favRef,
    pfadAktivRef,
    pfadKantenRef,
    pauseRef,
    pfadIdsRef,
    markierRef,
    minimapRef,
    zurueckFlugRef,
    historieRef,
    setHistLen,
    setFokusInfo,
    steuerRef,
    setHoverInfo,
    showToast,
    onNavigate,
  }), [knoten, kanten, positionen, stil, reduce, onNavigate, showToast]);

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
      <AuroraBackground accent="#e0404d" />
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
            background: "rgba(9,11,14,0.85)", color: "#e0404d", border: "1px solid rgba(224,64,77,0.5)",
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
              style={tourAktiv ? { borderColor: "#e0404d", color: "var(--red-ink-marke)" } : undefined}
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
            <div style={{ marginTop: 5, color: stats.verwaist ? "var(--red-ink-warn)" : "var(--wow-muted)" }}>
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
          {/* 🌊 Bewegungs-Intensität (TEAM SYNAPSE): ruhig ↔ lebendig */}
          <GraphTraumSchalter wertRef={traumRef} />
          <GraphKnotenIcons wertRef={iconsRef} />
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
                ? <div style={{ fontSize: 12, color: "var(--red-ink-warn)" }} data-e2e="pfad-ergebnis">{pfadInfo.fehler}</div>
                : <div style={{ fontSize: 12.5, color: "var(--wow-muted)", lineHeight: 1.5 }} data-e2e="pfad-ergebnis">
                    <b style={{ color: "var(--red-ink-warn)" }}>{pfadInfo.laenge} Schritt{pfadInfo.laenge === 1 ? "" : "e"}:</b>{" "}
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
