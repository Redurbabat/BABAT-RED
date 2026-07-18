import type React from "react";
import { Component, useEffect, useState, type ReactNode } from "react";
import { AGENTS } from "../apps/ai/agenten/data/agents";
import {
  WIDGET_META, leseWidgets, ordneWidget, setzeWidgetAn, setzeWidgetGroesse,
  verschiebeWidget, widgetsZuruecksetzen,
} from "./dashboardWidgets";
import type { WidgetId } from "./dashboardWidgets";
import { sprache } from "../settings/i18n";
import { RED_VERSION } from "./version";
import { GewohnheitenWidget, WetterWidget, ZieleWidget, RecallWidget, ArenaWidget, LifeScoreWidget, WortDesTagesWidget, FinanzenWidget, WasserWidget } from "./DashboardExtraWidgets";
import { PathWidget, ZuletztWidget, CountdownWidget, ZitatWidget, EntscheidungenWidget, LoopWidget } from "./DashboardNeueWidgets";
import { AtlasGlobusWidget } from "../apps/home/atlas/components/AtlasGlobusWidget";
import { useDB } from "../hooks/useDB";
import { fmtDate, fmtDateKu, iso } from "../utils/date";
import { gradeColor } from "../apps/learning/schule/services/SchuleService";
import { computeHome, greeting, timeline } from "../apps/home/home/services/HomeService";
import { fsrsFaellige } from "../apps/learning/recall/services/FsrsService";
import { berechneLifeScore } from "../apps/home/lifescore/services/LifeScoreService";
import { spaceLiveStatusAlle } from "./spaceLiveStatus";
import { WasNeuKarte } from "./WasNeuKarte";
import { HeuteWidget } from "./DashboardHeute";
import { SchnellWidget } from "./DashboardSchnell";
import { BackupWidget } from "./DashboardBackup";
import { AuroraBackground } from "../components/wow/AuroraBackground";
import { MiniUniversum } from "../components/wow/MiniUniversum";
import { TiltCard } from "../components/wow/TiltCard";
import { GlowRing } from "../components/wow/WowBits";
import { RedCeoConnectHints } from "../apps/settings/ecosystem/components/RedCeoConnectHints";
import { tageszeit } from "../apps/ai/adaptive/tageszeit";
import type { SpaceId, TabId } from "./redOsSpaces";
import { SPACES } from "./redOsSpaces";
import { ErsteSchritte } from "../apps/settings/onboarding/ErsteSchritte";

/* 🪄 RED OS — Dashboard im „Maximal Wow"-Look (Pilot). Nutzt die echten
 * Daten (computeHome/LifeScore/timeline), nur die Optik ist neu: Aurora,
 * 3D-Tilt-Karten, Glow-Ring, Glas. */
