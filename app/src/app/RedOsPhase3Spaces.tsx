import type React from "react";
import { AGENTS } from "../features/agenten/data/agents";
import { EL_THEMEN, EL_VORSCHRIFTEN } from "../features/elektriker/data/elektrikerData";
import { elDB, statistik as elektrikerStatistik, tippDesTages } from "../features/elektriker/services/ElektrikerService";
import { fachSchnitt, gradeColor, neededGrade, zeugnisText } from "../features/schule/services/SchuleService";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { MotionCard } from "../components/motion/MotionShell";
import { RedBadge, RedButton, RedPanel } from "../components/red-os/RedOsUi";
import type { TabId } from "./redOsSpaces";

type MissionProps = {
  onNavigate: (tab: TabId) => void;
};

function pct(value: number, max: number) {
  if (!max) return 0;
  return Math.max(0, Math.min(100, Math.round((value / max) * 100)));
}

function StatTile({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string;
  detail: string;
  accent?: string;
}) {
  return (
    <MotionCard className="red-stat-card phase3-stat" style={{ "--phase-accent": accent } as React.CSSProperties}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </MotionCard>
  );
}

function ProgressBar({ value, accent }: { value: number; accent?: string }) {
  return (
    <span className="phase3-progress" aria-label={`${value}%`}>
      <i style={{ width: `${value}%`, background: accent }} />
    </span>
  );
}

