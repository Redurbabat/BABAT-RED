import RedHomeIdentity from "./red-id/RedHomeIdentity";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useDB } from "../../../hooks/useDB";
import { Button, Dialog, FavoriteButton, SearchBar, Segmented, Toggle as TouchToggle } from "../../../touch";
import { RedPage } from "../../../components/standard/RedPage";
import { RedDisclosure } from "../../../components/standard/RedDisclosure";
import { RED_VERSION } from "../../../app/version";
import type { TabId } from "../../../app/redOsSpaces";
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
import { logEreignis } from "../system/services/systemEreignisse";
import { leseFavs, toggleFav, leseKatOrder, setzeKatOrder, resetKatOrder, ordne } from "./services/SettingsPrefsService";
import "./RedSettings.css";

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
interface SRow { label: string; sub?: string; ico: string; kw: string; node: ReactNode; wide?: boolean }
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
  const [importVorschau, setImportVorschau] = useState<SettingsBundle | null>(null);
  const [profilOffen, setProfilOffen] = useState(false);
  const [, setTick] = useState(0); // erzwingt Re-Render nach Profil-CRUD (localStorage)
  const refresh = () => setTick((n) => n + 1);
  const log = (text: string) => { protokolliere(text); refresh(); };
  const [empfOffen, setEmpfOffen] = useState(true);
  const [favs, setFavs] = useState<string[]>(() => leseFavs());   // #10
  const [katOrder, setKatOrder] = useState<string[] | null>(() => leseKatOrder()); // #28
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
  const chip = (aktiv: boolean, label: string, on: () => void, key?: string, extra?: React.CSSProperties, accessibleLabel?: string) => (
    <Button key={key ?? label} variant={aktiv ? "tinted" : "gray"} aria-pressed={aktiv}
      aria-label={accessibleLabel} title={accessibleLabel} style={extra} onClick={on}>{label}</Button>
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
              node: <Segmented label="Erscheinungsbild" value={t.mode} onChange={setMode}
                options={[{ value: "hell", label: "Hell", icon: "sun" }, { value: "dunkel", label: "Dunkel", icon: "moon" }, { value: "auto", label: "Auto" }]} /> },
            { ico: "🔤", label: "Schriftgröße", sub: "Größe der Texte", kw: "schrift font size größe lesbarkeit",
              node: <span className="wow-row-right">
                {(["klein", "mittel", "gross"] as const).map((k, i) => chip(fontSize === k, "A", () => { update(setFontSize(k)); applyFontSize(k); }, k, { fontSize: 12 + i * 3 }, `Schriftgrösse ${k === "klein" ? "Klein" : k === "mittel" ? "Mittel" : "Gross"}`))}
              </span> },
            { ico: "🔠", label: "Global-Zoom", sub: "Alles etwas größer/kleiner", kw: "zoom skalierung größe prozent",
              node: <span className="wow-row-right">
                {([90, 100, 110] as const).map((z) => chip((look.schrift ?? 100) === z, z + "%", () => setLook({ schrift: z === 100 ? undefined : z }), String(z)))}
              </span> },
          ] },
          { titel: "Farben & Kanten", rows: [
            { ico: "🎭", label: "Farb-Theme", sub: "Gradient & Akzent der App", kw: "farbe theme akzent gradient palette ozean natur nacht",
              node: <span className="wow-row-right" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
                {Object.keys(THEMES).map((k) => chip(false, THEME_LABELS[k] ?? k, () => update(applyPresetTheme(k)), k, { borderColor: THEMES[k].accent }))}
              </span> },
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
              node: <NumFeld label="Stundenlohn (CHF)" def={s.lohn} step={0.5} onCommit={(v) => update(saveSettings({ lohn: v }))} /> },
            { ico: "⏱️", label: "Soll pro Tag (h)", sub: "Tägliche Sollstunden", kw: "soll stunden tag arbeitszeit",
              node: <NumFeld label="Soll pro Tag (h)" def={s.sollProTag} step={0.5} onCommit={(v) => update(saveSettings({ sollProTag: v }))} /> },
            { ico: "📆", label: "Soll pro Woche (h)", sub: "Wöchentliche Sollstunden", kw: "soll stunden woche arbeitszeit",
              node: <NumFeld label="Soll pro Woche (h)" def={s.sollProWoche} step={0.5} onCommit={(v) => update(saveSettings({ sollProWoche: v }))} /> },
            { ico: "🚗", label: "Kilometergeld (CHF/km)", sub: "Fahrtkosten-Satz", kw: "kilometergeld fahrt auto spesen km",
              node: <NumFeld label="Kilometersatz (CHF)" def={s.kmRate} step={0.01} onCommit={(v) => update(saveSettings({ kmRate: v }))} /> },
          ] },
        ],
      },
      /* ---------- Sicherheit ---------- */
      {
        id: "sicherheit", label: "Sicherheit", ico: "🔒",
        sektionen: [
          { titel: "RED Home Server", rows: [{ ico: "🔑", label: "Private RED ID", kw: "red id home server konto", wide: true, node: <RedHomeIdentity /> }] },
          { titel: "Sperre", rows: [
            { ico: "⏳", label: "Auto-Sperre (Minuten)", sub: "0 = aus", kw: "sperre auto lock timeout sicherheit minuten",
              node: <NumFeld label="Automatische Sperre (Minuten)" def={s.autoLockMin} step={1} onCommit={(v) => update(saveSettings({ autoLockMin: Math.round(v) }))} /> },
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
            { ico: "🧠", label: "Datenpaket & Voll-Backup", sub: "Tresor/Tagebuch bleiben privat", kw: "datenpaket backup export ki json daten", wide: true,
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
              node: <button className="wow-chip" onClick={() => navigate?.("system")}>Öffnen →</button> },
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
        setImportVorschau(parseBundle(text));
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
  const favRows = geordnet.flatMap((k) =>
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
  const settingsLog = leseSettingsLog();

  return (
    <div className="red-settings-control red-touch-scope ui-touch-root" data-ui-theme={t.mode === "hell" ? "light" : t.mode === "auto" ? "system" : "dark"}>
      <Dialog open={importVorschau !== null} onOpenChange={offen => { if (!offen) setImportVorschau(null); }}
        title="Einstellungen übernehmen?"
        message={importVorschau ? `Theme: ${importVorschau.mode} · Look: ${importVorschau.look.mode} · ${importVorschau.profile.length} eigene Profile. Deine Dokumente und Zugangsdaten bleiben unverändert.` : ""}
        actions={[
          { label: "Abbrechen", role: "cancel", onSelect: () => setImportVorschau(null) },
          { label: "Übernehmen", onSelect: () => {
            if (!importVorschau) return;
            try {
              update(importiereBundle(JSON.stringify(importVorschau)));
              log("Einstellungen aus Datei importiert");
              logEreignis("Einstellungen importiert");
              showToast("Einstellungen übernommen");
            } catch (e) { showToast(e instanceof Error ? e.message : "Import fehlgeschlagen"); }
            setImportVorschau(null);
          } },
        ]} />
      <RedPage variant="workspace" kicker="System & Präferenzen" title="Einstellungen"
        lead={`${db.profil.name ? `${db.profil.name} · ` : ""}Änderungen werden sofort auf diesem Gerät übernommen.`}>
        <div className="red-settings-search">
          <SearchBar label="Einstellung suchen" placeholder="Alle Einstellungen durchsuchen" value={q} onChange={setQ} clearLabel="Suche leeren" />
          {suche && <p role="status">{treffer} {treffer === 1 ? "Einstellung" : "Einstellungen"} für „{q}“</p>}
        </div>

        <div className="red-settings-workspace" data-searching={!!suche}>
          {!suche && <>
            <nav className="red-settings-categories" aria-label="Einstellungskategorien" data-e2e="kat-leiste">
              {geordnet.map((k) => <button type="button" key={k.id} aria-current={aktivKat === k.id ? "true" : undefined}
                onClick={() => setAktivKat(k.id)}><span aria-hidden="true">{k.ico}</span><span>{k.label}</span></button>)}
            </nav>
            <label className="red-settings-category-picker">
              <span>Kategorie</span>
              <select value={aktivKat} onChange={(e) => setAktivKat(e.target.value)} aria-label="Einstellungskategorie">
                {geordnet.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
              </select>
            </label>
          </>}

          <div className="red-settings-content">
            {sichtbar.length === 0 && <div className="red-settings-empty">
              <h2>Keine passende Einstellung</h2>
              <p>Versuche einen anderen Begriff oder öffne wieder die Kategorien.</p>
              <button type="button" className="wow-chip" onClick={() => setQ("")}>Suche leeren</button>
            </div>}
            {sichtbar.map((k) => <section key={k.id} className="red-settings-category" aria-labelledby={`settings-category-${k.id}`}>
              <header className="red-settings-category-head">
                <h2 id={`settings-category-${k.id}`}>{k.label}</h2>
                {k.reset && !suche && <button type="button" className="wow-chip" onClick={k.reset}
                  aria-label={`${k.label} auf Standard zurücksetzen`}>Standard wiederherstellen</button>}
              </header>
              {k.sektionen.map((sek) => <section key={sek.titel} className="red-settings-section" aria-label={sek.titel}>
                <h3>{sek.titel}</h3>
                {sek.rows.map((r) => <SettingRow key={r.label} katId={k.id} r={r}
                  fav={favSet.has(`${k.id}::${r.label}`)} onFav={kippeFav} />)}
              </section>)}
            </section>)}
          </div>
        </div>

        <div className="red-settings-utilities" aria-label="Persönliches Setup und Verwaltung">
          <RedDisclosure title="Favoriten" hint={favRows.length ? `${favRows.length} angeheftete Einstellungen` : "Häufige Einstellungen mit dem Stern anheften"}>
            <div data-e2e="favoriten">
              {favRows.length ? favRows.map(({ katId, row }) => <SettingRow key={`${katId}::${row.label}`} katId={katId} r={row} fav onFav={kippeFav} />)
                : <p className="red-settings-hint">Mit dem Stern neben einer Einstellung bleibt sie hier direkt erreichbar.</p>}
            </div>
          </RedDisclosure>

          <RedDisclosure title="Schnellschalter" hint="Darstellung, Bewegung und Navigation mit einem Klick ändern">
            <div className="red-settings-quick-list" data-e2e="schnell-kacheln">
        <QuickTile ico="🌙" label="Dunkel" an={t.mode !== "hell"} onClick={() => { update((d) => { d.theme.mode = d.theme.mode === "hell" ? "dunkel" : "hell"; }); log("Schnell-Kachel: Dunkelmodus"); }} />
        <QuickTile ico="✨" label="Animation" an={look.anim !== "off"} onClick={() => { setLook({ anim: look.anim === "off" ? "medium" : "off" }); log("Schnell-Kachel: Animation"); }} />
        <QuickTile ico="🧊" label="3D" an={look.three !== "off"} onClick={() => { setLook({ three: look.three === "off" ? "selectedSpaces" : "off" }); log("Schnell-Kachel: 3D"); }} />
        <QuickTile ico="🗂" label={look.nav === "dock" ? "Dock" : look.nav === "grid" ? "Grid" : "Sidebar"} an onClick={() => { setLook({ nav: look.nav === "sidebar" ? "dock" : look.nav === "dock" ? "grid" : "sidebar" }); log("Schnell-Kachel: Navigation"); }} />
        <QuickTile ico="⚡" label="Turbo" an={look.mode === "performance"} onClick={() => { setLook(look.mode === "performance" ? { ...DEFAULT_LOOK } : { mode: "performance", anim: "low", three: "off" }); log("Schnell-Kachel: Turbo"); }} />
        <QuickTile ico="🧊" label="Glas" an={!look.glasReduziert} onClick={() => { setLook({ glasReduziert: !look.glasReduziert }); log("Schnell-Kachel: Glas"); }} />
            </div>
          </RedDisclosure>

          <RedDisclosure title="Profile & Übertragung" hint="Gespeicherte Setups anwenden, eigenes Profil speichern oder übertragen">
            <div data-e2e="profile" className="red-settings-profiles">
              <div className="red-settings-inline-actions">
                <button type="button" className="wow-chip" aria-expanded={profilOffen} aria-controls="settings-profile-form"
                  onClick={() => setProfilOffen((v) => !v)}>{profilOffen ? "Speichern schliessen" : "Eigenes Profil speichern"}</button>
                <button type="button" className="wow-chip" onClick={exportSettings}>Einstellungen exportieren</button>
                <button type="button" className="wow-chip" onClick={importSettings}>Einstellungen importieren</button>
              </div>
              <div className="red-settings-profile-list">
          {profile.map((p) => (
            <span key={p.id} className="red-settings-profile-item">
              <button type="button" className={`wow-chip${profilAktiv(p, db) ? " active" : ""}`} aria-pressed={profilAktiv(p, db)}
                onClick={() => { update(wendeProfilAn(p)); log(`Profil „${p.name}" aktiviert`); showToast(`${p.ico} Profil „${p.name}" aktiv`); }}>
                {p.ico} {p.name}
              </button>
              {!p.builtin && (
                <button type="button" className="red-settings-icon-action" title="Profil löschen" aria-label={`Profil „${p.name}“ löschen`}
                  onClick={() => { loescheProfil(p.id); refresh(); showToast("Profil gelöscht"); }}><X size={16} aria-hidden="true" /></button>
              )}
            </span>
          ))}
              </div>
        {profilOffen && (
          <div id="settings-profile-form" className="red-settings-profile-form">
            <input value={profilName} onChange={(e) => setProfilName(e.target.value)} placeholder="Profil-Name (z. B. Reise)" aria-label="Profil-Name"
              style={feldStil} />
            <Button onClick={() => {
              const p = speichereAktuelles(profilName || "Mein Setup", "⭐", db);
              setProfilName(""); setProfilOffen(false); refresh();
              showToast(`💾 Profil „${p.name}" gespeichert`);
            }}>Aktuelles Setup speichern</Button>
          </div>
        )}
            </div>
          </RedDisclosure>

          <RedDisclosure title="Empfehlung für dieses Gerät" hint={empfAktiv ? `„${empf.titel}“ ist aktiv` : "Bewegung und Leistung an das Gerät anpassen"}>
            {empfOffen ? <div className="red-settings-recommendation" data-e2e="empfehlung">
              <div><strong>{empf.titel}</strong><p>{empf.begruendung}</p></div>
              <div className="red-settings-inline-actions">
                <button type="button" className="wow-chip" data-e2e="empfehlung-uebernehmen" disabled={empfAktiv}
                  onClick={() => { setLook(empf.look); log(`Geräte-Empfehlung „${empf.titel}" übernommen`); showToast(`✅ „${empf.titel}" übernommen`); }}>
                  {empfAktiv ? "Empfehlung ist aktiv" : "Empfehlung übernehmen"}
                </button>
                <button type="button" className="wow-chip" onClick={() => setEmpfOffen(false)}>Empfehlung ausblenden</button>
              </div>
            </div> : <button type="button" className="wow-chip" onClick={() => setEmpfOffen(true)}>Empfehlung anzeigen</button>}
          </RedDisclosure>

          <RedDisclosure title="Kategorien anordnen" hint="Deine Reihenfolge für die Seitenliste und die mobile Auswahl">
            <div data-e2e="kat-anordnen" className="red-settings-order">
              <button type="button" className="wow-chip" onClick={() => { resetKatOrder(); setKatOrder(null); }}>Standardreihenfolge wiederherstellen</button>
              <ol>{geordnet.map((k, i) => <li key={k.id}>
                <span>{k.label}</span>
                <button type="button" className="red-settings-icon-action" aria-label={`${k.label} nach oben`} disabled={i === 0} onClick={() => verschiebeKat(k.id, -1)}><ArrowUp size={16} aria-hidden="true" /></button>
                <button type="button" className="red-settings-icon-action" aria-label={`${k.label} nach unten`} disabled={i === geordnet.length - 1} onClick={() => verschiebeKat(k.id, 1)}><ArrowDown size={16} aria-hidden="true" /></button>
              </li>)}</ol>
            </div>
          </RedDisclosure>

          <RedDisclosure title="Zuletzt geändert" hint={`${settingsLog.length} protokollierte Änderungen auf diesem Gerät`}>
            <div data-e2e="aenderungs-log">
              {settingsLog.length ? <>
                <div className="red-settings-log">{settingsLog.map((e, i) => <div key={i}>
                  <span>{e.text}</span>
                  <time>{new Date(e.zeit).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</time>
                </div>)}</div>
                <button type="button" className="wow-chip" onClick={() => { leereSettingsLog(); refresh(); showToast("Verlauf geleert"); }}>Verlauf leeren</button>
              </> : <p className="red-settings-hint">Noch keine Änderungen protokolliert.</p>}
            </div>
          </RedDisclosure>
        </div>

      {/* 🛠 Entwickler-Bereich (#20) — versteckt, per Mehrfachtipp auf die Version */}
      {devAn && (
        <div className="red-settings-developer" data-e2e="dev-bereich">
          <h2>Entwickler</h2>
          <div className="red-settings-hint">
            <div>Version: <b>{RED_VERSION}</b> · Schema v4</div>
            <div>Browser: {navigator.userAgent.split(") ").pop()}</div>
            <div>Kerne: {navigator.hardwareConcurrency ?? "?"} · localStorage-Keys: {(() => { try { return localStorage.length; } catch { return "?"; } })()}</div>
          </div>
          <div className="red-settings-inline-actions">
            <button className="wow-chip" onClick={() => navigate?.("system")}>🧰 System-Diagnose</button>
            <button className="wow-chip" onClick={() => navigate?.("einstellungen")}>🛠 Klassisches Developer-Panel</button>
            <button className="wow-chip" onClick={() => { setDevAn(false); setDevTaps(0); }}>Schließen</button>
          </div>
        </div>
      )}

      <button type="button" className="red-settings-version" onClick={() => {
        const n = devTaps + 1; setDevTaps(n);
        if (n >= 5 && !devAn) { setDevAn(true); showToast("🛠 Entwickler-Bereich freigeschaltet"); }
      }} data-e2e="version-fuss">
        BABAT RED · <strong>{RED_VERSION}</strong>
      </button>
      </RedPage>
    </div>
  );
}

/** Eine Einstellungs-Zeile mit Favoriten-Stern (#10). */
function SettingRow({ katId, r, fav, onFav }: { katId: string; r: SRow; fav: boolean; onFav: (key: string) => void }) {
  return (
    <div className="red-settings-row" data-wide={r.wide || undefined}>
      <span className="red-settings-row-copy"><strong>{r.label}</strong>{r.sub && <small>{r.sub}</small>}</span>
      <div className="red-settings-row-control" role="group" aria-label={r.label}>{r.node}</div>
      <FavoriteButton className="red-settings-favorite" symbol="star" selected={fav} onSelectedChange={() => onFav(`${katId}::${r.label}`)}
        label={`${r.label}: ${fav ? "Favorit entfernen" : "Als Favorit anheften"}`} />
    </div>
  );
}

const feldStil: React.CSSProperties = {
  background: "var(--red-bg-2)", border: "1px solid var(--red-border)",
  borderRadius: "var(--red-radius-control, 8px)", padding: "9px 12px", color: "var(--red-text)", fontSize: 16,
};

/** Preserve RED's existing service callbacks; the native kit switch supplies
 * keyboard semantics, 44px hit area and spring response. */
function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (value: boolean) => void }) {
  return <TouchToggle checked={on} aria-label={label} onChange={onChange} />;
}

function QuickTile({ ico, label, an, onClick }: { ico: string; label: string; an: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="red-settings-quick" data-e2e={`quick-${label}`} aria-pressed={an}>
      <span aria-hidden="true">{ico}</span>
      <strong>{label}</strong>
      <span>{an ? "An" : "Aus"}</span>
    </button>
  );
}

/** 2-Klick-Bestätigung (kein window.confirm) für den Reset. */
function ResetAllesBtn({ onReset }: { onReset: () => void }) {
  const [scharf, setScharf] = useState(false);
  return (
    <span className="wow-row-right">
      <button className="wow-chip" data-e2e="reset-alles"
        style={scharf ? { borderColor: "#f87171", color: "var(--red-ink-schlecht)" } : undefined}
        onClick={() => { if (scharf) { onReset(); setScharf(false); } else { setScharf(true); setTimeout(() => setScharf(false), 4000); } }}>
        {scharf ? "Wirklich? Nochmal tippen" : "♻️ Zurücksetzen"}
      </button>
    </span>
  );
}

function NumFeld({ label, def, step, onCommit }: { label: string; def: number; step: number; onCommit: (v: number) => void }) {
  return (
    <span className="wow-row-right">
      <input type="number" aria-label={label} step={step} min={0} defaultValue={def || ""}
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
