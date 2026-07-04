import { useState, type CSSProperties } from "react";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { RedButton, RedPanel } from "../components/red-os/RedOsUi";
import { AuroraBackground } from "../components/wow/AuroraBackground";
import { TiltCard } from "../components/wow/TiltCard";
import { WowOverview } from "../components/wow/WowOverview";
import type { TabId } from "./redOsSpaces";

type SpaceDashboardProps = {
  onNavigate: (tab: TabId) => void;
};

/* Kleine Wow-Liste als Karten-Kind (ersetzt die alten RedPanel-Listen). */
function WowListe({ title, icon, rows, onNavigate }: {
  title: string; icon: string; rows: { sub: string; main: string; tab: TabId }[]; onNavigate: (t: TabId) => void;
}) {
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>{icon} {title}</h3>
      {rows.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rows.map((r, i) => (
            <button key={i} className="wow-row tappable" style={{ borderRadius: 12, border: "1px solid var(--wow-stroke)" }} onClick={() => onNavigate(r.tab)}>
              <span className="wow-row-text"><strong>{r.main}</strong><small>{r.sub}</small></span>
              <span className="wow-chevron">›</span>
            </button>
          ))}
        </div>
      ) : <p style={{ color: "var(--wow-muted)" }}>Noch nichts erfasst.</p>}
    </TiltCard>
  );
}

type HealthModule = {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  status: string;
  detail: string;
  bullets: string[];
  tab?: TabId;
};