export function LearningMissionControl({ onNavigate }: MissionProps) {
  const [db] = useDB();
  const electricDb = elDB(db);
  const electric = elektrikerStatistik(electricDb);
  const today = iso(new Date());
  const openHomework = db.hausaufgaben.filter((task) => !task.done).slice(0, 4);
  const upcomingExams = db.pruefungen
    .filter((exam) => exam.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);
  const subjects = db.faecher.map((fach) => ({
    fach,
    avg: fachSchnitt(fach),
    target: parseFloat(fach.zeugnisziel || fach.wunschnote || "6"),
  }));
  const avg = subjects.length ? subjects.reduce((sum, item) => sum + item.avg, 0) / subjects.length : 0;
  const weakSubjects = [...subjects]
    .filter((item) => item.avg > 0)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 3);
  const nextTopics = EL_THEMEN.filter((topic) => !electricDb.fortschritt?.[topic.id]).slice(0, 5);
  const learnedPct = pct(electric.themenGelernt, electric.themenGesamt);

  return (
    <div className="red-space-overview phase3-space learning-space">
      <div className="electric-lines" aria-hidden="true" />
      <section className="phase3-hero phase3-learning-hero">
        <div>
          <p className="red-kicker">Learning Mission Control</p>
          <h1>Note 6 wird als System gebaut.</h1>
          <p>
            Schule, Elektrotechnik, Pruefungen und Wiederholung laufen hier zusammen. Keine Spielerei:
            sehen, was offen ist, was schwach ist und was als naechstes gelernt wird.
          </p>
        </div>
        <div className="phase3-orbital-readout">
          <span>GRADE TARGET</span>
          <strong>{avg ? avg.toFixed(2) : "6.00"}</strong>
          <small>{subjects.length ? "aktueller Schnitt" : "noch keine Noten erfasst"}</small>
          <ProgressBar value={avg ? pct(avg, 6) : 100} accent="#67e8f9" />
        </div>
      </section>

      <div className="red-grid red-grid-four">
        <StatTile label="Notenziel" value="6" detail="Schweizer Zielsystem" accent="#67e8f9" />
        <StatTile label="Elektro-Pfad" value={`${electric.themenGelernt}/${electric.themenGesamt}`} detail={`${learnedPct}% Themen gelernt`} accent="#22d3ee" />
        <StatTile label="XP / Streak" value={`${electricDb.xp || 0} XP`} detail={`${electric.streak} Tage Streak`} accent="#34d399" />
        <StatTile label="Pruefungen" value={`${upcomingExams.length}`} detail="naechste Termine" accent="#e8b339" />
      </div>

      <div className="phase3-command-grid">
        <RedPanel eyebrow="Faecher Cockpit" title="Richtung Note 6">
          <div className="phase3-list">
            {subjects.length ? (
              subjects.slice(0, 5).map(({ fach, avg: fachAvg, target }) => {
                const needed = neededGrade(fach, target || 6, 1);
                return (
                  <button key={fach.id} className="phase3-row" onClick={() => onNavigate("schule")}>
                    <span style={{ background: fach.color }} />
                    <strong>{fach.name}</strong>
                    <small>{fachAvg ? `${fachAvg.toFixed(2)} aktuell` : "noch keine Note"} · {needed && needed <= 6 && needed >= 1 ? `naechste ${needed.toFixed(2)}` : zeugnisText(fach) || "Ziel erfassen"}</small>
                  </button>
                );
              })
            ) : (
              <p className="red-muted">Noch keine Faecher erfasst. Starte mit Schule, dann kann RED echte Ziele berechnen.</p>
            )}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Elektriker Skill Tree" title="Naechste Module">
          <div className="phase3-skill-grid">
            {nextTopics.length ? nextTopics.map((topic) => (
              <button key={topic.id} className="phase3-skill" onClick={() => onNavigate("elektriker")}>
                <span style={{ color: topic.farbe }}>{topic.ico}</span>
                <strong>{topic.titel}</strong>
                <small>{topic.formeln[0]}</small>
              </button>
            )) : <p className="red-muted">Alle Kernmodule sind markiert. Jetzt Pruefungsmodus vertiefen.</p>}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Pruefungsmodus" title="Naechster Druckpunkt">
          <div className="phase3-list">
            {upcomingExams.length ? upcomingExams.map((exam) => {
              const fach = db.faecher.find((item) => item.id === exam.fachId);
              return (
                <button key={exam.id} className="phase3-row" onClick={() => onNavigate("schule")}>
                  <span style={{ background: fach?.color || "#67e8f9" }} />
                  <strong>{exam.titel}</strong>
                  <small>{fach?.name || "Fach"} · {fmtDate(exam.date)} · Gewicht {exam.gew}</small>
                </button>
              );
            }) : <p className="red-muted">Keine kommenden Pruefungen. Nutze das als Vorteil: jetzt Wiederholung planen.</p>}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Schwaechenanalyse" title="Was RED zuerst trainieren wuerde">
          <div className="phase3-list">
            {electric.topFehler.length ? electric.topFehler.map(([topic, count]) => (
              <button key={topic} className="phase3-row warning" onClick={() => onNavigate("elektriker")}>
                <span />
                <strong>{topic}</strong>
                <small>{count} Fehler · erneut erklaeren lassen</small>
              </button>
            )) : weakSubjects.length ? weakSubjects.map(({ fach, avg: fachAvg }) => (
              <button key={fach.id} className="phase3-row warning" onClick={() => onNavigate("schule")}>
                <span style={{ background: gradeColor(fachAvg) }} />
                <strong>{fach.name}</strong>
                <small>{fachAvg.toFixed(2)} · zuerst stabilisieren</small>
              </button>
            )) : <p className="red-muted">Noch keine klaren Schwaechen. Sobald Noten oder Quizfehler da sind, priorisiert RED automatisch.</p>}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Heute" title="Lernroute">
          <div className="red-goal-list">
            <div><span>01</span><p>20 Minuten Elektrotechnik: {nextTopics[0]?.titel || "Pruefungsfragen"}</p></div>
            <div><span>02</span><p>{openHomework[0]?.titel || "Eine offene Aufgabe oder Karteikarte abschliessen"}</p></div>
            <div><span>03</span><p>{tippDesTages()}</p></div>
          </div>
          <div className="red-command-row">
            <RedButton tone="primary" onClick={() => onNavigate("elektriker")}>Elektrotechnik</RedButton>
            <RedButton onClick={() => onNavigate("flashcards")}>Karteikarten</RedButton>
            <RedButton onClick={() => onNavigate("redai")}>KI-Lehrer</RedButton>
          </div>
        </RedPanel>

        <RedPanel eyebrow="Normen & Formeln" title="Schneller Zugriff">
          <div className="phase3-chip-cloud">
            {EL_THEMEN.slice(0, 8).map((topic) => <button key={topic.id} onClick={() => onNavigate("elektriker")}>{topic.formeln[0]}</button>)}
            {EL_VORSCHRIFTEN.slice(0, 4).map((rule) => <button key={rule.id} onClick={() => onNavigate("elektriker")}>{rule.kat}: {rule.titel}</button>)}
          </div>
        </RedPanel>
      </div>
    </div>
  );
}

