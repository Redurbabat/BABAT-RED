import { useDB } from "../../../../hooks/useDB";
import { fmtDate, iso } from "../../../../utils/date";
import { gradeColor } from "../../../learning/schule/services/SchuleService";
import { greeting, zitatDesTages, computeHome, saveSchnellNotiz, timeline } from "../services/HomeService";
import { FinanceMotionCard, LearningMotionCard } from "../../../../components/motion/PremiumMotionCards";
import {
  RedPage,
  RedPageGrid,
  RedPageMetric,
  RedPagePanel,
  RedPageSection,
} from "../../../../components/standard/RedPage";
import "./HomeView.css";

/* Migriert auf die gemeinsamen Seiten-Grundtypen (components/standard/RedPage):
 * Variante „overview", Abschnitte statt Inline-Panels, Tokens statt Hex-Werte.
 * Die eigene Aurora-Ebene ist entfallen — die Shell rendert genau eine
 * Ambient-Ebene (RED_VISUAL_STANDARD §18). Daten und Logik sind unverändert. */
export function HomeView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [db, update] = useDB();
  const h = computeHome(db);
  const today = iso(new Date());
  const morgen = iso(new Date(Date.now() + 86_400_000));

  const dateLabel = (d: string) => (d === today ? "Heute" : d === morgen ? "Morgen" : fmtDate(d));

  const stats: { val: string; lbl: string; tab: string; col?: string }[] = [
    { val: String(h.upcoming.length), lbl: "Termine (7 Tage)", tab: "kalender" },
    { val: String(h.offeneTodos), lbl: "Offene To-Dos", tab: "schule" },
    { val: `${h.habitsDone}/${h.habitsTotal}`, lbl: "Habits heute", tab: "gewohnheiten" },
    ...(h.avgNote ? [{ val: h.avgNote.toFixed(1), lbl: "Ø Note", tab: "schule", col: gradeColor(h.avgNote) }] : []),
    {
      val: `${h.monat.bilanz >= 0 ? "+" : ""}${h.monat.bilanz.toFixed(0)} €`,
      lbl: "Monats-Bilanz",
      tab: "finanzen",
      col: h.monat.bilanz >= 0 ? "var(--red-success)" : "var(--red-danger)",
    },
  ];

  const quickAccess: { ico: string; lbl: string; tab: string }[] = [
    { ico: "📅", lbl: "Kalender", tab: "kalender" },
    { ico: "💶", lbl: "Finanzen", tab: "finanzen" },
    { ico: "📖", lbl: "Tagebuch", tab: "tagebuch" },
    { ico: "💪", lbl: "Gesundheit", tab: "gesundheit" },
    { ico: "🃏", lbl: "Lernkarten", tab: "flashcards" },
    { ico: "🛒", lbl: "Einkauf", tab: "einkaufsliste" },
    { ico: "🎯", lbl: "Ziele", tab: "ziele" },
    { ico: "📊", lbl: "Statistik", tab: "statistik" },
  ];

  return (
    <RedPage
      variant="overview"
      kicker={`${greeting()} · ${fmtDate(today)}`}
      title={`${db.profil.emoji || "🙂"} ${db.profil.name || "Ich"}`}
      lead={`„${zitatDesTages()}“`}
    >
      <RedPageGrid min="300px">
        <FinanceMotionCard onClick={() => onNavigate("finanzen")} />
        <LearningMotionCard onClick={() => onNavigate("elektriker")} />
      </RedPageGrid>

      <RedPageSection title="Kennzahlen">
        <RedPageGrid min="160px">
          {stats.map((s) => (
            <RedPageMetric
              key={s.lbl}
              value={s.val}
              label={s.lbl}
              onClick={() => onNavigate(s.tab)}
            />
          ))}
        </RedPageGrid>
      </RedPageSection>

      <TimelineWidget onNavigate={onNavigate} dateLabel={dateLabel} />

      <RedPageSection title="Anstehend">
        <RedPageGrid min="290px">
          <RedPagePanel title="📅 Nächste Termine">
            {h.upcoming.length ? (
              <ul className="home-view-list">
                {h.upcoming.map((e, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => onNavigate("kalender")} aria-label={`${e.title} — im Kalender öffnen`}>
                      <span>{e.title}</span>
                      <small>{dateLabel(e.date)}{e.time ? ` · ${e.time}` : ""}</small>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="home-view-empty">Keine Termine in den nächsten 7 Tagen.</p>
            )}
          </RedPagePanel>

          <RedPagePanel title="📚 Offene Hausaufgaben">
            {h.hausaufgaben.length ? (
              <ul className="home-view-list">
                {h.hausaufgaben.map((ha) => (
                  <li key={ha.id}>
                    <button type="button" onClick={() => onNavigate("schule")} aria-label={`Hausaufgabe ${ha.titel} — in Schule öffnen`}>
                      <span>{ha.titel} <em>· {ha.fachName}</em></span>
                      <small data-warn={ha.ueberfaellig ? "1" : undefined}>
                        {ha.ueberfaellig ? "überfällig · " : ""}{ha.faellig ? dateLabel(ha.faellig) : "—"}
                      </small>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="home-view-empty">Alles erledigt.</p>
            )}
          </RedPagePanel>

          {h.pruefungen.length > 0 && (
            <RedPagePanel title="✏️ Anstehende Prüfungen">
              <ul className="home-view-list">
                {h.pruefungen.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => onNavigate("schule")} aria-label={`Prüfung ${p.titel} — in Schule öffnen`}>
                      <span>{p.titel} <em>· {p.fachName}</em></span>
                      <small data-warn={p.inTagen <= 3 ? "1" : undefined}>
                        {p.inTagen === 0 ? "Heute" : p.inTagen === 1 ? "Morgen" : `in ${p.inTagen} Tagen`}
                      </small>
                    </button>
                  </li>
                ))}
              </ul>
            </RedPagePanel>
          )}

          <RedPagePanel title="Produktiv-Score">
            <p className="home-view-score">
              {h.produktiv.score} <span>/ 100</span> {h.produktiv.emoji}
            </p>
            <div
              className="home-view-bar"
              role="progressbar"
              aria-valuenow={Math.round(h.produktiv.score)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Produktivität"
            >
              <i style={{ width: `${h.produktiv.score}%` }} />
            </div>
            <small className="home-view-empty">{h.habitsDone} von {h.habitsTotal} Gewohnheiten heute erledigt</small>
          </RedPagePanel>

          <RedPagePanel title="📝 Schnell-Notiz">
            <textarea
              defaultValue={db.schnellNotiz || ""}
              placeholder="Gedanken, Ideen, To-Do…"
              aria-label="Schnell-Notiz"
              className="home-view-notiz"
              onBlur={(e) => update(saveSchnellNotiz(e.target.value))}
            />
          </RedPagePanel>

          <RedPagePanel title="Schnellzugriff">
            <div className="home-view-quick">
              {quickAccess.map((q) => (
                <button type="button" key={q.tab} onClick={() => onNavigate(q.tab)}>
                  <span aria-hidden="true">{q.ico}</span>
                  <small>{q.lbl}</small>
                </button>
              ))}
            </div>
          </RedPagePanel>
        </RedPageGrid>
      </RedPageSection>
    </RedPage>
  );
}

/* Chronologischer 7-Tage-Strom aus Terminen, Hausaufgaben, Prüfungen & Erinnerungen. */
function TimelineWidget({
  onNavigate,
  dateLabel,
}: {
  onNavigate: (tab: string) => void;
  dateLabel: (d: string) => string;
}) {
  const [db] = useDB();
  const tage = timeline(db);
  if (!tage.length) return null;

  return (
    <RedPageSection title="Nächste 7 Tage">
      <div className="home-view-timeline">
        {tage.map((t) => (
          <div key={t.date}>
            <p data-heute={dateLabel(t.date) === "Heute" ? "1" : undefined}>{dateLabel(t.date)}</p>
            <ul>
              {t.items.map((it, i) => (
                <li key={i}>
                  <button type="button" onClick={() => onNavigate(it.tab)} aria-label={`${it.text} öffnen`}>
                    <span aria-hidden="true">{it.icon}</span>
                    <strong>{it.text}</strong>
                    {it.sub && <small>{it.sub}</small>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </RedPageSection>
  );
}
