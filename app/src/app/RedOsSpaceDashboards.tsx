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
  const waterToday = db.gesundheit.wasser.find((entry) => entry.date === iso(new Date()))?.ml ?? 0;
  const lastWeight = [...db.gesundheit.gewicht].sort((a, b) => b.date.localeCompare(a.date))[0];
  const habitsDone = db.gewohnheiten.filter((habit) => habit.checks.includes(iso(new Date()))).length;
  const offeneHabits = db.gewohnheiten.filter((habit) => !habit.checks.includes(iso(new Date())));

  return (
    <div className="red-space-overview">
      <div className="red-section-heading">
        <span>Health Space</span>
        <strong>Body metrics</strong>
      </div>
      <div className="red-grid red-grid-three">
        <StatCard label="Wasser heute" value={`${waterToday} ml`} detail="aktueller Tagesstand" />
        <StatCard label="Gewicht" value={lastWeight ? `${lastWeight.kg} kg` : "Offen"} detail={lastWeight ? fmtDate(lastWeight.date) : "noch kein Eintrag"} />
        <StatCard label="Habits" value={`${habitsDone}/${db.gewohnheiten.length}`} detail="heute erledigt" />
      </div>
      <div className="red-grid red-grid-main">
        <RedPanel eyebrow="Heute offen">
          {offeneHabits.length ? (
            offeneHabits.slice(0, 4).map((habit) => (
              <button key={habit.id} className="red-list-row" onClick={() => onNavigate("gewohnheiten")}>
                <span>{habit.ico || "✓"}</span>
                <strong>{habit.name}</strong>
              </button>
            ))
          ) : (
            <p className="red-muted">Alle Gewohnheiten für heute erledigt. ✓</p>
          )}
        </RedPanel>
        <RedPanel eyebrow="Quick Actions">
          <div className="red-command-row">
            <RedButton tone="primary" onClick={() => onNavigate("gesundheit")}>Gesundheit</RedButton>
            <RedButton onClick={() => onNavigate("gewohnheiten")}>Gewohnheiten</RedButton>
            <RedButton onClick={() => onNavigate("tagebuch")}>Tagebuch</RedButton>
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