const HEALTH_MODULES: HealthModule[] = [
  {
    id: "dashboard",
    icon: "⌂",
    title: "Dashboard",
    subtitle: "Today Score, Mission und Ringe",
    status: "Live",
    detail: "Startseite fuer Koerper, Energie, Gewohnheiten und Health-Plan.",
    bullets: ["Profil, Gewicht, Foto", "Today's Score", "Training, Ernaehrung, Schlaf, Hydration"],
    tab: "health",
  },
  {
    id: "briefing",
    icon: "☉",
    title: "Daily Briefing",
    subtitle: "Morgencheck wie ein Coach",
    status: "Neu",
    detail: "RED fasst Schlaf, Wasser, Gewicht, Stress (?) und Tagesmission zusammen.",
    bullets: ["Schlafstatus", "Wasserziel", "Mission fuer heute"],
  },
  {
    id: "activity",
    icon: "↗",
    title: "Activity",
    subtitle: "Strava-artig, aber ruhiger",
    status: "Mockup",
    detail: "Aktivitaeten mit Distanz, Pace, Wetter (?), GPS (?) und AI-Analyse nach dem Training.",
    bullets: ["Live Karte spaeter (?)", "Heatmap", "Training-Notizen"],
  },
  {
    id: "gym",
    icon: "▥",
    title: "Gym",
    subtitle: "Strong + Hevy als RED Version",
    status: "Mockup",
    detail: "Workout Builder, Saetze, Gewicht, Reps, RPE, Timer, Technik und typische Fehler.",
    bullets: ["Uebungsdatenbank", "Supersaetze", "Progression und PR"],
  },
  {
    id: "nutrition",
    icon: "○",
    title: "Nutrition",
    subtitle: "Essen per Text, Foto oder Barcode",
    status: "Mockup",
    detail: "Kalorien, Protein, Fett, Carbs, Mikros, Preis (?) und Meal Planner.",
    bullets: ["Text-Erfassung", "Foto/Barcode spaeter (?)", "AI Einkaufsliste"],
  },
  {
    id: "hydration",
    icon: "◌",
    title: "Hydration",
    subtitle: "Wasser und Tagesziel",
    status: "Live",
    detail: "Bestehende Wasser-Daten aus dem Gesundheit-Modul werden hier sichtbar.",
    bullets: ["Wasser heute", "3 Liter Ziel", "Trend spaeter"],
    tab: "gesundheit",
  },
  {
    id: "sleep",
    icon: "●",
    title: "Sleep",
    subtitle: "Schlaf, Rhythmus, Erholung",
    status: "Live",
    detail: "Bestehende Schlafdaten werden im Health OS als Recovery-Signal genutzt.",
    bullets: ["Schlafdauer", "Qualitaet", "Schlafziel"],
    tab: "gesundheit",
  },
  {
    id: "recovery",
    icon: "◬",
    title: "Recovery",
    subtitle: "Pause, leicht, normal, intensiv",
    status: "Neu",
    detail: "Einfache transparente Schaetzung aus Wasser, Schlaf und Habits. Keine Diagnose.",
    bullets: ["Energie", "Stress (?)", "Belastungsempfehlung"],
  },
  {
    id: "health",
    icon: "♡",
    title: "Health",
    subtitle: "Gesundheitswerte",
    status: "Live",
    detail: "Gewicht, Blutdruck, Wasser und Schlaf bleiben im bestehenden Gesundheit-Modul.",
    bullets: ["Gewicht", "Blutdruck", "Schlaf"],
    tab: "gesundheit",
  },
  {
    id: "performance",
    icon: "⚡",
    title: "Performance",
    subtitle: "Leistung und Fortschritt",
    status: "Mockup",
    detail: "Spaeter: Kraftwerte, Pace, Volumen, Schritte, Wochen- und Monatsvergleich.",
    bullets: ["Kraft", "Pace", "Volumen"],
  },
  {
    id: "analytics",
    icon: "▥",
    title: "Analytics",
    subtitle: "Charts und Reports",
    status: "Live Link",
    detail: "Fuehrt zu Statistik und wird spaeter Health-spezifische Reports bekommen.",
    bullets: ["Heatmaps", "Monatsbericht", "Jahresbericht"],
    tab: "statistik",
  },
  {
    id: "goals",
    icon: "◎",
    title: "Goals",
    subtitle: "Muskelaufbau, Fettverlust, Ausdauer",
    status: "Live Link",
    detail: "Ziele koennen im bestehenden Zielsystem gepflegt werden.",
    bullets: ["Muskelaufbau", "Fett verlieren", "Marathon / Hyrox (?)"],
    tab: "ziele",
  },
  {
    id: "challenges",
    icon: "✓",
    title: "Challenges",
    subtitle: "100 Tage Gym, Protein, Wasser",
    status: "Live Link",
    detail: "Challenges starten als Gewohnheiten/Streaks und werden spaeter eigener Bereich.",
    bullets: ["100 Tage Gym", "30 Tage Wasser", "10000 Schritte (?)"],
    tab: "gewohnheiten",
  },
  {
    id: "biometrics",
    icon: "◇",
    title: "Biometrics",
    subtitle: "Koerperdaten und Progress",
    status: "Mockup",
    detail: "Gewicht live, KFA/Muskelmasse/Umfang/Fotos spaeter nur bewusst und privat.",
    bullets: ["Gewicht", "Umfang spaeter (?)", "Progress Fotos spaeter (?)"],
    tab: "gesundheit",
  },
  {
    id: "coach",
    icon: "AI",
    title: "AI Coach",
    subtitle: "Trainer mit RED Council Verbindung",
    status: "Live Link",
    detail: "Der Coach nutzt RED AI. Health-Daten werden nur nach klarer Zustimmung an externe KI gegeben.",
    bullets: ["Motivation", "Tagesplan", "Recovery-Hinweis"],
    tab: "redai",
  },
  {
    id: "knowledge",
    icon: "□",
    title: "Knowledge",
    subtitle: "Health Wissen im Brain",
    status: "Live Link",
    detail: "Notizen, Rezepte, Trainingswissen und Regeln koennen ins Knowledge Brain.",
    bullets: ["Wikilinks", "Templates", "Quellen"],
    tab: "wissen",
  },
  {
    id: "settings",
    icon: "⚙",
    title: "Settings",
    subtitle: "Datenschutz und Ziele",
    status: "Live Link",
    detail: "Health OS respektiert Datenschutz. Keine Uploads oder externe Analyse ohne Zustimmung.",
    bullets: ["Datenschutz", "Ziele", "Safe Mode"],
    tab: "settings",
  },
];

