import { useDB } from "../../../hooks/useDB";
import { fmtDate, iso } from "../../../utils/date";
import { gradeColor } from "../../schule/services/SchuleService";
import { greeting, zitatDesTages, computeHome, saveSchnellNotiz } from "../services/HomeService";

export function HomeView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [db, update] = useDB();
  const h = computeHome(db);
  const today = iso(new Date());
  const morgen = iso(new Date(Date.now() + 86400000));

  const dateLabel = (d: string) => (d === today ? "Heute" : d === morgen ? "Morgen" : fmtDate(d));

  const stats: { ico: string; val: string; lbl: string; tab: string; col?: string }[] = [
    { ico: "📅", val: String(h.upcoming.length), lbl: "Termine", tab: "kalender" },
    { ico: "✅", val: String(h.offeneTodos), lbl: "To-Dos", tab: "schule" },
    { ico: "🏅", val: `${h.habitsDone}/${h.habitsTotal}`, lbl: "Habits", tab: "gewohnheiten" },
    ...(h.avgNote ? [{ ico: "🎓", val: h.avgNote.toFixed(1), lbl: "Ø Note", tab: "schule", col: gradeColor(h.avgNote) }] : []),
  ];

  const quickAccess: { ico: string; lbl: string; tab: string }[] = [
    { ico: "📅", lbl: "Kalender", tab: "kalender" },
    { ico: "💶", lbl: "Finanzen", tab: "finanzen" },
    { ico: "📖", lbl: "Tagebuch", tab: "tagebuch" },
    { ico: "💪", lbl: "Gesundheit", tab: "gesundheit" },
    { ico: "🃏", lbl: "Lernkarten", tab: "flashcards" },
    { ico: "🛒", lbl: "Einkauf", tab: "einkaufsliste" },
    { ico: "🎯", lbl: "Ziele", tab: "ziele" },
    { ico: "📚", lbl: "Bücher", tab: "buecher" },
    { ico: "🚗", lbl: "Auto", tab: "auto" },
    { ico: "📊", lbl: "Statistik", tab: "statistik" },
    { ico: "🔑", lbl: "Tresor", tab: "passwort" },
    { ico: "⚙️", lbl: "Settings", tab: "einstellungen" },
  ];

  return (
    <div>
      {/* Begrüßung */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{greeting()}</div>
        <div style={{ fontSize: 20, fontWeight: 800 }}>
          {db.profil.emoji || "🙂"} {db.profil.name || "Tony"}
        </div>
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{fmtDate(today)}</div>
      </div>

      {/* Zitat des Tages */}
      <div style={{ padding: 12, background: "var(--panel-2)", borderRadius: 8, marginBottom: 16, fontStyle: "italic" }}>
        💡 „{zitatDesTages()}"
      </div>

      {/* Statistik-Kacheln */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        {stats.map((s) => (
          <button key={s.lbl} onClick={() => onNavigate(s.tab)} style={{ textAlign: "center", minWidth: 80, padding: 12 }}>
            <div style={{ fontSize: 22 }}>{s.ico}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: s.col }}>{s.val}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: "var(--muted-c)" }}>{s.lbl}</div>
          </button>
        ))}
      </div>

      {/* Nächste Termine */}
      {h.upcoming.length > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h3>📅 Nächste Termine</h3>
          {h.upcoming.map((e, i) => (
            <div
              key={i}
              onClick={() => onNavigate("kalender")}
              style={{ cursor: "pointer", padding: 10, background: "var(--panel-2)", borderRadius: 8, marginBottom: 6 }}
            >
              <strong>{e.title}</strong>
              <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{dateLabel(e.date)}{e.time ? ` · ${e.time}` : ""}</div>
            </div>
          ))}
        </section>
      )}

      {/* Produktiv-Score */}
      <section style={{ marginBottom: 16 }}>
        <h3>Produktiv-Score</h3>
        <div style={{ fontSize: 24, fontWeight: 800 }}>
          {h.produktiv.score} / 100 {h.produktiv.emoji}
        </div>
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{h.habitsDone}/{h.habitsTotal} Gewohnheiten heute</div>
      </section>

      {/* Schnellnotiz */}
      <section style={{ marginBottom: 16 }}>
        <h3>📝 Schnell-Notiz</h3>
        <textarea
          defaultValue={db.schnellNotiz || ""}
          placeholder="Gedanken, Ideen, To-Do..."
          style={{ width: "100%", minHeight: 56 }}
          onBlur={(e) => update(saveSchnellNotiz(e.target.value))}
        />
      </section>

      {/* Schnellzugriff */}
      <section style={{ marginBottom: 16 }}>
        <h3>⚡ Schnellzugriff</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {quickAccess.map((q) => (
            <button key={q.tab} onClick={() => onNavigate(q.tab)} style={{ textAlign: "center", minWidth: 72, padding: 10 }}>
              <div style={{ fontSize: 24 }}>{q.ico}</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: "var(--muted-c)" }}>{q.lbl}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