export function FinanceCommandCenter({ onNavigate }: MissionProps) {
  const [db] = useDB();
  const today = iso(new Date());
  const month = today.slice(0, 7);
  const monthEntries = db.finanzen.eintraege.filter((entry) => entry.date.startsWith(month));
  const income = monthEntries.filter((entry) => entry.typ === "ein").reduce((sum, entry) => sum + entry.betrag, 0);
  const expenses = monthEntries.filter((entry) => entry.typ === "aus").reduce((sum, entry) => sum + entry.betrag, 0);
  const balance = income - expenses;
  const budget = db.finanzen.budget || 0;
  const budgetPct = budget ? pct(expenses, budget) : 0;
  const byCategory = db.finanzen.kategorien
    .map((kat) => ({
      kat,
      sum: monthEntries.filter((entry) => entry.typ === "aus" && entry.kat === kat).reduce((total, entry) => total + entry.betrag, 0),
    }))
    .filter((item) => item.sum > 0)
    .sort((a, b) => b.sum - a.sum);
  const savings = db.finanzenExtra.sparZiele ?? [];
  const debt = db.finanzenExtra.schulden ?? [];
  const investments = db.finanzenExtra.investitionen;
  const portfolioValue =
    (investments?.konten ?? []).reduce((sum, item) => sum + Number(item.betrag || 0), 0) +
    (investments?.gold ?? []).reduce((sum, item) => sum + Number(item.gramm || 0) * Number(item.aktuellerPreis || item.kaufpreis || 0), 0) +
    (investments?.aktien ?? []).reduce((sum, item) => sum + Number(item.stueck || 0) * Number(item.aktuellerPreis || item.kaufpreis || 0), 0) +
    (investments?.krypto ?? []).reduce((sum, item) => sum + Number(item.menge || 0) * Number(item.aktuellerPreis || item.kaufpreis || 0), 0);

  return (
    <div className="red-space-overview phase3-space finance-space">
      <section className="phase3-hero phase3-finance-hero">
        <div>
          <p className="red-kicker">Finance Command Center</p>
          <h1>Cashflow ohne Rauschen.</h1>
          <p>Budget, Sparziele, Portfolio und Risiko werden als Cockpit sichtbar. Das ist Analyse aus deinen Daten, keine Anlageberatung.</p>
        </div>
        <div className="phase3-orbital-readout gold">
          <span>MONTH BALANCE</span>
          <strong>{balance >= 0 ? "+" : ""}{balance.toFixed(0)} CHF</strong>
          <small>{fmtDate(`${month}-01`)} · {monthEntries.length} Buchungen</small>
          <ProgressBar value={budget ? Math.min(100, budgetPct) : pct(Math.max(balance, 0), Math.max(income, 1))} accent="#e8b339" />
        </div>
      </section>

      <div className="red-grid red-grid-four">
        <StatTile label="Einnahmen" value={`${income.toFixed(0)} CHF`} detail="aktueller Monat" accent="#34d399" />
        <StatTile label="Ausgaben" value={`${expenses.toFixed(0)} CHF`} detail={budget ? `${budgetPct}% vom Budget` : "Budget offen"} accent="#fb7185" />
        <StatTile label="Sparziele" value={`${savings.length}`} detail={`${savings.reduce((sum, item) => sum + item.aktuell, 0).toFixed(0)} CHF erreicht`} accent="#67e8f9" />
        <StatTile label="Portfolio" value={`${portfolioValue.toFixed(0)} CHF`} detail="Konten, Gold, Aktien, Krypto" accent="#e8b339" />
      </div>

      <div className="phase3-command-grid">
        <RedPanel eyebrow="Budget Radar" title="Monatliche Leitplanke">
          <div className="phase3-meter">
            <ProgressBar value={budget ? Math.min(100, budgetPct) : 0} accent={budgetPct > 90 ? "#fb7185" : "#e8b339"} />
            <span>{budget ? `${expenses.toFixed(0)} / ${budget.toFixed(0)} CHF` : "Budget noch nicht gesetzt"}</span>
          </div>
          <div className="red-command-row">
            <RedButton tone="primary" onClick={() => onNavigate("finanzen")}>Eintraege</RedButton>
            <RedButton onClick={() => onNavigate("statistik")}>Statistik</RedButton>
          </div>
        </RedPanel>

        <RedPanel eyebrow="Top Kategorien" title="Wo Geld hingeht">
          <div className="phase3-list">
            {byCategory.length ? byCategory.slice(0, 5).map((item) => (
              <button key={item.kat} className="phase3-row" onClick={() => onNavigate("finanzen")}>
                <span />
                <strong>{item.kat}</strong>
                <small>{item.sum.toFixed(0)} CHF · {expenses ? pct(item.sum, expenses) : 0}% der Ausgaben</small>
              </button>
            )) : <p className="red-muted">Noch keine Ausgaben in diesem Monat.</p>}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Sparziele" title="Fortschritt">
          <div className="phase3-list">
            {savings.length ? savings.slice(0, 4).map((goal) => (
              <button key={goal.id} className="phase3-row" onClick={() => onNavigate("finanzen")}>
                <span />
                <strong>{goal.name}</strong>
                <small>{goal.aktuell.toFixed(0)} / {goal.ziel.toFixed(0)} CHF</small>
                <ProgressBar value={pct(goal.aktuell, goal.ziel)} accent="#67e8f9" />
              </button>
            )) : <p className="red-muted">Keine Sparziele erfasst. Ein Sparziel macht Finance sofort klarer.</p>}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Portfolio Lab" title="Sichere Uebersicht">
          <div className="phase3-portfolio-grid">
            <span>Konten <strong>{(investments?.konten ?? []).length}</strong></span>
            <span>Gold <strong>{(investments?.gold ?? []).length}</strong></span>
            <span>Aktien <strong>{(investments?.aktien ?? []).length}</strong></span>
            <span>Krypto <strong>{(investments?.krypto ?? []).length}</strong></span>
          </div>
          <p className="red-muted">RED zeigt hier nur Struktur und Werte aus deinen Eintraegen. Keine automatische Empfehlung.</p>
        </RedPanel>

        <RedPanel eyebrow="AI Analysis" title="Was RED jetzt pruefen wuerde">
          <div className="red-goal-list">
            <div><span>01</span><p>{balance >= 0 ? "Positive Monatsbilanz halten." : "Ausgabenbremse fuer den Restmonat setzen."}</p></div>
            <div><span>02</span><p>{byCategory[0] ? `Kategorie ${byCategory[0].kat} genauer anschauen.` : "Erste Kategorien sauber erfassen."}</p></div>
            <div><span>03</span><p>{debt.length ? "Offene Schulden sichtbar priorisieren." : "Sparziel oder Notgroschen definieren."}</p></div>
          </div>
        </RedPanel>

        <RedPanel eyebrow="Quick Actions" title="Finance Tools">
          <div className="phase3-chip-cloud">
            <button onClick={() => onNavigate("finanzen")}>Budgetplaner</button>
            <button onClick={() => onNavigate("finanzen")}>CSV Import</button>
            <button onClick={() => onNavigate("finanzen")}>Sparziele</button>
            <button onClick={() => onNavigate("statistik")}>Monatsbericht</button>
            <button onClick={() => onNavigate("redai")}>Finance RED fragen</button>
          </div>
        </RedPanel>
      </div>
    </div>
  );
}

