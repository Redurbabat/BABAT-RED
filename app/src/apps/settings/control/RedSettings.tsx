import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Toggle } from "../../../components/wow/WowBits";
import { RED_VERSION } from "../../../app/version";
import type { TabId } from "../../../app/redOsSpaces";
import type { DB, Theme } from "../../../database/schema";
import {
  useRedLook, setLook, DEFAULT_LOOK,
  ANIM_LEVELS, THREE_LEVELS, ECKEN_STILE, NAV_STILE, EFFEKT_META, DESIGN_MODES,
  type AnimLevel, type ThreeLevel, type EckenStil, type NavStil, type DesignMode,
} from "../../../settings/redLook";
import { RED_PRESETS, presetAktiv } from "../../../settings/redPresets";
import {
  LANGS, THEMES, THEME_LABELS, applyFontSize, setFontSize, setLang,
  applyPresetTheme, resetTheme, saveSettings,
} from "../einstellungen/services/EinstellungenService";
import { FREIGABEN, hatFreigabe, setzeFreigabe } from "../../../core/kernel";
import { DatenpaketExport } from "../einstellungen/components/DatenpaketExport";
import { ladeJsonHerunter, liesDateiAlsText } from "../../../utils/portabel";
import { toastPosition, setzeToastPosition } from "../../../settings/toastPosition";
import {
  alleProfile, speichereAktuelles, loescheProfil, wendeProfilAn, profilAktiv,
  baueBundle, importiereBundle, parseBundle, type SettingsBundle,
} from "./services/SettingsProfilService";
import { protokolliere, leseSettingsLog, leereSettingsLog } from "./services/SettingsLogService";
import { empfehlung } from "./services/GeraetEmpfehlung";
import { leseFavs, toggleFav, leseKatOrder, setzeKatOrder, resetKatOrder, ordne } from "./services/SettingsPrefsService";

/* ============================================================
 * ⚙️ RED Settings (Team Control — Seite A) — professionelles,
 * kategorisiertes Einstellungs-System auf macOS/iOS-Niveau:
 * Live-Suche über ALLE Einstellungen, Kategorien mit Icons,
 * Schnell-Umschalter-Kacheln, 1-Tap-Profile, Export/Import.
 * Alles wirkt SOFORT & lokal — kein Speichern-Knopf. Nutzt die
 * bestehenden Services (EinstellungenService/redLook) — keine
 * Logik gedoppelt, additiv zur klassischen Ansicht (`einstellungen`).
 * ============================================================ */

interface CtxProps { showToast: (msg: string) => void; navigate?: (t: TabId) => void }

/** Eine durchsuchbare Einstellungs-Zeile. */
interface SRow { label: string; sub?: string; ico: string; kw: string; node: ReactNode }
interface SSektion { titel: string; rows: SRow[] }
interface SKat { id: string; label: string; ico: string; sektionen: SSektion[]; reset?: () => void }

const norm = (s: string) => s.toLowerCase();

