import type React from "react";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate, iso } from "../../../../utils/date";
import { gradeColor } from "../../../learning/schule/services/SchuleService";
import { greeting, zitatDesTages, computeHome, saveSchnellNotiz, timeline } from "../services/HomeService";
import { FinanceMotionCard, LearningMotionCard } from "../../../../components/motion/PremiumMotionCards";
import { MotionCard } from "../../../../components/motion/MotionShell";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

export function HomeView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [db, update] = useDB();
  const h = computeHome(db);
  const today = iso(new Date());
  const morgen = iso(new Date(Date.now() + 86400000));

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
      col: h.monat.bilanz >= 0 ? "#3fb950" : "#e5534b",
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

  const panel: React.CSSProperties = { background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 10, padding: 16 };
  const panelTitle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#c9a76a" />
      {/* Kopf */}
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">{greeting()} · {fmtDate(today)}</p>
          <h1>{db.profil.emoji || "🙂"} {db.profil.name || "Ich"}</h1>
          <p style={{ fontStyle: "italic" }}>„{zitatDesTages()}"</p>
        </div>
      </section>

      <div className="motion-os-grid" style={{ marginBottom: 14 }}>
        <FinanceMotionCard onClick={() => onNavigate("finanzen")} />
        <LearningMotionCard onClick={() => onNavigate("elektriker")} />
      </div>

      {/* Kennzahlen */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10, marginBottom: 14 }}>
        {stats.map((s) => (
          <MotionCard
            key={s.lbl}
            onClick={() => onNavigate(s.tab)}
            style={{ ...panel, padding: "14px 16px", cursor: "pointer" }}
          >
            <div style={{ fontSize: 22, fontWeight: 650, color: s.col, letterSpacing: "-0.01em" }}>{s.val}</div>
            <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 2 }}>{s.lbl}</div>
          </MotionCard>
        ))}
      </div>

      {/* Timeline: nächste 7 Tage */}
      <TimelineWidget onNavigate={onNavigate} panel={panel} panelTitle={panelTitle} dateLabel={dateLabel} />

      {/* Widget-Raster */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
        {/* Nächste Termine */}
        <div style={panel}>
          <div style={panelTitle}>📅 Nächste Termine</div>
          {h.upcoming.length ? (
            h.upcoming.map((e, i) => (
              <div
                key={i}
                onClick={() => onNavigate("kalender")}
                role="button"
                tabIndex={0}
                onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onNavigate("kalender"); } }}
                aria-label={`${e.title} — im Kalender öffnen`}
                style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "7px 0", borderBottom: i < h.upcoming.length - 1 ? "1px solid var(--border-c)" : "none", cursor: "pointer" }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.title}</span>
                <span style={{ color: "var(--muted-c)", flexShrink: 0, fontSize: 12 }}>{dateLabel(e.date)}{e.time ? ` · ${e.time}` : ""}</span>
              </div>
            ))
          ) : (
            <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Keine Termine in den nächsten 7 Tagen.</div>
          )}
        </div>

        {/* Offene Hausaufgaben */}
        <div style={panel}>
          <div style={panelTitle}>📚 Offene Hausaufgaben</div>
          {h.hausaufgaben.length ? (
            h.hausaufgaben.map((ha, i) => (
              <div
                key={ha.id}
                onClick={() => onNavigate("schule")}
                role="button"
                tabIndex={0}
                onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onNavigate("schule"); } }}
                aria-label={`Hausaufgabe ${ha.titel} — in Schule öffnen`}
                style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "7px 0", borderBottom: i < h.hausaufgaben.length - 1 ? "1px solid var(--border-c)" : "none", cursor: "pointer" }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {ha.titel} <span style={{ color: "var(--muted-c)", fontSize: 12 }}>· {ha.fachName}</span>
                </span>
                <span style={{ color: ha.ueberfaellig ? "#e5534b" : "var(--muted-c)", flexShrink: 0, fontSize: 12 }}>
                  {ha.faellig ? dateLabel(ha.faellig) : "—"}
                </span>
              </div>
            ))
          ) : (
            <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Alles erledigt. ✅</div>
          )}
        </div>

        {/* Anstehende Prüfungen */}
        {h.pruefungen.length > 0 && (
          <div style={panel}>
            <div style={panelTitle}>✏️ Anstehende Prüfungen</div>
            {h.pruefungen.map((p, i) => (
              <div
                key={p.id}
                onClick={() => onNavigate("schule")}
                role="button"
                tabIndex={0}
                onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onNavigate("schule"); } }}
                aria-label={`Prüfung ${p.titel} — in Schule öffnen`}
                style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "7px 0", borderBottom: i < h.pruefungen.length - 1 ? "1px solid var(--border-c)" : "none", cursor: "pointer" }}
              >
                <span>{p.titel} <span style={{ color: "var(--muted-c)", fontSize: 12 }}>· {p.fachName}</span></span>
                <span style={{ color: p.inTagen <= 3 ? "#e5534b" : "var(--muted-c)", flexShrink: 0, fontSize: 12 }}>
                  {p.inTagen === 0 ? "Heute" : p.inTagen === 1 ? "Morgen" : `in ${p.inTagen} Tagen`}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Produktiv-Score */}
        <div style={panel}>
          <div style={panelTitle}>Produktiv-Score</div>
          <div style={{ fontSize: 26, fontWeight: 650 }}>
            {h.produktiv.score} <span style={{ color: "var(--muted-c)", fontSize: 15, fontWeight: 500 }}>/ 100</span> {h.produktiv.emoji}
          </div>
          <div role="progressbar" aria-valuenow={Math.round(h.produktiv.score)} aria-valuemin={0} aria-valuemax={100} aria-label="Produktivität" style={{ height: 6, background: "var(--panel-2)", borderRadius: 99, marginTop: 10 }}>
            <div style={{ height: 6, width: `${h.produktiv.score}%`, background: "var(--accent-c)", borderRadius: 99, transition: "width .4s ease" }} />
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 8 }}>{h.habitsDone}/{h.habitsTotal} Gewohnheiten heute</div>
        </div>

        {/* Schnell-Notiz */}
        <div style={panel}>
          <div style={panelTitle}>📝 Schnell-Notiz</div>
          <textarea
            defaultValue={db.schnellNotiz || ""}
            placeholder="Gedanken, Ideen, To-Do…" aria-label="Schnell-Notiz"
            style={{ width: "100%", minHeight: 84, resize: "vertical" }}
            onBlur={(e) => update(saveSchnellNotiz(e.target.value))}
          />
        </div>

        {/* Schnellzugriff */}
        <div style={panel}>
          <div style={panelTitle}>Schnellzugriff</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            {quickAccess.map((q) => (
              <button key={q.tab} onClick={() => onNavigate(q.tab)} style={{ padding: "10px 4px", textAlign: "center" }}>
                <div style={{ fontSize: 18 }}>{q.ico}</div>
                <div style={{ fontSize: 11, color: "var(--muted-c)", marginTop: 3 }}>{q.lbl}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Chronologischer 7-Tage-Strom aus Terminen, Hausaufgaben, Prüfungen & Erinnerungen. */
function TimelineWidget({
  onNavigate,
  panel,
  panelTitle,
  dateLabel,
}: {
  onNavigate: (tab: string) => void;
  panel: React.CSSProperties;
  panelTitle: React.CSSProperties;
  dateLabel: (d: string) => string;
}) {
  const [db] = useDB();
  const tage = timeline(db);
  if (!tage.length) return null;

  return (
    <div style={{ ...panel, marginBottom: 14 }}>
      <div style={panelTitle}>🗓️ Nächste 7 Tage</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {tage.map((t) => (
          <div key={t.date} style={{ display: "flex", gap: 14, padding: "6px 0" }}>
            <div style={{ width: 86, flexShrink: 0, fontSize: 12, fontWeight: 600, color: dateLabel(t.date) === "Heute" ? "var(--text-c)" : "var(--muted-c)", paddingTop: 2 }}>
              {dateLabel(t.date)}
            </div>
            <div style={{ flex: 1, minWidth: 0, borderLeft: "2px solid var(--border-c)", paddingLeft: 14, display: "flex", flexDirection: "column", gap: 4 }}>
              {t.items.map((it, i) => (
                <div
                  key={i}
                  onClick={() => onNavigate(it.tab)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onNavigate(it.tab); } }}
                  aria-label={`${it.text} öffnen`}
                  style={{ display: "flex", gap: 8, alignItems: "baseline", cursor: "pointer", fontSize: 13 }}
                >
                  <span style={{ flexShrink: 0 }}>{it.icon}</span>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.text}</span>
                  {it.sub && <span style={{ color: "var(--muted-c)", fontSize: 12, flexShrink: 0 }}>{it.sub}</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