export function KnowledgeBrainCenter({ onNavigate }: MissionProps) {
  const [db] = useDB();
  const notes = db.redOs?.notizen ?? [];
  const memory = db.redOs?.memory;
  const allText = notes.map((note) => `${note.titel}\n${note.inhalt}`).join("\n");
  const wikilinks = allText.match(/\[\[[^\]]+\]\]/g) ?? [];
  const tags = allText.match(/(^|\s)#[\w-]+/g) ?? [];
  const folders = ["inbox", "projects", "areas", "resources", "archive"].map((folder) => ({
    folder,
    count: notes.filter((note) => note.ordner === folder).length,
  }));
  const latest = [...notes].sort((a, b) => b.geaendert.localeCompare(a.geaendert)).slice(0, 5);
  const brainHealth = Math.min(100, notes.length * 8 + wikilinks.length * 3 + tags.length * 2);

  return (
    <div className="red-space-overview phase3-space knowledge-space">
      <section className="phase3-hero phase3-brain-hero">
        <div>
          <p className="red-kicker">Knowledge / Brain Space</p>
          <h1>Dein zweites Gehirn bekommt ein Cockpit.</h1>
          <p>Notizen, Wikilinks, Inbox, Memory und RED-Agenten-Kontext werden als ruhiger Brain-Status sichtbar.</p>
        </div>
        <div className="phase3-orbital-readout purple">
          <span>BRAIN HEALTH</span>
          <strong>{brainHealth}%</strong>
          <small>{notes.length} Notizen · {wikilinks.length} Wikilinks</small>
          <ProgressBar value={brainHealth} accent="#a78bfa" />
        </div>
      </section>

      <div className="red-grid red-grid-four">
        <StatTile label="Notizen" value={`${notes.length}`} detail="im Knowledge Space" accent="#a78bfa" />
        <StatTile label="Wikilinks" value={`${wikilinks.length}`} detail="erkannte Verbindungen" accent="#67e8f9" />
        <StatTile label="Tags" value={`${new Set(tags.map((tag) => tag.trim())).size}`} detail="Themenmarken" accent="#e8b339" />
        <StatTile label="Memory" value={`${memory?.kurzzeit.length ?? 0}`} detail="Kurzzeit-Ereignisse" accent="#fb7185" />
      </div>

      <div className="phase3-command-grid">
        <RedPanel eyebrow="PARA Struktur" title="Ordnerverteilung">
          <div className="phase3-folder-grid">
            {folders.map((item) => (
              <button key={item.folder} onClick={() => onNavigate("wissen")}>
                <span>{item.folder}</span>
                <strong>{item.count}</strong>
              </button>
            ))}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Inbox" title="Neueste Notizen">
          <div className="phase3-list">
            {latest.length ? latest.map((note) => (
              <button key={note.id} className="phase3-row" onClick={() => onNavigate("wissen")}>
                <span />
                <strong>{note.titel}</strong>
                <small>{note.ordner} · {fmtDate(note.geaendert.slice(0, 10))}</small>
              </button>
            )) : <p className="red-muted">Noch keine RED-OS-Notizen. Die Inbox wartet auf erste Gedanken.</p>}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Graph Mockup" title="Verbindungen">
          <div className="phase3-graph">
            <span>Learning</span>
            <span>Finance</span>
            <span>Projects</span>
            <span>RED Council</span>
            <i />
          </div>
          <p className="red-muted">Naechste Stufe: echte Backlinks, Graph-Knoten und Wissensluecken aus den Notizen.</p>
        </RedPanel>

        <RedPanel eyebrow="Templates" title="Schnellstart">
          <div className="phase3-chip-cloud">
            <button onClick={() => onNavigate("wissen")}>Daily Note</button>
            <button onClick={() => onNavigate("wissen")}>Weekly Reflection</button>
            <button onClick={() => onNavigate("wissen")}>Projekt-Notiz</button>
            <button onClick={() => onNavigate("wissen")}>Lernnotiz</button>
            <button onClick={() => onNavigate("wissen")}>Finance Review</button>
          </div>
        </RedPanel>

        <RedPanel eyebrow="Memory Timeline" title="RED Kontext">
          <div className="phase3-list">
            {memory?.kurzzeit.length ? memory.kurzzeit.slice(0, 4).map((event) => (
              <button key={event.id} className="phase3-row" onClick={() => onNavigate("redai")}>
                <span />
                <strong>{event.quelle}</strong>
                <small>{event.text}</small>
              </button>
            )) : <p className="red-muted">Noch keine Memory-Ereignisse. RED sammelt nur, was im System bewusst entsteht.</p>}
          </div>
        </RedPanel>

        <RedPanel eyebrow="Brain Rules" title="Sichere Wissensarbeit">
          <div className="red-goal-list">
            <div><span>01</span><p>Fakten und Vermutungen trennen.</p></div>
            <div><span>02</span><p>Unklare Punkte mit (?) markieren.</p></div>
            <div><span>03</span><p>Sensible Themen nur auf ausdrueckliche Anfrage indexieren.</p></div>
          </div>
        </RedPanel>
      </div>
    </div>
  );
}