export function DocumentsSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const docs = db.dokumente ?? [];
  const tagged = docs.filter((doc) => doc.tags.length > 0).length;
  const latest = [...docs].sort((a, b) => b.datum.localeCompare(a.datum)).slice(0, 4);

  return (
    <WowOverview
      eyebrow="DOCUMENTS SPACE" title="File Desk" accent="#a3a3a3"
      subtitle="PDFs, Rechnungen, Verträge und Scans — lokal, getaggt und mit deinem Brain verknüpfbar."
      onNavigate={(t) => onNavigate(t as TabId)}
      actions={[
        { label: "Dokumente öffnen", tab: "dokumente", primary: true },
        { label: "Mit Brain verknüpfen", tab: "wissen" },
      ]}
      stats={[
        { label: "Dokumente", value: `${docs.length}`, detail: "gespeicherte Dateien", accent: "#a3a3a3", ico: "📄", tab: "dokumente" },
        { label: "Getaggt", value: `${tagged}`, detail: "mit Tags organisiert", accent: "#7dd3fc", ico: "🏷️", tab: "dokumente" },
        { label: "Speicher", value: `${Math.round(docs.reduce((sum, doc) => sum + doc.size, 0) / 1024)} KB`, detail: "lokal erfasst", accent: "#a78bfa", ico: "💾" },
      ]}
    >
      <div style={{ marginTop: 20 }}>
        <WowListe title="Letzte Dokumente" icon="🗂" onNavigate={(t) => onNavigate(t as TabId)}
          rows={latest.map((doc) => ({ main: doc.name, sub: `${doc.mime || "Datei"} · ${fmtDate(doc.datum.slice(0, 10))}`, tab: "dokumente" as TabId }))} />
      </div>
    </WowOverview>
  );
}

export function ProjectsSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const activeGoals = db.ziele.filter((goal) => !goal.done);
  const doneGoals = db.ziele.filter((goal) => goal.done);
  const upcoming = db.kalender.filter((event) => event.date >= iso(new Date())).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);

  return (
    <WowOverview
      eyebrow="PROJECTS SPACE" title="Build System" accent="#7dd3fc"
      subtitle="Ziele, Kalender und Baustelle — deine Vorhaben in Meilensteinen und Terminen."
      onNavigate={(t) => onNavigate(t as TabId)}
      actions={[
        { label: "Ziele öffnen", tab: "ziele", primary: true },
        { label: "Kalender", tab: "kalender" },
        { label: "Baustelle", tab: "baustelle" },
      ]}
      stats={[
        { label: "Aktive Ziele", value: `${activeGoals.length}`, detail: "offene Vorhaben", accent: "#7dd3fc", ico: "🎯", tab: "ziele" },
        { label: "Erledigt", value: `${doneGoals.length}`, detail: "abgeschlossene Ziele", accent: "#34d399", ico: "✅", tab: "ziele" },
        { label: "Termine", value: `${upcoming.length}`, detail: "nächste Einträge", accent: "#f0abfc", ico: "📅", tab: "kalender" },
      ]}
    >
      <div className="wow-grid cols-2 wow-scene" style={{ marginTop: 20 }}>
        <WowListe title="Projekt-Fokus" icon="🎯" onNavigate={(t) => onNavigate(t as TabId)}
          rows={activeGoals.slice(0, 4).map((g) => ({ main: g.txt, sub: `${g.kat || "Projekt"} · ${g.pct}%`, tab: "ziele" as TabId }))} />
        <WowListe title="Nächste Termine" icon="📅" onNavigate={(t) => onNavigate(t as TabId)}
          rows={upcoming.map((e) => ({ main: e.title, sub: `${fmtDate(e.date)}${e.time ? ` · ${e.time}` : ""}`, tab: "kalender" as TabId }))} />
      </div>
    </WowOverview>
  );
}