export function WowDashboard({ onNavigate }: { onNavigate: (tab: TabId) => void; onSpace: (s: SpaceId) => void }) {
  const [db, update] = useDB();
  const [bearbeiten, setBearbeiten] = useState(false);
  // ◱ Dichte-Modus (500er #5): kompakt = engere Abstände, lokal gemerkt.
  const [dichte, setDichte] = useState<"komfort" | "kompakt">(
    () => (localStorage.getItem("redOs.dashDichte") === "kompakt" ? "kompakt" : "komfort")
  );
  // 🗓 Datum umschaltbar Deutsch/Kurmancî (500er #2); Standard folgt der i18n-Sprache.
  const [datumKu, setDatumKu] = useState(() => {
    const gespeichert = localStorage.getItem("redOs.datumKu");
    return gespeichert === null ? sprache() === "ku" : gespeichert === "1";
  });
  // ☰ Drag&Drop-Reihenfolge im Bearbeiten-Modus (500er #3).
  const [dragId, setDragId] = useState<WidgetId | null>(null);
  // 🔌 Netzstatus #18 rendert die eigene NetzChip-Komponente im Footer.
  const widgets = leseWidgets(db);
  const home = computeHome(db);
  const today = iso(new Date());
  const days = timeline(db).slice(0, 3);
  const avg = home.avgNote;
  const life = berechneLifeScore(db);

  const stats: { label: string; value: string; detail: string; accent: string; tab: TabId; ico: string }[] = [
    { label: "Schule", value: avg ? avg.toFixed(2) : "—", detail: avg ? "Notenschnitt" : "Noten erfassen", accent: avg ? gradeColor(avg) : "#8fa5ae", tab: "learning", ico: "🎓" },
    { label: "Finance", value: `${home.monat.bilanz >= 0 ? "+" : ""}${home.monat.bilanz.toFixed(0)}`, detail: "Monatsbilanz CHF", accent: home.monat.bilanz >= 0 ? "#34d399" : "#b5675f", tab: "finance", ico: "💰" },
    { label: "Brain", value: `${db.redOs?.notizen?.length ?? 0}`, detail: "Notizen vernetzt", accent: "#aa9ab8", tab: "knowledge", ico: "🧠" },
    { label: "Council", value: `${AGENTS.length}`, detail: "Agenten bereit", accent: "#8da7ae", tab: "council", ico: "🤖" },
  ];

  const favIds: SpaceId[] = ["learning", "finance", "knowledge", "council", "health", "atlas"];
  const favSpaces = SPACES.filter((s) => favIds.includes(s.id));
  // 📡 Live-Status je Kachel (Phase 6) — echte Zahlen statt statischer Texte.
  const liveStatus = spaceLiveStatusAlle(db);

  return (
    <div className="wow-view">
      <AuroraBackground accent={life.stufe.farbe} />

      {/* Hero */}
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">
            RED OS ·{" "}
            <button
              type="button"
              className="wow-datum-toggle"
              title="Datum Deutsch/Kurmancî umschalten"
              onClick={() => {
                const neu = !datumKu;
                setDatumKu(neu);
                localStorage.setItem("redOs.datumKu", neu ? "1" : "0");
              }}
            >
              {datumKu ? fmtDateKu(today) : fmtDate(today)}
            </button>
            {" "}· {tageszeit().ico} {tageszeit().label}
          </p>
          <h1>{greeting()}, {db.profil.name || "Redur"}</h1>
          <p>Dein persönliches Betriebssystem — heute im Blick, in 3D. Tippe eine Kachel, um in den Bereich zu springen.</p>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <button className="wow-btn primary" onClick={() => onNavigate("universe")}>
              🌌 RED Universe öffnen
            </button>
            <button className="wow-btn" onClick={() => onNavigate("singularity")}>
              🧠 Singularity Core
            </button>
            <button className="wow-btn" onClick={() => onNavigate("simulator")}>
              🔮 Was-wäre-wenn
            </button>
            <button className="wow-btn" onClick={() => onNavigate("creator")}>
              🏗 Creator Studio
            </button>
            <button className="wow-btn" onClick={() => onNavigate("missionen")}>
              🏆 Missionen
            </button>
            <button className="wow-btn" onClick={() => onNavigate("autopilot")}>
              🧹 Autopilot
            </button>
          </div>
        </div>
        <div className="wow-scene">
          <TiltCard className="wow-stat" style={{ width: 172, minHeight: 172 }} intensity={16}>
            <div style={{ display: "grid", placeItems: "center", padding: 6 }}>
              <GlowRing
                value={life.score ?? 0}
                color={life.stufe.farbe}
                size={140}
                label={life.score !== null ? String(life.score) : "—"}
                sub={life.score !== null ? `${life.stufe.label} · ${life.aktiv}/${life.gesamt} aktiv` : "Leg los — Daten füllen den Score"}
              />
            </div>
          </TiltCard>
        </div>
      </section>

      {/* 🚀 Onboarding 2.0 — nur für neue Nutzer, blendet sich selbst aus */}
      <ErsteSchritte onNavigate={onNavigate} />

      {/* 🆕 Was ist neu (500er #500) — 1× je CHANGELOG-Abschnitt */}
      <WasNeuKarte />

      {/* 🧩 Widget-Editor-Leiste */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
        {bearbeiten && (
          <button className="wow-chip" onClick={() => update(widgetsZuruecksetzen())}>↺ Standard</button>
        )}
        <button
          className="wow-chip"
          title="Dichte-Modus: kompakte oder komfortable Abstände"
          onClick={() => {
            const neu = dichte === "kompakt" ? "komfort" : "kompakt";
            setDichte(neu);
            localStorage.setItem("redOs.dashDichte", neu);
          }}
        >
          {dichte === "kompakt" ? "◳ Komfortabel" : "◱ Kompakt"}
        </button>
        <button className="wow-chip" onClick={() => setBearbeiten((v) => !v)}>
          {bearbeiten ? "✓ Fertig" : "🧩 Anpassen"}
        </button>
      </div>

      {/* Widgets in Nutzer-Reihenfolge; im Bearbeiten-Modus sind auch
          ausgeblendete sichtbar (gedimmt), damit man sie zurückholen kann. */}
      <div className={`dash-widgets wow-scene${dichte === "kompakt" ? " ist-dicht" : ""}`}>
        {widgets.map((w, i) => {
          if (!w.an && !bearbeiten) return null;
          const meta = WIDGET_META[w.id];
          return (
            <section
              key={w.id}
              className={`dash-widget${w.groesse === "halb" ? " ist-halb" : ""}${w.an ? "" : " ist-aus"}${dragId === w.id ? " wird-gezogen" : ""}`}
              draggable={bearbeiten}
              onDragStart={bearbeiten ? () => setDragId(w.id) : undefined}
              onDragOver={bearbeiten ? (e) => e.preventDefault() : undefined}
              onDrop={bearbeiten ? (e) => {
                e.preventDefault();
                if (dragId && dragId !== w.id) update(ordneWidget(dragId, w.id));
                setDragId(null);
              } : undefined}
              onDragEnd={bearbeiten ? () => setDragId(null) : undefined}
            >
              {bearbeiten && (
                <div className="dash-widget-bar">
                  <span title="Zum Sortieren ziehen">☰ {meta.ico} {meta.label}</span>
                  <span style={{ display: "flex", gap: 6 }}>
                    <button aria-label={`${meta.label} nach oben`} disabled={i === 0}
                      onClick={() => update(verschiebeWidget(w.id, -1))}>↑</button>
                    <button aria-label={`${meta.label} nach unten`} disabled={i === widgets.length - 1}
                      onClick={() => update(verschiebeWidget(w.id, 1))}>↓</button>
                    <button aria-label={`${meta.label} Breite umschalten`}
                      onClick={() => update(setzeWidgetGroesse(w.id, w.groesse === "halb" ? "voll" : "halb"))}>
                      {w.groesse === "halb" ? "◧ halb" : "▣ voll"}
                    </button>
                    <button aria-label={w.an ? `${meta.label} ausblenden` : `${meta.label} einblenden`}
                      onClick={() => update(setzeWidgetAn(w.id, !w.an))}>
                      {w.an ? "👁 an" : "🚫 aus"}
                    </button>
                  </span>
                </div>
              )}
              {/* 500er #10: kaputtes Widget reißt nie das Dashboard mit */}
              {w.an && (
                <WidgetSchutz label={meta.label}>
                  {/* Als Funktionsaufruf, NICHT als <WidgetInhalt/>: eine im Render-Body
                      definierte Komponente bekäme je Render einen neuen Typ → React
                      remountet alle Widgets und lokale Widget-States gehen verloren. */}
                  {widgetInhalt({ id: w.id })}
                </WidgetSchutz>
              )}
            </section>
          );
        })}
      </div>

      {/* 500er #18: Netzstatus + Version im Fuß */}
      <NetzChip />
    </div>
  );

  /* ---------- Inhalt der einzelnen Widgets ---------- */
  function widgetInhalt({ id }: { id: WidgetId }) {
    // (Widgets werfen selten — aber WENN, fängt WidgetSchutz (#10) den Fehler je Kachel.)
    switch (id) {
      case "stats":
        return (
          <div className="wow-grid cols-3">
            {stats.map((s) => (
              <TiltCard
                key={s.label}
                className="wow-stat"
                style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}
                onClick={() => onNavigate(s.tab)}
              >
                <span className="wow-stat-spark" aria-hidden="true">{s.ico}</span>
                <span className="wow-stat-label" style={{ color: s.accent }}>{s.label}</span>
                <span className="wow-stat-value" style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}>{s.value}</span>
                <span className="wow-stat-detail">{s.detail}</span>
              </TiltCard>
            ))}
          </div>
        );
      case "universum":
        return <MiniUniversum onOeffnen={() => onNavigate("wissensgraph")} />;
      case "aufgaben":
        return (
          <TiltCard intensity={6} glow={false}>
            <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>✅ Aktuelle Aufgaben</h3>
            {home.hausaufgaben.slice(0, 4).length ? (
              home.hausaufgaben.slice(0, 4).map((t) => (
                <button key={t.id} className="wow-row tappable" onClick={() => onNavigate("schule")} style={{ borderRadius: 12 }}>
                  <span className="wow-row-ico">📘</span>
                  <span className="wow-row-text"><strong>{t.titel}</strong><small>{t.fachName}</small></span>
                  <span className="wow-chevron">›</span>
                </button>
              ))
            ) : <p style={{ color: "var(--wow-muted)" }}>Keine offenen Hausaufgaben. Sauber. ✨</p>}
          </TiltCard>
        );
      case "termine": {
        // 🌙 500er #8: abends (ab 18 Uhr) zeigt das Widget, wie MORGEN aussieht.
        const morgenDatum = new Date();
        morgenDatum.setDate(morgenDatum.getDate() + 1);
        const morgen = iso(morgenDatum);
        const abend = new Date().getHours() >= 18;
        const morgenTermine = abend ? db.kalender.filter((k) => k.date === morgen) : [];
        const faelligBisMorgen = abend ? fsrsFaellige(db.flashcards || [], morgen).length : 0;
        return (
          <TiltCard intensity={6} glow={false}>
            <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>📅 Nächste Tage</h3>
            {abend && (
              <div data-e2e="morgen-vorschau" style={{ marginBottom: 12, padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(103,232,249,0.3)", background: "rgba(103,232,249,0.07)" }}>
                <div style={{ fontSize: 12.5, fontWeight: 700 }}>🌙 So sieht morgen aus</div>
                <div style={{ fontSize: 12, opacity: 0.8, marginTop: 3 }}>
                  {morgenTermine.length} Termin(e) · {faelligBisMorgen} Karte(n) fällig
                </div>
                {morgenTermine.slice(0, 3).map((t) => (
                  <button key={t.id} className="wow-row tappable" onClick={() => onNavigate("kalender")} style={{ borderRadius: 10, padding: "7px 10px", marginTop: 4 }}>
                    <span className="wow-row-ico">📅</span>
                    <span className="wow-row-text"><strong>{t.time ? `${t.time} · ` : ""}{t.title}</strong></span>
                  </button>
                ))}
              </div>
            )}
            {days.length ? days.map((d) => (
              <div key={d.date} style={{ marginBottom: 10 }}>
                <small style={{ color: "var(--wow-muted)", fontWeight: 700 }}>{fmtDate(d.date)}</small>
                {d.items.slice(0, 2).map((it, i) => (
                  <button key={`${it.text}-${i}`} className="wow-row tappable" onClick={() => onNavigate(it.tab as TabId)} style={{ borderRadius: 12, padding: "10px 12px" }}>
                    <span className="wow-row-ico">{it.icon}</span>
                    <span className="wow-row-text"><strong>{it.text}</strong></span>
                  </button>
                ))}
              </div>
            )) : <p style={{ color: "var(--wow-muted)" }}>Keine Termine in den nächsten Tagen.</p>}
          </TiltCard>
        );
      }
      case "ceo":
        return <RedCeoConnectHints onOpen={() => onNavigate("ecosystem")} />;
      case "heute":
        return <HeuteWidget onNavigate={onNavigate} />;
      case "schnell":
        return <SchnellWidget />;
      case "backup":
        return <BackupWidget onNavigate={onNavigate} />;
      case "wetter":
        return <WetterWidget onNavigate={onNavigate} />;
      case "gewohnheiten":
        return <GewohnheitenWidget onNavigate={onNavigate} />;
      case "ziele":
        return <ZieleWidget onNavigate={onNavigate} />;
      case "recall":
        return <RecallWidget onNavigate={onNavigate} />;
      case "arena":
        return <ArenaWidget onNavigate={onNavigate} />;
      case "lifescore":
        return <LifeScoreWidget onNavigate={onNavigate} />;
      case "wortdestages":
        return <WortDesTagesWidget onNavigate={onNavigate} />;
      case "finanzen":
        return <FinanzenWidget onNavigate={onNavigate} />;
      case "path":
        return <PathWidget onNavigate={onNavigate} />;
      case "countdown":
        return <CountdownWidget onNavigate={onNavigate} />;
      case "zitat":
        return <ZitatWidget />;
      case "zuletzt":
        return <ZuletztWidget onNavigate={onNavigate} />;
      case "entscheidungen":
        return <EntscheidungenWidget onNavigate={onNavigate} />;
      case "wasser":
        return <WasserWidget onNavigate={onNavigate} />;
      case "loop":
        return <LoopWidget onNavigate={onNavigate} />;
      case "atlasglobus":
        return <AtlasGlobusWidget onNavigate={onNavigate} />;
      case "spaces":
        return (
          <>
            <h3 className="wow-section-title" style={{ marginTop: 4 }}>🚀 Deine Bereiche</h3>
            <div className="wow-grid cols-3">
              {favSpaces.map((s) => (
                <TiltCard
                  key={s.id}
                  className="wow-space-card"
                  style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}
                  onClick={() => onNavigate(s.tab)}
                >
                  <span className="wow-space-ico" style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}>{s.icon}</span>
                  <strong>{s.label}</strong>
                  <small data-e2e="space-live">{liveStatus[s.id] ?? s.summary}</small>
                </TiltCard>
              ))}
            </div>
          </>
        );
    }
  }
}