export function RedCouncilCommandCenter({ onNavigate }: MissionProps) {
  const [db] = useDB();
  const coreIds = ["ceo", "cto", "developer", "teacher", "designer", "finance", "security", "research", "pm"];
  const council = AGENTS.filter((agent) => coreIds.includes(agent.id));
  const statusById: Record<string, string> = {
    ceo: "priorisiert",
    cto: "plant",
    developer: "baut",
    teacher: "trainiert",
    designer: "poliert",
    finance: "analysiert",
    security: "wacht",
    research: "verdichtet",
    pm: "ordnet",
  };
  const contextSignals = [
    `${db.faecher.length} Faecher`,
    `${db.finanzen.eintraege.length} Finanzdaten`,
    `${db.redOs?.notizen.length ?? 0} Notizen`,
    `${db.ziele.filter((goal) => !goal.done).length} aktive Ziele`,
  ];

  return (
    <div className="red-space-overview phase3-space council-space">
      <section className="phase3-hero phase3-council-hero">
        <div>
          <p className="red-kicker">RED Council</p>
          <h1>Ein Team statt ein einzelner Assistent.</h1>
          <p>Jeder Agent hat Rolle, Status, Aufgabe und naechste Empfehlung. RED Nexus koordiniert die Spaces.</p>
        </div>
        <div className="phase3-orbital-readout red">
          <span>NEXUS SIGNAL</span>
          <strong>{council.length}</strong>
          <small>aktive Kern-Agenten</small>
          <ProgressBar value={100} accent="#fb7185" />
        </div>
      </section>

      <RedPanel eyebrow="RED Nexus" title="Zentrale Koordination">
        <div className="phase3-nexus">
          <div>
            <strong>Naechster bester Fokus</strong>
            <p className="red-muted">Learning zuerst stabilisieren, Finance sichtbar halten, Knowledge als Gedächtnis pflegen.</p>
          </div>
          <div className="phase3-chip-cloud">
            {contextSignals.map((signal) => <button key={signal}>{signal}</button>)}
          </div>
        </div>
      </RedPanel>

      <div className="red-council-grid phase3-council-grid">
        {council.map((agent) => (
          <MotionCard key={agent.id} className="red-agent-card phase3-agent-card" style={{ "--agent-accent": agent.farbe } as React.CSSProperties}>
            <div>
              <span>{agent.emoji}</span>
              <strong>{agent.name}</strong>
              <RedBadge tone="primary">{statusById[agent.id] || "bereit"}</RedBadge>
            </div>
            <p>{agent.rolle}</p>
            <small><b>Aufgabe:</b> {agent.ziele[0]}</small>
            <small><b>Empfehlung:</b> {agent.regeln[0]}</small>
            <div className="red-command-row">
              <RedButton onClick={() => onNavigate("redai")}>Chat</RedButton>
              <RedButton tone="ghost" onClick={() => onNavigate(agent.id === "teacher" ? "learning" : agent.id === "finance" ? "finance" : agent.id === "research" ? "knowledge" : "projects")}>Space</RedButton>
            </div>
          </MotionCard>
        ))}
      </div>
    </div>
  );
}
