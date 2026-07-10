import { useState, type CSSProperties } from "react";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { RedButton, RedPanel } from "../components/red-os/RedOsUi";
import { AuroraBackground } from "../components/wow/AuroraBackground";
import { TiltCard } from "../components/wow/TiltCard";
import { WowOverview } from "../components/wow/WowOverview";
import { berechneHealthOs } from "../apps/health/gesundheit/services/HealthOsService";
import { leseReisen } from "../apps/home/reisen/services/ReisenService";
import { langeNichtGemeldet } from "../apps/projects/kontakte/services/KontakteService";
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
  const stand = berechneHealthOs(db);
  const { todayScore, waterScore, habitScore, sleepScore, recoveryMode, waterToday, briefing, karten } = stand;
  const [selectedId, setSelectedId] = useState(karten[0]?.id ?? "hydration");
  const selected = karten.find((k) => k.id === selectedId) ?? karten[0];
  const offeneHabits = (db.gewohnheiten || []).filter((habit) => !(habit.checks || []).includes(iso(new Date())));

  return (
    <div className="wow-view health-os-space">
      <AuroraBackground accent="#34d399" />
      <section className="health-os-hero">
        <div>
          <p className="red-kicker">RED Health OS</p>
          <h1>Dein Körper als Betriebssystem.</h1>
          <p>
            Health, Schlaf, Hydration, Gewohnheiten und Recovery in einem Space — alle Werte
            aus deinen echten Daten. RED organisiert und zeigt Trends, ohne medizinische Diagnose.
          </p>
          <div className="red-command-row">
            <RedButton tone="primary" onClick={() => onNavigate("gesundheit")}>Health-Daten</RedButton>
            <RedButton onClick={() => onNavigate("gewohnheiten")}>Challenges</RedButton>
            <RedButton onClick={() => onNavigate("redai")}>AI Coach</RedButton>
          </div>
        </div>
        <div className="health-score-card">
          <span>Today's Score</span>
          <strong>{todayScore}</strong>
          <small>Recovery: {recoveryMode}</small>
          <div className="health-ring-row">
            <i style={{ "--ring": `${habitScore}%` } as CSSProperties}><b>{habitScore}</b><small>Gewohnheiten</small></i>
            <i style={{ "--ring": `${waterScore}%` } as CSSProperties}><b>{waterScore}</b><small>Wasser</small></i>
            <i style={{ "--ring": `${sleepScore}%` } as CSSProperties}><b>{sleepScore}</b><small>Schlaf</small></i>
          </div>
        </div>
      </section>

      <div className="health-os-grid">
        {karten.map((karte) => (
          <button
            key={karte.id}
            className={`health-module-card ${selected?.id === karte.id ? "active" : ""}`}
            onClick={() => setSelectedId(karte.id)}
          >
            <span>{karte.icon}</span>
            <strong>{karte.title}</strong>
            <small>{karte.wert}</small>
            <em>{karte.subtitle}</em>
          </button>
        ))}
      </div>

      <div className="red-grid red-grid-main health-os-main">
        <RedPanel eyebrow={selected?.subtitle ?? "Bereich"} title={selected?.title ?? "Health"}>
          <p className="red-muted">{selected?.detail}</p>
          <div className="health-detail-list">
            {(selected?.bullets ?? []).map((bullet) => <span key={bullet}>{bullet}</span>)}
          </div>
          <div className="red-command-row">
            <RedButton tone="primary" onClick={() => selected && onNavigate(selected.tab)}>Bereich öffnen</RedButton>
            <RedButton onClick={() => onNavigate("gesundheit")}>Health-Daten</RedButton>
          </div>
        </RedPanel>

        <RedPanel eyebrow="Daily Briefing" title="Heute">
          <div className="red-goal-list">
            {briefing.map((zeile, i) => (
              <div key={i}><span>{String(i + 1).padStart(2, "0")}</span><p>{zeile}</p></div>
            ))}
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
            <p className="red-muted">Alle Gewohnheiten für heute erledigt.</p>
          )}
          <div className="red-command-row">
            <RedButton onClick={() => onNavigate("gewohnheiten")}>Challenges</RedButton>
            <RedButton onClick={() => onNavigate("tagebuch")}>Mood / Stress</RedButton>
          </div>
        </RedPanel>
      </div>
      <p className="red-muted" style={{ marginTop: 14, fontSize: 13 }}>
        Wasser heute: {waterToday} ml. Alle Werte lokal berechnet — keine Diagnose, keine Uploads ohne Zustimmung.
      </p>
    </div>
  );
}

export function AlltagSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const offeneEinkaeufe = db.einkaufsliste.filter((item) => !item.done).length;
  const anstehend = db.erinnerungen.filter((erinnerung) => !erinnerung.erledigt).length;

  // „Was steht an"-Sammelkarte (500er #350): über alle Alltagsmodule, rein abgeleitet
  const jetzt = Date.now();
  const erinnerungenFaellig = db.erinnerungen.filter((e) => !e.erledigt && e.zeit <= jetzt).length;
  const materialOffen = (db.baustellenMaterial || []).filter((m) => !m.erledigt).length;
  const naechsteReise = leseReisen(db)
    .filter((r) => r.von && r.von >= iso(new Date()))
    .sort((a, b) => a.von.localeCompare(b.von))[0];
  const meldeKontakte = langeNichtGemeldet(db.kontakte).length;
  const stehtAn: { ico: string; text: string; tab: TabId }[] = [
    ...(offeneEinkaeufe > 0 ? [{ ico: "🛒", text: `${offeneEinkaeufe} Artikel auf der Einkaufsliste`, tab: "einkaufsliste" as TabId }] : []),
    ...(erinnerungenFaellig > 0 ? [{ ico: "🔔", text: `${erinnerungenFaellig} Erinnerung${erinnerungenFaellig === 1 ? "" : "en"} fällig`, tab: "erinnerungen" as TabId }] : []),
    ...(materialOffen > 0 ? [{ ico: "🧱", text: `${materialOffen} Material-Posten für die Baustelle offen`, tab: "baustelle" as TabId }] : []),
    ...(naechsteReise ? [{ ico: "✈️", text: `${naechsteReise.titel} in ${Math.max(0, Math.round((Date.parse(naechsteReise.von) - jetzt) / 86400000))} Tagen`, tab: "reisen" as TabId }] : []),
    ...(meldeKontakte > 0 ? [{ ico: "👋", text: `${meldeKontakte} Kontakt${meldeKontakte === 1 ? "" : "e"} lange nichts gehört`, tab: "kontakte" as TabId }] : []),
  ];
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
      {stehtAn.length > 0 && (
        <>
          <h3 className="wow-section-title" style={{ marginTop: 24 }}>📌 Was steht an</h3>
          <TiltCard intensity={6} glow={false}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }} data-e2e="steht-an">
              {stehtAn.map((p) => (
                <button key={p.text} onClick={() => onNavigate(p.tab)}
                  style={{ display: "flex", gap: 8, alignItems: "center", background: "none", border: "none", cursor: "pointer", textAlign: "left", color: "inherit", fontSize: 13, padding: "4px 0" }}>
                  <span>{p.ico}</span><span>{p.text}</span><span style={{ marginLeft: "auto", opacity: 0.5 }}>›</span>
                </button>
              ))}
            </div>
          </TiltCard>
        </>
      )}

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
