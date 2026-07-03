import type React from "react";
import { useDB } from "../../../hooks/useDB";
import { fmtDate, iso } from "../../../utils/date";
import { gradeColor } from "../../schule/services/SchuleService";
import { greeting, zitatDesTages, computeHome, saveSchnellNotiz, timeline } from "../services/HomeService";
import { FinanceMotionMockup, LearningMotionMockup } from "../../../components/motion/PremiumMotionMockups";
import { MotionCard } from "../../../components/motion/MotionShell";
import { Button, IconButton } from "../../../components/ui";
import { Card, CardHeader, CardBody } from "../../../components/ui";
import { Badge } from "../../../components/ui";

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

  const StatCard = ({ val, lbl, col, onClick }: { val: string; lbl: string; col?: string; onClick?: () => void }) => (
    <Card
      variant="elevated"
      clickable={!!onClick}
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : undefined }}
    >
      <CardBody>
        <div style={{ fontSize: 22, fontWeight: 650, color: col, letterSpacing: "-0.01em" }}>{val}</div>
        <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 6 }}>{lbl}</div>
      </CardBody>
    </Card>
  );

  return (
    <div>
      {/* Kopf */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{greeting()} · {fmtDate(today)}</div>
        <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "-0.01em" }}>
          {db.profil.emoji || "🙂"} {db.profil.name || "Ich"}
        </div>
        <div style={{ fontSize: 13, color: "var(--muted-c)", fontStyle: "italic", marginTop: 6 }}>
          „{zitatDesTages()}"
        </div>
      </div>

      <div className="motion-os-grid" style={{ marginBottom: 14 }}>
        <FinanceMotionMockup onClick={() => onNavigate("finanzen")} />
        <LearningMotionMockup onClick={() => onNavigate("elektriker")} />
      </div>

      {/* Kennzahlen */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10, marginBottom: 14 }}>
        {stats.map((s) => (
          <StatCard
            key={s.lbl}
            val={s.val}
            lbl={s.lbl}
            col={s.col}
            onClick={() => onNavigate(s.tab)}
          />
        ))}
      </div>

      {/* Timeline: nächste 7 Tage */}
      <TimelineWidget onNavigate={onNavigate} panel={panel} panelTitle={panelTitle} dateLabel={dateLabel} />

      {/* Widget-Raster */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
        {/* Nächste Termine */}
        <Card variant="outlined">
          <CardHeader>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>📅 Nächste Termine</span>
          </CardHeader>
          <CardBody>
            {h.upcoming.length ? (
              <div style={{ display: "grid", gap: 8 }}>
                {h.upcoming.map((e, i) => (
                  <div
                    key={i}
                    onClick={() => onNavigate("kalender")}
                    style={{ display: "flex", justifyContent: "space-between", gap: 10, paddingBottom: "8px", borderBottom: i < h.upcoming.length - 1 ? "1px solid var(--border-c)" : "none", cursor: "pointer" }}
                  >
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.title}</span>
                    <span style={{ color: "var(--muted-c)", flexShrink: 0, fontSize: 12 }}>{dateLabel(e.date)}{e.time ? ` · ${e.time}` : ""}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Keine Termine in den nächsten 7 Tagen.</div>
            )}
          </CardBody>
        </Card>

        {/* Offene Hausaufgaben */}
        <Card variant="outlined">
          <CardHeader>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>📚 Offene Hausaufgaben</span>
          </CardHeader>
          <CardBody>
            {h.hausaufgaben.length ? (
              <div style={{ display: "grid", gap: 8 }}>
                {h.hausaufgaben.map((ha, i) => (
                  <div
                    key={ha.id}
                    onClick={() => onNavigate("schule")}
                    style={{ display: "flex", justifyContent: "space-between", gap: 10, paddingBottom: "8px", borderBottom: i < h.hausaufgaben.length - 1 ? "1px solid var(--border-c)" : "none", cursor: "pointer" }}
                  >
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {ha.titel} <span style={{ color: "var(--muted-c)", fontSize: 12 }}>· {ha.fachName}</span>
                    </span>
                    <span style={{ color: ha.ueberfaellig ? "#e5534b" : "var(--muted-c)", flexShrink: 0, fontSize: 12 }}>
                      {ha.faellig ? dateLabel(ha.faellig) : "—"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Alles erledigt. ✅</div>
            )}
          </CardBody>
        </Card>

        {/* Anstehende Prüfungen */}
        {h.pruefungen.length > 0 && (
          <Card variant="outlined">
            <CardHeader>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>✏️ Anstehende Prüfungen</span>
            </CardHeader>
            <CardBody>
              <div style={{ display: "grid", gap: 8 }}>
                {h.pruefungen.map((p, i) => (
                  <div
                    key={p.id}
                    onClick={() => onNavigate("schule")}
                    style={{ display: "flex", justifyContent: "space-between", gap: 10, paddingBottom: "8px", borderBottom: i < h.pruefungen.length - 1 ? "1px solid var(--border-c)" : "none", cursor: "pointer" }}
                  >
                    <span>{p.titel} <span style={{ color: "var(--muted-c)", fontSize: 12 }}>· {p.fachName}</span></span>
                    <span style={{ color: p.inTagen <= 3 ? "#e5534b" : "var(--muted-c)", flexShrink: 0, fontSize: 12 }}>
                      {p.inTagen === 0 ? "Heute" : p.inTagen === 1 ? "Morgen" : `in ${p.inTagen} Tagen`}
                    </span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Produktiv-Score */}
        <Card variant="elevated">
          <CardHeader>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Produktiv-Score</span>
          </CardHeader>
          <CardBody>
            <div style={{ fontSize: 26, fontWeight: 650 }}>
              {h.produktiv.score} <span style={{ color: "var(--muted-c)", fontSize: 15, fontWeight: 500 }}>/ 100</span> {h.produktiv.emoji}
            </div>
            <div style={{ height: 6, background: "var(--panel-2)", borderRadius: 99, marginTop: 10 }}>
              <div style={{ height: 6, width: `${h.produktiv.score}%`, background: "var(--accent-c)", borderRadius: 99, transition: "width .4s ease" }} />
            </div>
            <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 8 }}>{h.habitsDone}/{h.habitsTotal} Gewohnheiten heute</div>
          </CardBody>
        </Card>

        {/* Schnell-Notiz */}
        <Card variant="outlined">
          <CardHeader>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>📝 Schnell-Notiz</span>
          </CardHeader>
          <CardBody>
            <textarea
              defaultValue={db.schnellNotiz || ""}
              placeholder="Gedanken, Ideen, To-Do…"
              style={{ width: "100%", minHeight: 84, resize: "vertical", background: "var(--panel-2)", color: "var(--text-c)", border: "1px solid var(--border-c)", borderRadius: 8, padding: 8, fontFamily: "inherit" }}
              onBlur={(e) => update(saveSchnellNotiz(e.target.value))}
            />
          </CardBody>
        </Card>

        {/* Schnellzugriff */}
        <Card variant="outlined">
          <CardHeader>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Schnellzugriff</span>
          </CardHeader>
          <CardBody>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {quickAccess.map((q) => (
                <Button
                  key={q.tab}
                  variant="tertiary"
                  size="sm"
                  onClick={() => onNavigate(q.tab)}
                  style={{ flexDirection: "column", height: "auto", padding: "10px 4px" }}
                >
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{q.ico}</div>
                  <div style={{ fontSize: 11, color: "var(--text-c)" }}>{q.lbl}</div>
                </Button>
              ))}
            </div>
          </CardBody>
        </Card>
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
    <Card variant="outlined" style={{ marginBottom: 14 }}>
      <CardHeader>
        <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>🗓️ Nächste 7 Tage</span>
      </CardHeader>
      <CardBody>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {tage.map((t) => (
            <div key={t.date} style={{ display: "flex", gap: 14, paddingBottom: "8px", borderBottom: "1px solid var(--border-c)" }}>
              <div style={{ width: 86, flexShrink: 0, fontSize: 12, fontWeight: 600, color: dateLabel(t.date) === "Heute" ? "var(--text-c)" : "var(--muted-c)", paddingTop: 2 }}>
                {dateLabel(t.date)}
              </div>
              <div style={{ flex: 1, minWidth: 0, borderLeft: "2px solid var(--border-c)", paddingLeft: 14, display: "flex", flexDirection: "column", gap: 4 }}>
                {t.items.map((it, i) => (
                  <div
                    key={i}
                    onClick={() => onNavigate(it.tab)}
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
      </CardBody>
    </Card>
  );
}