export function HealthSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const [selectedId, setSelectedId] = useState("dashboard");
  const waterToday = db.gesundheit.wasser.find((entry) => entry.date === iso(new Date()))?.ml ?? 0;
  const lastWeight = [...db.gesundheit.gewicht].sort((a, b) => b.date.localeCompare(a.date))[0];
  const lastSleep = [...db.gesundheit.schlaf].sort((a, b) => b.date.localeCompare(a.date))[0];
  const habitsDone = db.gewohnheiten.filter((habit) => habit.checks.includes(iso(new Date()))).length;
  const offeneHabits = db.gewohnheiten.filter((habit) => !habit.checks.includes(iso(new Date())));
  const selected = HEALTH_MODULES.find((module) => module.id === selectedId) ?? HEALTH_MODULES[0];
  const waterScore = Math.min(100, Math.round((waterToday / 3000) * 100));
  const habitScore = db.gewohnheiten.length ? Math.round((habitsDone / db.gewohnheiten.length) * 100) : 70;
  const sleepScore = lastSleep ? Math.min(100, Math.max(30, Math.round((lastSleep.qual / 5) * 100))) : 68;
  const todayScore = Math.round((waterScore + habitScore + sleepScore) / 3);
  const recoveryMode = todayScore >= 82 ? "Normal bis intensiv" : todayScore >= 62 ? "Leicht bis normal" : "Pause oder leicht";
  const sleepLabel = lastSleep ? `${lastSleep.einH}h ${String(lastSleep.einM).padStart(2, "0")}min` : "Offen";

  return (
    <div className="wow-view health-os-space">
      <AuroraBackground accent="#34d399" />
      <section className="health-os-hero">
        <div>
          <p className="red-kicker">RED Health OS</p>
          <h1>Dein Koerper als Betriebssystem.</h1>
          <p>
            Health, Sport, Ernaehrung, Schlaf und Recovery in einem Space. RED organisiert,
            motiviert und zeigt Trends - ohne medizinische Diagnose.
          </p>
          <div className="red-command-row">
            <RedButton tone="primary" onClick={() => setSelectedId("briefing")}>Daily Briefing</RedButton>
            <RedButton onClick={() => setSelectedId("gym")}>Gym</RedButton>
            <RedButton onClick={() => setSelectedId("nutrition")}>Nutrition</RedButton>
            <RedButton onClick={() => setSelectedId("coach")}>AI Coach</RedButton>
          </div>
        </div>
        <div className="health-score-card">
          <span>Today's Score</span>
          <strong>{todayScore}</strong>
          <small>Recovery: {recoveryMode}</small>
          <div className="health-ring-row">
            <i style={{ "--ring": `${habitScore}%` } as CSSProperties}><b>{habitScore}</b><small>Training</small></i>
            <i style={{ "--ring": `${waterScore}%` } as CSSProperties}><b>{waterScore}</b><small>Wasser</small></i>
            <i style={{ "--ring": `${sleepScore}%` } as CSSProperties}><b>{sleepScore}</b><small>Schlaf</small></i>
          </div>
        </div>
      </section>

      <div className="wow-grid cols-3 wow-scene" style={{ margin: "18px 0" }}>
        {[
          { label: "Wasser heute", value: `${waterToday} ml`, detail: "Ziel: 3000 ml", accent: "#38bdf8", ico: "💧", tab: "gesundheit" as TabId },
          { label: "Gewicht", value: lastWeight ? `${lastWeight.kg} kg` : "Offen", detail: lastWeight ? fmtDate(lastWeight.date) : "noch kein Eintrag", accent: "#34d399", ico: "⚖️", tab: "gesundheit" as TabId },
          { label: "Schlaf", value: sleepLabel, detail: lastSleep ? `Qualität ${lastSleep.qual}/5` : "noch kein Eintrag", accent: "#a78bfa", ico: "😴", tab: "gesundheit" as TabId },
        ].map((s) => (
          <TiltCard key={s.label} className="wow-stat" style={{ ["--wow-card-accent" as string]: s.accent } as CSSProperties} onClick={() => onNavigate(s.tab)}>
            <span className="wow-stat-spark" aria-hidden="true">{s.ico}</span>
            <span className="wow-stat-label" style={{ color: s.accent }}>{s.label}</span>
            <span className="wow-stat-value" style={{ ["--wow-card-accent" as string]: s.accent } as CSSProperties}>{s.value}</span>
            <span className="wow-stat-detail">{s.detail}</span>
          </TiltCard>
        ))}
      </div>

      <div className="health-os-grid">
        {HEALTH_MODULES.map((module) => (
          <button
            key={module.id}
            className={`health-module-card ${selected.id === module.id ? "active" : ""}`}
            onClick={() => setSelectedId(module.id)}
          >
            <span>{module.icon}</span>
            <strong>{module.title}</strong>
            <small>{module.subtitle}</small>
            <em>{module.status}</em>
          </button>
        ))}
      </div>

      <div className="red-grid red-grid-main health-os-main">
        <RedPanel eyebrow="Selected Area" title={selected.title}>
          <p className="red-muted">{selected.detail}</p>
          <div className="health-detail-list">
            {selected.bullets.map((bullet) => <span key={bullet}>{bullet}</span>)}
          </div>
          <div className="red-command-row">
            {selected.tab ? (
              <RedButton tone="primary" onClick={() => onNavigate(selected.tab!)}>Bereich oeffnen</RedButton>
            ) : (
              <RedButton tone="primary" onClick={() => setSelectedId("coach")}>Mit AI Coach planen</RedButton>
            )}
            <RedButton onClick={() => onNavigate("gesundheit")}>Health Daten</RedButton>
          </div>
        </RedPanel>

        <RedPanel eyebrow="Daily Briefing" title="Heute">
          <div className="red-goal-list">
            <div><span>01</span><p>Wasser: {waterToday} ml von 3000 ml.</p></div>
            <div><span>02</span><p>Schlaf: {lastSleep ? `${sleepLabel}, Qualitaet ${lastSleep.qual}/5.` : "Noch nicht erfasst."}</p></div>
            <div><span>03</span><p>Empfehlung: {recoveryMode}. Health-Daten bleiben privat.</p></div>
          </div>
        </RedPanel>

        <RedPanel eyebrow="Heute offen" title="Mission">
          {offeneHabits.length ? (
            offeneHabits.slice(0, 4).map((habit) => (
              <button key={habit.id} className="red-list-row" onClick={() => onNavigate("gewohnheiten")}>
                <span>{habit.ico || "✓"}</span>
                <strong>{habit.name}</strong>
              </button>
            ))
          ) : (
            <p className="red-muted">Alle Gewohnheiten fuer heute erledigt.</p>
          )}
          <div className="red-command-row">
            <RedButton onClick={() => onNavigate("gewohnheiten")}>Challenges</RedButton>
            <RedButton onClick={() => onNavigate("tagebuch")}>Mood / Stress</RedButton>
          </div>
        </RedPanel>
      </div>
    </div>
  );
}