/* 🛡 500er #10: Fehlerrahmen je Widget — ein Crash in einer Kachel zeigt eine
 * Fehlerkarte, der Rest des Dashboards läuft weiter. */
class WidgetSchutz extends Component<{ label: string; children: ReactNode }, { fehler: boolean }> {
  state = { fehler: false };
  static getDerivedStateFromError() { return { fehler: true }; }
  render() {
    if (this.state.fehler) {
      return (
        <div className="wow-card" style={{ padding: 14, fontSize: 12.5, opacity: 0.8 }} data-e2e="widget-fehler">
          ⚠️ Widget „{this.props.label}" konnte nicht laden — der Rest läuft weiter.
          <button style={{ marginLeft: 8, fontSize: 11 }} onClick={() => this.setState({ fehler: false })}>🔄 Nochmal</button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* 🛰 500er #18: Netzstatus + App-Version — ehrlich sichtbar, dass lokal alles weiterläuft. */
function NetzChip() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const an = () => setOnline(true);
    const aus = () => setOnline(false);
    window.addEventListener("online", an);
    window.addEventListener("offline", aus);
    return () => { window.removeEventListener("online", an); window.removeEventListener("offline", aus); };
  }, []);
  return (
    <div style={{ textAlign: "center", fontSize: 10.5, opacity: 0.5, marginTop: 18 }} data-e2e="netz-chip">
      {online ? "🟢 Online" : "🔴 Offline — lokal läuft alles weiter"} · {RED_VERSION}
    </div>
  );
}