export function RedSettings({ showToast, navigate }: CtxProps) {
  const [db, update] = useDB();
  const look = useRedLook();
  const t = db.theme;
  const s = db.settings;

  const [q, setQ] = useState("");
  // #16 Deeplink: RED System (o. a.) kann per Sprungmarke direkt eine Kategorie öffnen.
  const [aktivKat, setAktivKat] = useState(() => {
    const gueltig = ["darstellung", "bewegung", "barriere", "navigation", "sprache", "ai", "arbeit", "sicherheit", "daten", "benachrichtigungen", "ueber"];
    try {
      const j = sessionStorage.getItem("redSettings.jumpKat");
      if (j) { sessionStorage.removeItem("redSettings.jumpKat"); if (gueltig.includes(j)) return j; }
    } catch { /* egal */ }
    return "darstellung";
  });
  const [profilName, setProfilName] = useState("");
  const [profilOffen, setProfilOffen] = useState(false);
  const [, setTick] = useState(0); // erzwingt Re-Render nach Profil-CRUD (localStorage)
  const refresh = () => setTick((n) => n + 1);
  const log = (text: string) => { protokolliere(text); refresh(); };
  const [logOffen, setLogOffen] = useState(false);
  const [empfOffen, setEmpfOffen] = useState(true);
  const [importVorschau, setImportVorschau] = useState<{ text: string; bundle: SettingsBundle } | null>(null); // #27
  const [favs, setFavs] = useState<string[]>(() => leseFavs());   // #10
  const [katOrder, setKatOrder] = useState<string[] | null>(() => leseKatOrder()); // #28
  const [anordnen, setAnordnen] = useState(false);
  const [devTaps, setDevTaps] = useState(0);                       // #20
  const [devAn, setDevAn] = useState(false);
  const favSet = new Set(favs);
  const kippeFav = (key: string) => setFavs(toggleFav(key));

  // #17: Geräte-Signale (Akku async, reduced-motion) für die Empfehlung.
  const [akkuNiedrig, setAkkuNiedrig] = useState(false);
  const reduziert = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    let aktiv = true;
    const gb = (navigator as unknown as { getBattery?: () => Promise<{ level: number; charging: boolean }> }).getBattery;
    gb?.call(navigator).then((b) => { if (aktiv) setAkkuNiedrig(b.level < 0.2 && !b.charging); }).catch(() => {});
    return () => { aktiv = false; };
  }, []);
  const empf = empfehlung({
    ram: (navigator as unknown as { deviceMemory?: number }).deviceMemory,
    kerne: navigator.hardwareConcurrency,
    akkuNiedrig, reduziert,
  });
  const empfAktiv = empf.look.mode === look.mode && empf.look.anim === look.anim && empf.look.three === look.three;

  const fontSize = s.fontSize || "mittel";

  /* ---- Wiederverwendbare Steuer-Bausteine ---- */
  const chip = (aktiv: boolean, label: string, on: () => void, key?: string, extra?: React.CSSProperties) => (
    <button key={key ?? label} className={`wow-chip${aktiv ? " active" : ""}`} style={extra} onClick={on}>{label}</button>
  );

  /* ============ Katalog (Kategorien → Sektionen → Zeilen) ============ */
  const kats: SKat[] = useMemo(() => {
    const setMode = (m: string) => update((d) => { d.theme.mode = m; });
    return [
      /* ---------- Darstellung ---------- */
      {
        id: "darstellung", label: "Darstellung", ico: "🎨",
        reset: () => { update(resetTheme()); log("Darstellung auf Standard zurückgesetzt"); showToast("Theme zurückgesetzt"); },
        sektionen: [
          { titel: "Grundlook", rows: [
            { ico: "🌙", label: "Erscheinungsbild", sub: `Aktuell: ${t.mode}`, kw: "dark light hell dunkel auto darkmode theme modus",
              node: <span className="wow-row-right">
                {(["hell", "dunkel", "auto"] as const).map((m) => chip(t.mode === m, m === "hell" ? "☀️ Hell" : m === "dunkel" ? "🌙 Dunkel" : "🌗 Auto", () => setMode(m), m))}
              </span> },
            { ico: "🔤", label: "Schriftgröße", sub: "Größe der Texte", kw: "schrift font size größe lesbarkeit",
              node: <span className="wow-row-right">
                {(["klein", "mittel", "gross"] as const).map((k, i) => chip(fontSize === k, "A", () => { update(setFontSize(k)); applyFontSize(k); }, k, { fontSize: 12 + i * 3 }))}
              </span> },
            { ico: "🔠", label: "Global-Zoom", sub: "Alles etwas größer/kleiner", kw: "zoom skalierung größe prozent",
              node: <span className="wow-row-right">
                {([90, 100, 110] as const).map((z) => chip((look.schrift ?? 100) === z, z + "%", () => setLook({ schrift: z === 100 ? undefined : z }), String(z)))}
              </span> },
          ] },
          { titel: "Farben & Kanten", rows: [
            { ico: "🎭", label: "Farb-Theme", sub: "Antippen = Vorschau, dann übernehmen oder zurück", kw: "farbe theme akzent gradient palette ozean natur nacht vorschau",
              node: <ThemeVorschau db={db} update={update} log={log} /> },
            { ico: "🟦", label: "Ecken-Stil", sub: "Rundung von Karten & Chips", kw: "ecken rund eckig modern radius kanten",
              node: <span className="wow-row-right">
                {ECKEN_STILE.map((e) => chip(look.ecken === e.id, e.label, () => setLook({ ecken: e.id as EckenStil }), e.id))}
              </span> },
            { ico: "🧊", label: "Glas reduzieren", sub: "Weniger Weichzeichnen — schärfer & schneller", kw: "glas blur backdrop performance schärfe",
              node: <Toggle on={!!look.glasReduziert} label="Glas reduzieren" onChange={(v) => setLook({ glasReduziert: v })} /> },
          ] },
        ],
      },
      /* ---------- Bewegung & 3D ---------- */
      {
        id: "bewegung", label: "Bewegung & 3D", ico: "🌀",
        reset: () => { setLook({ ...DEFAULT_LOOK }); log("Bewegung & 3D auf Standard zurückgesetzt"); showToast("Bewegung & 3D zurückgesetzt"); },
        sektionen: [
          { titel: "Presets (1 Tap)", rows: [
            { ico: "🎛", label: "Design-Preset", sub: "Kompletter Look auf einen Schlag", kw: "preset bundle interstellar apple tesla cinematic performance",
              node: <span className="wow-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end", gap: 6 }}>
                {RED_PRESETS.map((p) => chip(presetAktiv(look, p), `${p.ico} ${p.label}`, () => { setLook(p.look); if (p.theme) update(applyPresetTheme(p.theme)); log(`Preset „${p.label}" gewählt`); showToast(`${p.ico} ${p.label} aktiv`); }, p.id))}
              </span> },
          ] },
          { titel: "Regler", rows: [
            { ico: "🎨", label: "Design-Modus", sub: DESIGN_MODES.find((m) => m.id === look.mode)?.desc ?? "", kw: "modus premium minimal glass oled nolan cyber scientific",
              node: <span className="wow-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end", gap: 6 }}>
                {DESIGN_MODES.map((m) => chip(look.mode === m.id, m.label, () => setLook({ mode: m.id as DesignMode }), m.id))}
              </span> },
            { ico: "✨", label: "Animations-Level", sub: "Wie viel Bewegung", kw: "animation bewegung motion level tempo",
              node: <span className="wow-row-right">
                {ANIM_LEVELS.map((a) => chip(look.anim === a.id, a.label, () => setLook({ anim: a.id as AnimLevel }), a.id))}
              </span> },
            { ico: "🧊", label: "3D-Level", sub: "Tiefe, Parallax, Gargantua", kw: "3d three tiefe parallax räumlich",
              node: <span className="wow-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
                {THREE_LEVELS.map((l) => chip(look.three === l.id, l.label, () => setLook({ three: l.id as ThreeLevel }), l.id))}
              </span> },
          ] },
          { titel: "Einzelne Effekte", rows: [
            // #12 Konflikt-/Abhängigkeits-Hinweise: sagen, warum ein Effekt evtl. nichts tut.
            ...(look.anim === "off" ? [{ ico: "ℹ️", label: "Animationen sind aus", sub: "Die Effekt-Schalter unten wirken erst wieder ab Animations-Level Wenig.", kw: "hinweis konflikt animation aus", node: <span /> }] : []),
            ...(look.three === "off" ? [{ ico: "ℹ️", label: "3D ist aus", sub: "Parallax-Tiefe & Space-Signaturen bleiben inaktiv, bis 3D wieder an ist.", kw: "hinweis konflikt 3d aus parallax", node: <span /> }] : []),
            ...EFFEKT_META.map((fx) => {
              const abhaengig = (fx.id === "parallax" || fx.id === "partikel") && look.three === "off";
              const gedimmt = look.anim === "off" || abhaengig;
              return {
                ico: fx.ico, label: fx.label, sub: gedimmt ? "derzeit inaktiv" : "Effekt an/aus", kw: `effekt ${fx.label} ${fx.id} hover glow parallax partikel übergang`,
                node: <span style={{ opacity: gedimmt ? 0.5 : 1 }}><Toggle on={look.effekte[fx.id]} label={fx.label}
                  onChange={(v) => setLook({ effekte: { ...look.effekte, [fx.id]: v } })} /></span>,
              };
            }),
          ] },
        ],
      },
      /* ---------- Barrierefreiheit ---------- */
      {
        id: "barriere", label: "Barrierefreiheit", ico: "♿",
        sektionen: [
          { titel: "Wahrnehmung", rows: [
            { ico: "🎬", label: "Bewegung reduzieren", sub: reduziert ? "Dein System verlangt bereits weniger Bewegung — RED folgt dem." : "Weniger Animation, ruhigeres Bild", kw: "barrierefreiheit bewegung reduzieren motion ruhig animation",
              node: <Toggle on={look.anim === "off" || look.anim === "low"} label="Bewegung reduzieren"
                onChange={(v) => setLook(v ? { anim: "off", effekte: { hover: false, glow: false, parallax: false, partikel: false, uebergang: false } } : { anim: "medium", effekte: { hover: true, glow: true, parallax: true, partikel: true, uebergang: true } })} /> },
            { ico: "🔤", label: "Große Schrift", sub: "Bessere Lesbarkeit", kw: "barrierefreiheit große schrift lesbarkeit font sehschwäche",
              node: <Toggle on={fontSize === "gross"} label="Große Schrift"
                onChange={(v) => { const g = v ? "gross" : "mittel"; update(setFontSize(g)); applyFontSize(g); }} /> },
            { ico: "🧊", label: "Glas reduzieren", sub: "Schärfere Kanten, weniger Blur — oft besser lesbar", kw: "barrierefreiheit glas blur kontrast schärfe lesbar",
              node: <Toggle on={!!look.glasReduziert} label="Glas reduzieren" onChange={(v) => setLook({ glasReduziert: v })} /> },
          ] },
          { titel: "Status", rows: [
            { ico: reduziert ? "🟢" : "⚪", label: "System: Bewegung reduzieren", sub: reduziert ? "aktiv — RED hält sich zurück" : "nicht aktiv (Betriebssystem-Einstellung)", kw: "reduced motion system status barrierefreiheit",
              node: <span className="wow-row-right" style={{ opacity: 0.7, fontSize: 12.5 }}>{reduziert ? "aktiv" : "aus"}</span> },
          ] },
        ],
      },
      /* ---------- Navigation ---------- */
      {
        id: "navigation", label: "Navigation", ico: "🧭",
        sektionen: [
          { titel: "Bedienung", rows: [
            { ico: "🗂", label: "Navigations-Stil", sub: "Sidebar, Dock oder App-Grid", kw: "navigation sidebar dock grid menü leiste",
              node: <span className="wow-row-right">
                {NAV_STILE.map((n) => chip(look.nav === n.id, n.label, () => setLook({ nav: n.id as NavStil }), n.id))}
              </span> },
            { ico: "🚀", label: "Start im Universum", sub: "App öffnet im Wissens-Graph", kw: "start welt universum graph boot startseite",
              node: <Toggle on={!!look.startInWelt} label="Start im Universum" onChange={(v) => setLook({ startInWelt: v })} /> },
          ] },
          { titel: "Ordnung", rows: [
            { ico: "🎚", label: "Module ein-/ausblenden", sub: "Welche Bereiche in der Nav erscheinen", kw: "module ausblenden reihenfolge nav sichtbar",
              node: <button className="wow-chip" onClick={() => navigate?.("module")}>Öffnen →</button> },
            { ico: "⭐", label: "Favoriten & Schnellzugriff", sub: "Häufige Bereiche anheften", kw: "favoriten schnellzugriff anheften",
              node: <button className="wow-chip" onClick={() => navigate?.("module")}>Verwalten →</button> },
          ] },
        ],
      },
      /* ---------- Sprache & Region ---------- */
      {
        id: "sprache", label: "Sprache & Region", ico: "🌍",
        sektionen: [
          { titel: "Sprache", rows: [
            { ico: "💬", label: "App-Sprache", sub: "Menüs & Beschriftungen", kw: "sprache language deutsch english kurdî region",
              node: <span className="wow-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
                {Object.entries(LANGS).map(([code, label]) => chip((s.lang || "de") === code, label, () => update(setLang(code)), code))}
              </span> },
          ] },
          { titel: "Kalender", rows: [
            { ico: "🇩🇪", label: "Deutsche Feiertage", sub: "Automatisch im Kalender", kw: "feiertage kalender deutschland region",
              node: <Toggle on={!!s.feiertage} label="Feiertage" onChange={(v) => update(saveSettings({ feiertage: v }))} /> },
            { ico: "🇨🇭", label: "Basel-Stadt Schulferien", sub: "Im Kalender einblenden", kw: "basel schulferien kalender schweiz region",
              node: <Toggle on={!!s.baselFerien} label="Basel-Ferien" onChange={(v) => update(saveSettings({ baselFerien: v }))} /> },
          ] },
        ],
      },
      /* ---------- AI & Agenten ---------- */
      {
        id: "ai", label: "AI & Agenten", ico: "🤖",
        sektionen: [
          { titel: "Anbieter & Persönlichkeit", rows: [
            { ico: "🧠", label: "KI-Anbieter", sub: `Aktuell: ${db.redOs?.kiProvider ?? "ollama"} — Cloud/Lokal, Modell, Schlüssel`, kw: "ki ai provider anbieter ollama openai anthropic modell cloud lokal",
              node: <button className="wow-chip" onClick={() => navigate?.("aichat")}>Öffnen →</button> },
            { ico: "🔮", label: "KI-Persönlichkeit", sub: "Charakter & Stil der Agenten", kw: "persönlichkeit charakter stil agent persona",
              node: <button className="wow-chip" onClick={() => navigate?.("einstellungen")}>Bearbeiten →</button> },
          ] },
          { titel: "Freigaben — was KI & Automation dürfen", rows: FREIGABEN.map((f) => ({
            ico: "🔐", label: f.label, sub: f.hinweis, kw: `freigabe erlaubnis ki automation ${f.label} ${f.id}`,
            node: <Toggle on={hatFreigabe(db, f.id)} label={f.label} onChange={(v) => update(setzeFreigabe(f.id, v))} />,
          })) },
          { titel: "Kosten & Budget", rows: [
            { ico: "⚙️", label: "RED Ops — Kosten & Aufrufe", sub: "LLM-Trace & Budget-Tiers", kw: "kosten budget ops llm token aufrufe geld",
              node: <button className="wow-chip" onClick={() => navigate?.("ops")}>Öffnen →</button> },
          ] },
        ],
      },
      /* ---------- Arbeit & Zeit ---------- */
      {
        id: "arbeit", label: "Arbeit & Zeit", ico: "🏗",
        sektionen: [
          { titel: "Elektriker / Baustelle", rows: [
            { ico: "💶", label: "Stundenlohn (CHF)", sub: "Für Lohn-/Arbeitszeit-Rechnung", kw: "lohn stundenlohn geld chf arbeit gehalt",
              node: <NumFeld def={s.lohn} step={0.5} onCommit={(v) => update(saveSettings({ lohn: v }))} /> },
            { ico: "⏱️", label: "Soll pro Tag (h)", sub: "Tägliche Sollstunden", kw: "soll stunden tag arbeitszeit",
              node: <NumFeld def={s.sollProTag} step={0.5} onCommit={(v) => update(saveSettings({ sollProTag: v }))} /> },
            { ico: "📆", label: "Soll pro Woche (h)", sub: "Wöchentliche Sollstunden", kw: "soll stunden woche arbeitszeit",
              node: <NumFeld def={s.sollProWoche} step={0.5} onCommit={(v) => update(saveSettings({ sollProWoche: v }))} /> },
            { ico: "🚗", label: "Kilometergeld (CHF/km)", sub: "Fahrtkosten-Satz", kw: "kilometergeld fahrt auto spesen km",
              node: <NumFeld def={s.kmRate} step={0.01} onCommit={(v) => update(saveSettings({ kmRate: v }))} /> },
          ] },
        ],
      },
      /* ---------- Sicherheit ---------- */
      {
        id: "sicherheit", label: "Sicherheit", ico: "🔒",
        sektionen: [
          { titel: "Sperre", rows: [
            { ico: "⏳", label: "Auto-Sperre (Minuten)", sub: "0 = aus", kw: "sperre auto lock timeout sicherheit minuten",
              node: <NumFeld def={s.autoLockMin} step={1} onCommit={(v) => update(saveSettings({ autoLockMin: Math.round(v) }))} /> },
            { ico: "🔐", label: "Passwort-Tresor", sub: "E2E-verschlüsselte Geheimnisse", kw: "tresor passwort vault verschlüsselung sicherheit",
              node: <button className="wow-chip" onClick={() => navigate?.("passwort")}>Öffnen →</button> },
          ] },
          { titel: "Datenschutz", rows: [
            { ico: "🛡", label: "Datenschutz-Center", sub: "Was extern gehen darf (Consent)", kw: "datenschutz consent privatsphäre extern",
              node: <button className="wow-chip" onClick={() => navigate?.("datenschutz")}>Öffnen →</button> },
          ] },
        ],
      },
      /* ---------- Daten ---------- */
      {
        id: "daten", label: "Daten", ico: "💾",
        sektionen: [
          { titel: "Sicherung & Übertragung", rows: [
            { ico: "📦", label: "Einstellungen exportieren", sub: "Setup als JSON aufs 2. Gerät", kw: "export einstellungen json backup übertragen gerät",
              node: <button className="wow-chip" onClick={exportSettings}>⬇ Export</button> },
            { ico: "📥", label: "Einstellungen importieren", sub: "Setup aus JSON übernehmen", kw: "import einstellungen json wiederherstellen",
              node: <button className="wow-chip" onClick={importSettings}>⬆ Import</button> },
            { ico: "🩺", label: "Speicher-Nutzung", sub: "Wo dein Platz hingeht", kw: "speicher leistung storage quota belegung",
              node: <button className="wow-chip" onClick={() => navigate?.("leistung")}>Öffnen →</button> },
            { ico: "🗑", label: "Papierkorb", sub: "Gelöschtes wiederherstellen", kw: "papierkorb löschen wiederherstellen trash",
              node: <button className="wow-chip" onClick={() => navigate?.("papierkorb")}>Öffnen →</button> },
          ] },
          { titel: "RED-Datenpaket (für KI/Backup)", rows: [
            { ico: "🧠", label: "Datenpaket & Voll-Backup", sub: "Tresor/Tagebuch bleiben privat", kw: "datenpaket backup export ki json daten",
              node: <div style={{ width: "100%" }}><DatenpaketExport showToast={showToast} /></div> },
          ] },
          { titel: "Zurücksetzen", rows: [
            { ico: "♻️", label: "Alle Design-Einstellungen zurücksetzen", sub: "Theme, Look & Schrift auf Standard — deine Daten bleiben unberührt", kw: "reset zurücksetzen standard alle design theme werkseinstellung",
              node: <ResetAllesBtn onReset={() => {
                update(resetTheme()); setLook({ ...DEFAULT_LOOK }); update(setFontSize("mittel")); applyFontSize("mittel");
                log("Alle Design-Einstellungen zurückgesetzt"); showToast("♻️ Design auf Standard zurückgesetzt");
              }} /> },
          ] },
        ],
      },
      /* ---------- Benachrichtigungen ---------- */
      {
        id: "benachrichtigungen", label: "Benachrichtigungen", ico: "🔔",
        sektionen: [
          { titel: "Hinweise", rows: [
            { ico: "💬", label: "Hinweis-Position", sub: "Wo Bestätigungen erscheinen", kw: "hinweis toast position oben unten benachrichtigung",
              node: <ToastPosWahl showToast={showToast} /> },
            { ico: "⏰", label: "Erinnerungen", sub: "Pings & Fälligkeiten", kw: "erinnerung ping fällig benachrichtigung wecker",
              node: <button className="wow-chip" onClick={() => navigate?.("erinnerungen")}>Öffnen →</button> },
          ] },
        ],
      },
      /* ---------- Über ---------- */
      {
        id: "ueber", label: "Über", ico: "ℹ️",
        sektionen: [
          { titel: "App", rows: [
            { ico: "🔴", label: "Version", sub: `${RED_VERSION} · Daten-Schema v4`, kw: "version über changelog release",
              node: <span className="wow-row-right" style={{ opacity: 0.7, fontSize: 12.5 }}>{RED_VERSION}</span> },
            { ico: "🧰", label: "System-Diagnose", sub: "FPS, Modul-Ampel, Fehler-Log", kw: "system diagnose fps speicher fehler ampel monitor",
              node: <button className="wow-chip" onClick={() => navigate?.("diagnose")}>Öffnen →</button> },
            { ico: "🛠", label: "Klassische Einstellungen", sub: "Die alte, ausführliche Ansicht", kw: "klassisch alt einstellungen developer erweitert",
              node: <button className="wow-chip" onClick={() => navigate?.("einstellungen")}>Öffnen →</button> },
          ] },
        ],
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, look, t.mode, fontSize, s]);

  /* ---- Export/Import Handler ---- */
  function exportSettings() {
    ladeJsonHerunter("red-einstellungen.json", baueBundle(db));
    showToast("📦 Einstellungen exportiert");
  }
  function importSettings() {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json,application/json";
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      try {
        const text = await liesDateiAlsText(f);
        setImportVorschau({ text, bundle: parseBundle(text) }); // #27: erst Vorschau, dann übernehmen
      } catch (e) {
        showToast("⚠️ " + (e instanceof Error ? e.message : "Import fehlgeschlagen"));
      }
    };
    inp.click();
  }

  /* ---- Reihenfolge (#28) ---- */
  const geordnet = ordne(kats, katOrder);
  function verschiebeKat(id: string, richtung: -1 | 1) {
    const ids = geordnet.map((k) => k.id);
    const i = ids.indexOf(id);
    const j = i + richtung;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setzeKatOrder(ids); setKatOrder(ids);
  }

  /* ---- Suche ---- */
  const suche = norm(q.trim());

  /* ---- Favoriten (#10) ---- */
  const favRows = suche ? [] : geordnet.flatMap((k) =>
    k.sektionen.flatMap((sek) => sek.rows
      .filter((r) => favSet.has(`${k.id}::${r.label}`))
      .map((r) => ({ katId: k.id, row: r }))));

  const gefiltert: SKat[] = useMemo(() => {
    if (!suche) return geordnet;
    return geordnet
      .map((k) => ({
        ...k,
        sektionen: k.sektionen
          .map((sek) => ({ ...sek, rows: sek.rows.filter((r) => norm(r.label + " " + (r.sub ?? "") + " " + r.kw).includes(suche)) }))
          .filter((sek) => sek.rows.length),
      }))
      .filter((k) => k.sektionen.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geordnet, suche]);

  const sichtbar = suche ? gefiltert : gefiltert.filter((k) => k.id === aktivKat);
  const treffer = suche ? gefiltert.reduce((a, k) => a + k.sektionen.reduce((b, sk) => b + sk.rows.length, 0), 0) : 0;

  /* ---- Profile ---- */
  const profile = alleProfile();

  return (
    <div className="wow-view">
      <AuroraBackground accent={t.accent || "#94a3b8"} />

      {/* Profil-Hero */}
      <div className="wow-profile-hero">
        <div className="wow-avatar-ring"><span>{db.profil.emoji || "🙂"}</span></div>
        <div className="wow-profile-meta">
          <h2>{db.profil.name || "Einstellungen"}</h2>
          <p>RED Settings · macOS/iOS-Niveau · alles wirkt sofort</p>
        </div>
      </div>

      {/* Schnell-Umschalter-Kacheln */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))", gap: 8, margin: "4px 0 12px" }} data-e2e="schnell-kacheln">
        <QuickTile ico="🌙" label="Dunkel" an={t.mode !== "hell"} onClick={() => { update((d) => { d.theme.mode = d.theme.mode === "hell" ? "dunkel" : "hell"; }); log("Schnell-Kachel: Dunkelmodus"); }} />
        <QuickTile ico="✨" label="Animation" an={look.anim !== "off"} onClick={() => { setLook({ anim: look.anim === "off" ? "medium" : "off" }); log("Schnell-Kachel: Animation"); }} />
        <QuickTile ico="🧊" label="3D" an={look.three !== "off"} onClick={() => { setLook({ three: look.three === "off" ? "selectedSpaces" : "off" }); log("Schnell-Kachel: 3D"); }} />
        <QuickTile ico="🗂" label={look.nav === "dock" ? "Dock" : look.nav === "grid" ? "Grid" : "Sidebar"} an onClick={() => { setLook({ nav: look.nav === "sidebar" ? "dock" : look.nav === "dock" ? "grid" : "sidebar" }); log("Schnell-Kachel: Navigation"); }} />
        <QuickTile ico="⚡" label="Turbo" an={look.mode === "performance"} onClick={() => { setLook(look.mode === "performance" ? { ...DEFAULT_LOOK } : { mode: "performance", anim: "low", three: "off" }); log("Schnell-Kachel: Turbo"); }} />
        <QuickTile ico="🧊" label="Glas" an={!look.glasReduziert} onClick={() => { setLook({ glasReduziert: !look.glasReduziert }); log("Schnell-Kachel: Glas"); }} />
      </div>

      {/* #17 Empfohlene Einstellungen fürs Gerät */}
      {empfOffen && !empfAktiv && (
        <div className="wow-card" data-e2e="empfehlung" style={{ padding: 12, marginBottom: 12, borderLeft: "3px solid #7dd3fc" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <b style={{ fontSize: 13 }}>🎯 Für dein Gerät empfohlen: „{empf.titel}"</b>
            <button onClick={() => setEmpfOffen(false)} title="Ausblenden" style={{ background: "none", border: "none", color: "inherit", opacity: 0.5, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          <div style={{ fontSize: 12.5, opacity: 0.8, margin: "4px 0 8px" }}>{empf.begruendung}</div>
          <button className="wow-btn primary" data-e2e="empfehlung-uebernehmen"
            onClick={() => { setLook(empf.look); log(`Geräte-Empfehlung „${empf.titel}" übernommen`); showToast(`✅ „${empf.titel}" übernommen`); }}>
            Übernehmen
          </button>
        </div>
      )}

      {/* #27 Import-Vorschau */}
      {importVorschau && (
        <div className="wow-card" data-e2e="import-vorschau" style={{ padding: 14, marginBottom: 12, borderLeft: "3px solid #22c55e" }}>
          <b style={{ fontSize: 13 }}>📥 Import-Vorschau — das wird übernommen</b>
          <div style={{ marginTop: 8, fontSize: 12.5, opacity: 0.85, display: "flex", flexDirection: "column", gap: 3 }}>
            <div>🎭 Theme-Akzent: <b>{importVorschau.bundle.theme.accent}</b> · Modus: <b>{importVorschau.bundle.mode}</b></div>
            <div>🌀 Look: <b>{importVorschau.bundle.look.mode}</b> · Animation <b>{importVorschau.bundle.look.anim}</b> · 3D <b>{importVorschau.bundle.look.three}</b></div>
            <div>🔤 Schriftgröße: <b>{importVorschau.bundle.settings.fontSize ?? "—"}</b> · Sprache: <b>{importVorschau.bundle.settings.lang ?? "—"}</b></div>
            <div>🎚 Enthaltene Profile: <b>{importVorschau.bundle.profile?.length ?? 0}</b> · exportiert {new Date(importVorschau.bundle.exportiert).toLocaleString("de-CH")}</div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button className="wow-btn primary" data-e2e="import-uebernehmen" onClick={() => {
              try { update(importiereBundle(importVorschau.text)); log("Einstellungen aus Datei importiert"); showToast("✅ Einstellungen übernommen"); }
              catch (e) { showToast("⚠️ " + (e instanceof Error ? e.message : "Import fehlgeschlagen")); }
              setImportVorschau(null); refresh();
            }}>✓ Übernehmen</button>
            <button className="wow-chip" data-e2e="import-abbrechen" onClick={() => { setImportVorschau(null); showToast("Import abgebrochen"); }}>Abbrechen</button>
          </div>
        </div>
      )}

      {/* Profile */}
      <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="profile">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <b style={{ fontSize: 13 }}>🎚 Profile — dein Setup auf einen Tap</b>
          <button className="wow-chip" onClick={() => setProfilOffen((v) => !v)}>{profilOffen ? "Schließen" : "＋ Eigenes speichern"}</button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
          {profile.map((p) => (
            <span key={p.id} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              <button className={`wow-chip${profilAktiv(p, db) ? " active" : ""}`}
                onClick={() => { update(wendeProfilAn(p)); log(`Profil „${p.name}" aktiviert`); showToast(`${p.ico} Profil „${p.name}" aktiv`); }}>
                {p.ico} {p.name}
              </button>
              {!p.builtin && (
                <button className="wow-chip" title="Profil löschen" style={{ padding: "4px 7px", opacity: 0.6 }}
                  onClick={() => { loescheProfil(p.id); refresh(); showToast("Profil gelöscht"); }}>✕</button>
              )}
            </span>
          ))}
        </div>
        {profilOffen && (
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            <input value={profilName} onChange={(e) => setProfilName(e.target.value)} placeholder="Profil-Name (z. B. Reise)"
              style={feldStil} />
            <button className="wow-btn primary" onClick={() => {
              const p = speichereAktuelles(profilName || "Mein Setup", "⭐", db);
              setProfilName(""); setProfilOffen(false); refresh();
              showToast(`💾 Profil „${p.name}" gespeichert`);
            }}>💾 Aktuelles Setup speichern</button>
          </div>
        )}
      </div>

      {/* 🕘 Änderungs-Verlauf (#9/#11) */}
      <div className="wow-card" style={{ padding: "10px 12px", marginBottom: 12 }} data-e2e="aenderungs-log">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <button onClick={() => setLogOffen((v) => !v)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 13, fontWeight: 700, padding: 0 }}>
            🕘 Zuletzt geändert <span style={{ opacity: 0.5, fontWeight: 400 }}>({leseSettingsLog().length})</span> {logOffen ? "▲" : "▼"}
          </button>
          {logOffen && leseSettingsLog().length > 0 && (
            <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => { leereSettingsLog(); refresh(); showToast("Verlauf geleert"); }}>Leeren</button>
          )}
        </div>
        {logOffen && (
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 3, maxHeight: 180, overflowY: "auto" }}>
            {leseSettingsLog().length === 0 && <div style={{ fontSize: 12, opacity: 0.55 }}>Noch keine Änderungen protokolliert.</div>}
            {leseSettingsLog().map((e, i) => (
              <div key={i} style={{ fontSize: 12, display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span style={{ opacity: 0.85 }}>{e.text}</span>
                <span style={{ opacity: 0.5, whiteSpace: "nowrap" }}>{new Date(e.zeit).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ⭐ Favoriten (#10) */}
      {favRows.length > 0 && (
        <div style={{ marginBottom: 12 }} data-e2e="favoriten">
          <h3 style={{ margin: "6px 2px 8px", fontSize: 16 }}>⭐ Favoriten</h3>
          <div className="wow-card" style={{ padding: "4px 0" }}>
            {favRows.map(({ katId, row }) => (
              <SettingRow key={`${katId}::${row.label}`} katId={katId} r={row} fav onFav={kippeFav} />
            ))}
          </div>
        </div>
      )}

      {/* Suche */}
      <div style={{ position: "relative", marginBottom: 12 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Einstellung suchen…"
          data-e2e="settings-suche" style={{ ...feldStil, width: "100%", padding: "12px 14px", fontSize: 15 }} />
        {suche && <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>{treffer} Treffer für „{q}"</div>}
      </div>

      {/* Kategorie-Leiste (nur wenn keine Suche) */}
      {!suche && (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, marginBottom: 6 }}>
            {anordnen && <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => { resetKatOrder(); setKatOrder(null); }}>↺ Standard</button>}
            <button className={`wow-chip${anordnen ? " active" : ""}`} style={{ fontSize: 11.5 }} data-e2e="kat-anordnen"
              onClick={() => setAnordnen((v) => !v)}>{anordnen ? "✓ Fertig" : "✏️ Anordnen"}</button>
          </div>
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 8 }} data-e2e="kat-leiste">
            {geordnet.map((k, i) => (
              <span key={k.id} style={{ display: "inline-flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
                {anordnen && <button className="wow-chip" style={{ padding: "4px 6px" }} disabled={i === 0} onClick={() => verschiebeKat(k.id, -1)}>◀</button>}
                <button className={`wow-chip${aktivKat === k.id ? " active" : ""}`}
                  style={{ whiteSpace: "nowrap" }} onClick={() => setAktivKat(k.id)}>{k.ico} {k.label}</button>
                {anordnen && <button className="wow-chip" style={{ padding: "4px 6px" }} disabled={i === geordnet.length - 1} onClick={() => verschiebeKat(k.id, 1)}>▶</button>}
              </span>
            ))}
          </div>
        </>
      )}

      {/* Inhalt */}
      {sichtbar.length === 0 && (
        <div className="wow-card" style={{ padding: 24, textAlign: "center", opacity: 0.7 }}>
          Keine Einstellung gefunden für „{q}".
        </div>
      )}
      {sichtbar.map((k) => (
        <div key={k.id} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "6px 2px 8px" }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>{k.ico} {k.label}</h3>
            {k.reset && !suche && (
              <button className="wow-chip" style={{ fontSize: 11.5, opacity: 0.7 }} onClick={k.reset}>↺ Standard</button>
            )}
          </div>
          {k.sektionen.map((sek) => (
            <div key={sek.titel} className="wow-card" style={{ padding: "4px 0", marginBottom: 10 }}>
              <div style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: 0.5, opacity: 0.5, padding: "8px 16px 2px" }}>{sek.titel}</div>
              {sek.rows.map((r) => (
                <SettingRow key={r.label} katId={k.id} r={r} fav={favSet.has(`${k.id}::${r.label}`)} onFav={kippeFav} />
              ))}
            </div>
          ))}
        </div>
      ))}

      {/* 🛠 Entwickler-Bereich (#20) — versteckt, per Mehrfachtipp auf die Version */}
      {devAn && (
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="dev-bereich">
          <b style={{ fontSize: 13 }}>🛠 Entwickler</b>
          <div style={{ marginTop: 8, fontSize: 12, opacity: 0.8, display: "flex", flexDirection: "column", gap: 3 }}>
            <div>Version: <b>{RED_VERSION}</b> · Schema v4</div>
            <div>Browser: {navigator.userAgent.split(") ").pop()}</div>
            <div>Kerne: {navigator.hardwareConcurrency ?? "?"} · localStorage-Keys: {(() => { try { return localStorage.length; } catch { return "?"; } })()}</div>
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
            <button className="wow-chip" onClick={() => navigate?.("diagnose")}>🧰 System-Diagnose</button>
            <button className="wow-chip" onClick={() => navigate?.("einstellungen")}>🛠 Klassisches Developer-Panel</button>
            <button className="wow-chip" onClick={() => { setDevAn(false); setDevTaps(0); }}>Schließen</button>
          </div>
        </div>
      )}

      <button onClick={() => {
        const n = devTaps + 1; setDevTaps(n);
        if (n >= 5 && !devAn) { setDevAn(true); showToast("🛠 Entwickler-Bereich freigeschaltet"); }
      }} data-e2e="version-fuss"
        style={{ display: "block", width: "100%", textAlign: "center", padding: "12px 0 8px", opacity: 0.5, fontSize: 12, background: "none", border: "none", color: "inherit", cursor: "pointer" }}>
        BABAT RED · <strong>{RED_VERSION}</strong> · Team Control ⚙️
      </button>
    </div>
  );
}

/** #13 Theme-Vorschau: antippen zeigt das Theme sofort, eine schwebende Leiste
 * bietet „Übernehmen" oder „Zurück" (stellt das vorherige Theme wieder her). */
function ThemeVorschau({ db, update, log }: { db: DB; update: (m: (d: DB) => void) => void; log: (t: string) => void }) {
  const [vorher, setVorher] = useState<Theme | null>(null);
  const [aktiv, setAktiv] = useState<string | null>(null);
  const [zuletzt, setZuletzt] = useState<string | null>(null); // #14: vorher gezeigtes Theme (für A/B)

  const zeige = (k: string) => {
    if (!vorher) setVorher({ ...db.theme });   // Original nur beim ersten Antippen sichern
    if (aktiv && aktiv !== k) setZuletzt(aktiv); // das bisher gezeigte wird zum Vergleichspartner
    setAktiv(k);
    update(applyPresetTheme(k));
  };
  const tausche = () => { // #14: zwischen den letzten zwei Themes hin- und herschalten
    if (!zuletzt || !aktiv) return;
    const neu = zuletzt; setZuletzt(aktiv); setAktiv(neu); update(applyPresetTheme(neu));
  };
  const uebernehmen = () => { if (aktiv) log(`Theme „${THEME_LABELS[aktiv] ?? aktiv}" übernommen`); setVorher(null); setAktiv(null); setZuletzt(null); };
  const zurueck = () => { if (vorher) { const v = vorher; update((d) => { Object.assign(d.theme, v); }); } setVorher(null); setAktiv(null); setZuletzt(null); };

  return (
    <span className="wow-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }} data-e2e="theme-vorschau">
      {Object.keys(THEMES).map((k) => (
        <button key={k} className={`wow-chip${aktiv === k ? " active" : ""}`} style={{ borderColor: THEMES[k].accent }}
          onClick={() => zeige(k)}>{THEME_LABELS[k] ?? k}</button>
      ))}
      {vorher && (
        <span data-e2e="vorschau-leiste" style={{
          position: "fixed", left: "50%", bottom: "calc(env(safe-area-inset-bottom, 0px) + 16px)", transform: "translateX(-50%)",
          zIndex: 9998, display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 14, flexWrap: "wrap", justifyContent: "center", maxWidth: "94vw",
          background: "rgba(15,18,26,0.92)", border: "1px solid var(--wow-stroke)", backdropFilter: "blur(6px)", boxShadow: "0 8px 30px rgba(0,0,0,0.4)",
        }}>
          <span style={{ fontSize: 12.5 }}>🔍 <b>{aktiv ? THEME_LABELS[aktiv] ?? aktiv : ""}</b></span>
          {zuletzt && zuletzt !== aktiv && (
            <button className="wow-chip" data-e2e="vorschau-ab" onClick={tausche} title={`Vergleich mit ${THEME_LABELS[zuletzt] ?? zuletzt}`}>
              ⟷ {THEME_LABELS[zuletzt] ?? zuletzt}
            </button>
          )}
          <button className="wow-btn primary" style={{ padding: "6px 12px" }} data-e2e="vorschau-uebernehmen" onClick={uebernehmen}>✓ Übernehmen</button>
          <button className="wow-chip" data-e2e="vorschau-zurueck" onClick={zurueck}>↩ Zurück</button>
        </span>
      )}
    </span>
  );
}

/** Eine Einstellungs-Zeile mit Favoriten-Stern (#10). */
function SettingRow({ katId, r, fav, onFav }: { katId: string; r: SRow; fav: boolean; onFav: (key: string) => void }) {
  return (
    <div className="wow-row" style={{ flexWrap: "wrap" }}>
      <button onClick={() => onFav(`${katId}::${r.label}`)} title={fav ? "Favorit entfernen" : "Als Favorit anheften"}
        style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, opacity: fav ? 1 : 0.35, padding: "0 2px", lineHeight: 1 }}>
        {fav ? "⭐" : "☆"}
      </button>
      <span className="wow-row-ico">{r.ico}</span>
      <span className="wow-row-text"><strong>{r.label}</strong>{r.sub && <small>{r.sub}</small>}</span>
      {r.node}
    </div>
  );
}

const feldStil: React.CSSProperties = {
  background: "rgba(255,255,255,0.05)", border: "1px solid var(--wow-stroke)",
  borderRadius: 10, padding: "9px 12px", color: "var(--wow-ink)", fontSize: 14,
};

function QuickTile({ ico, label, an, onClick }: { ico: string; label: string; an: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="wow-card" data-e2e={`quick-${label}`}
      style={{
        padding: "12px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
        cursor: "pointer", border: an ? "1px solid var(--accent-c, #7dd3fc)" : "1px solid var(--wow-stroke)",
        opacity: an ? 1 : 0.55, transition: "opacity .2s, border-color .2s",
      }}>
      <span style={{ fontSize: 20 }}>{ico}</span>
      <span style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: 10, opacity: 0.7 }}>{an ? "AN" : "AUS"}</span>
    </button>
  );
}

/** 2-Klick-Bestätigung (kein window.confirm) für den Reset. */
function ResetAllesBtn({ onReset }: { onReset: () => void }) {
  const [scharf, setScharf] = useState(false);
  return (
    <span className="wow-row-right">
      <button className="wow-chip" data-e2e="reset-alles"
        style={scharf ? { borderColor: "#f87171", color: "#f87171" } : undefined}
        onClick={() => { if (scharf) { onReset(); setScharf(false); } else { setScharf(true); setTimeout(() => setScharf(false), 4000); } }}>
        {scharf ? "Wirklich? Nochmal tippen" : "♻️ Zurücksetzen"}
      </button>
    </span>
  );
}

function NumFeld({ def, step, onCommit }: { def: number; step: number; onCommit: (v: number) => void }) {
  return (
    <span className="wow-row-right">
      <input type="number" step={step} min={0} defaultValue={def || ""}
        onBlur={(e) => onCommit(parseFloat(e.target.value) || 0)}
        style={{ ...feldStil, width: 96 }} />
    </span>
  );
}

/* Kleiner Wrapper, damit die Toast-Position lokal reaktiv bleibt. */
function ToastPosWahl({ showToast }: { showToast: (m: string) => void }) {
  const [pos, setPos] = useState(toastPosition());
  return (
    <span className="wow-row-right">
      {(["unten", "oben"] as const).map((p) => (
        <button key={p} className={`wow-chip${pos === p ? " active" : ""}`}
          onClick={() => { setzeToastPosition(p); setPos(p); showToast(p === "oben" ? "Hinweise erscheinen jetzt oben" : "Hinweise erscheinen jetzt unten"); }}>
          {p === "oben" ? "⬆ oben" : "⬇ unten"}
        </button>
      ))}
    </span>
  );
}