export function AlltagSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const offeneEinkaeufe = db.einkaufsliste.filter((item) => !item.done).length;
  const anstehend = db.erinnerungen.filter((erinnerung) => !erinnerung.erledigt).length;
  const module = [
    { tab: "einkaufsliste" as TabId, label: "Einkaufsliste", detail: `${offeneEinkaeufe} offen` },
    { tab: "erinnerungen" as TabId, label: "Erinnerungen", detail: `${anstehend} offen` },
    { tab: "kontakte" as TabId, label: "Kontakte", detail: `${db.kontakte.length} Einträge` },
    { tab: "rezepte" as TabId, label: "Rezepte", detail: `${db.rezepte.length} gespeichert` },
    { tab: "buecher" as TabId, label: "Bücher", detail: `${db.buecher.length} erfasst` },
    { tab: "auto" as TabId, label: "Auto", detail: `${db.autoTracking.eintraege.length} Einträge` },
    { tab: "notfall" as TabId, label: "Notfall", detail: `${db.notfallKontakte.length} Kontakte` },
  ];

  return (
    <WowOverview
      eyebrow="ALLTAG SPACE" title="Daily Life" accent="#fbbf24"
      subtitle="Einkauf, Erinnerungen, Kontakte, Rezepte, Bücher, Auto und Notfall — dein Alltag an einem Ort."
      onNavigate={(t) => onNavigate(t as TabId)}
      actions={[
        { label: "Einkaufsliste", tab: "einkaufsliste", primary: true },
        { label: "Erinnerungen", tab: "erinnerungen" },
        { label: "Kontakte", tab: "kontakte" },
      ]}
      stats={[
        { label: "Einkaufsliste", value: `${offeneEinkaeufe}`, detail: "offene Artikel", accent: "#fbbf24", ico: "🛒", tab: "einkaufsliste" },
        { label: "Erinnerungen", value: `${anstehend}`, detail: "anstehend", accent: "#f0abfc", ico: "🔔", tab: "erinnerungen" },
        { label: "Kontakte", value: `${db.kontakte.length}`, detail: "gespeichert", accent: "#7dd3fc", ico: "👥", tab: "kontakte" },
      ]}
    >
      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🧩 Alle Module</h3>
      <div className="wow-grid cols-3 wow-scene">
        {module.map((item) => (
          <TiltCard key={item.tab} className="wow-space-card" onClick={() => onNavigate(item.tab)}>
            <strong>{item.label}</strong>
            <small>{item.detail}</small>
          </TiltCard>
        ))}
      </div>
    </WowOverview>
  );
}
