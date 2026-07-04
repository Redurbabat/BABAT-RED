import { useState, type CSSProperties } from "react";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { RedButton, RedPanel } from "../components/red-os/RedOsUi";
import { MotionCard } from "../components/motion/MotionShell";
import type { TabId } from "./redOsSpaces";

type SpaceDashboardProps = {
  onNavigate: (tab: TabId) => void;
};

function StatCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <MotionCard className="red-stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </MotionCard>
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
    <div className="red-space-overview">
      <div className="red-section-heading">
        <span>Documents Space</span>
        <strong>File desk</strong>
      </div>
      <div className="red-grid red-grid-three">
        <StatCard label="Dokumente" value={`${docs.length}`} detail="gespeicherte Dateien" />
        <StatCard label="Getaggt" value={`${tagged}`} detail="mit Tags organisiert" />
        <StatCard label="Speicher" value={`${Math.round(docs.reduce((sum, doc) => sum + doc.size, 0) / 1024)} KB`} detail="lokal erfasst" />
      </div>
      <div className="red-grid red-grid-main">
        <RedPanel eyebrow="Letzte Dokumente">
          {latest.length ? latest.map((doc) => (
            <button key={doc.id} className="red-list-row" onClick={() => onNavigate("dokumente")}>
              <span>{doc.mime || "Datei"} · {fmtDate(doc.datum.slice(0, 10))}</span>
              <strong>{doc.name}</strong>
            </button>
          )) : <p className="red-muted">Noch keine Dokumente gespeichert.</p>}
        </RedPanel>
        <RedPanel eyebrow="Quick Actions">
          <div className="red-command-row">
            <RedButton tone="primary" onClick={() => onNavigate("dokumente")}>Dokumente öffnen</RedButton>
            <RedButton onClick={() => onNavigate("wissen")}>Mit Brain verknüpfen</RedButton>
          </div>
        </RedPanel>
      </div>
    </div>
  );
}

export function ProjectsSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const activeGoals = db.ziele.filter((goal) => !goal.done);
  const doneGoals = db.ziele.filter((goal) => goal.done);
  const upcoming = db.kalender.filter((event) => event.date >= iso(new Date())).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);

  return (
    <div className="red-space-overview">
      <div className="red-section-heading">
        <span>Projects Space</span>
        <strong>Build system</strong>
      </div>
      <div className="red-grid red-grid-three">
        <StatCard label="Aktive Ziele" value={`${activeGoals.length}`} detail="offene Vorhaben" />
        <StatCard label="Erledigt" value={`${doneGoals.length}`} detail="abgeschlossene Ziele" />
        <StatCard label="Termine" value={`${upcoming.length}`} detail="nächste Einträge" />
      </div>
      <div className="red-grid red-grid-main">
        <RedPanel eyebrow="Projekt-Fokus">
          {activeGoals.slice(0, 4).length ? activeGoals.slice(0, 4).map((goal) => (
            <button key={goal.id} className="red-list-row" onClick={() => onNavigate("ziele")}>
              <span>{goal.kat || "Projekt"} · {goal.pct}%</span>
              <strong>{goal.txt}</strong>
            </button>
          )) : <p className="red-muted">Keine aktiven Ziele erfasst.</p>}
        </RedPanel>
        <RedPanel eyebrow="Termine">
          {upcoming.length ? upcoming.map((event) => (
            <button key={event.id} className="red-list-row" onClick={() => onNavigate("kalender")}>
              <span>{fmtDate(event.date)} {event.time ? `· ${event.time}` : ""}</span>
              <strong>{event.title}</strong>
            </button>
          )) : <p className="red-muted">Keine kommenden Termine.</p>}
        </RedPanel>
        <RedPanel eyebrow="Quick Actions">
          <div className="red-command-row">
            <RedButton tone="primary" onClick={() => onNavigate("ziele")}>Ziele öffnen</RedButton>
            <RedButton onClick={() => onNavigate("kalender")}>Kalender</RedButton>
            <RedButton onClick={() => onNavigate("baustelle")}>Baustelle</RedButton>
          </div>
        </RedPanel>
      </div>
    </div>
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
    <div className="red-space-overview health-os-space">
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

      <div className="red-grid red-grid-three">
        <StatCard label="Wasser heute" value={`${waterToday} ml`} detail="Ziel: 3000 ml" />
        <StatCard label="Gewicht" value={lastWeight ? `${lastWeight.kg} kg` : "Offen"} detail={lastWeight ? fmtDate(lastWeight.date) : "noch kein Eintrag"} />
        <StatCard label="Schlaf" value={sleepLabel} detail={lastSleep ? `Qualitaet ${lastSleep.qual}/5` : "noch kein Eintrag"} />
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
    <div className="red-space-overview">
      <div className="red-section-heading">
        <span>Alltag Space</span>
        <strong>Daily life</strong>
      </div>
      <div className="red-grid red-grid-three">
        <StatCard label="Einkaufsliste" value={`${offeneEinkaeufe}`} detail="offene Artikel" />
        <StatCard label="Erinnerungen" value={`${anstehend}`} detail="anstehend" />
        <StatCard label="Kontakte" value={`${db.kontakte.length}`} detail="gespeichert" />
      </div>
      <RedPanel eyebrow="Module">
        {module.map((item) => (
          <button key={item.tab} className="red-list-row" onClick={() => onNavigate(item.tab)}>
            <span>{item.detail}</span>
            <strong>{item.label}</strong>
          </button>
        ))}
      </RedPanel>
    </div>
  );
}
