import { useDB } from "../hooks/useDB";
import { TiltCard } from "../components/wow/TiltCard";
import type { TabId } from "./redOsSpaces";
import { baueTagesplan } from "../apps/learning/path/services/PathService";
import { anstehendePruefungen } from "../apps/learning/lernen/services/LernenService";
import { expandEvents } from "../apps/projects/kalender/services/KalenderService";
import { zitatDesTages } from "../apps/home/home/services/HomeService";
import { leseRedOs } from "../apps/brain/wissen/services/WissenService";
import { alleTabsMitMeta } from "../registry/navigationRegistry";
import { leseZuletztTabs } from "./zuletztTabs";
import { leseLoop } from "../apps/ai/loop/services/LoopLeser";
import { iso, fmtDate } from "../utils/date";

/* ============================================================
 * 🧩 Neue Dashboard-Widgets (500er-Liste, Welle 1):
 * 🧭 #1 Nächste 3 Aktionen (RED Path) · 🕘 #6 Zuletzt besucht ·
 * ⏳ #7 Countdown (nächste Prüfung/Termin) · 💡 #12 Tageszitat
 * (ZITATE[] jetzt vollständig aus Vanilla) · ⚖️ #15 Offene
 * Entscheidungen (Decision-Notizen mit status: offen).
 * Alles REINE Ableitung — kein neuer Speicher.
 * ============================================================ */

export function PathWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const schritte = baueTagesplan(db).slice(0, 3);
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>🧭 Nächste 3 Aktionen</h3>
      {schritte.length ? schritte.map((s) => (
        <button key={s.typ + s.titel} className="wow-row tappable" onClick={() => onNavigate(s.zielTab)} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">{s.icon}</span>
          <span className="wow-row-text"><strong>{s.titel}</strong><small>{s.grund}</small></span>
          <span className="wow-chevron">›</span>
        </button>
      )) : <p style={{ color: "var(--wow-muted)" }}>Heute nichts Dringendes — freie Bahn. ✨</p>}
    </TiltCard>
  );
}

export function ZuletztWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const meta = alleTabsMitMeta();
  const tabs = leseZuletztTabs().filter((t) => meta[t]).slice(0, 5);
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🕘 Zuletzt besucht</h3>
      {tabs.length ? (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {tabs.map((t) => (
            <button key={t} className="wow-chip" onClick={() => onNavigate(t)}>
              {meta[t]!.icon} {meta[t]!.label}
            </button>
          ))}
        </div>
      ) : <p style={{ color: "var(--wow-muted)" }}>Noch keine Besuche aufgezeichnet — leg einfach los.</p>}
    </TiltCard>
  );
}

export function CountdownWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const heute = iso(new Date());
  const inDreissig = new Date(); inDreissig.setDate(inDreissig.getDate() + 30);
  const pruefung = anstehendePruefungen(db)[0];
  const termin = expandEvents(db.kalender ?? [], heute, iso(inDreissig))
    .filter((e) => e.date >= heute)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const tage = (datum: string) => Math.max(0, Math.round((Date.parse(datum) - Date.parse(heute)) / 86_400_000));
  const kandidaten = [
    pruefung && { icon: "🎓", titel: pruefung.titel || pruefung.fachName, datum: pruefung.date, tab: "schule" as TabId },
    termin && { icon: "📅", titel: termin.title, datum: termin.date, tab: "kalender" as TabId },
  ].filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => a.datum.localeCompare(b.datum));
  const nah = kandidaten[0];
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>⏳ Countdown</h3>
      {nah ? (
        <button className="wow-row tappable" onClick={() => onNavigate(nah.tab)} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico" style={{ fontSize: 22 }}>{nah.icon}</span>
          <span className="wow-row-text">
            <strong>{tage(nah.datum) === 0 ? "HEUTE" : `Noch ${tage(nah.datum)} Tag${tage(nah.datum) === 1 ? "" : "e"}`}</strong>
            <small>{nah.titel} · {fmtDate(nah.datum)}</small>
          </span>
          <span className="wow-chevron">›</span>
        </button>
      ) : <p style={{ color: "var(--wow-muted)" }}>Keine Prüfung, kein Termin in Sicht — genieß die Ruhe.</p>}
    </TiltCard>
  );
}

export function ZitatWidget() {
  return (
    <TiltCard intensity={6} glow={false}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ fontSize: 26 }} aria-hidden="true">💡</span>
        <p style={{ margin: 0, fontStyle: "italic", fontSize: 14.5, lineHeight: 1.5 }}>„{zitatDesTages()}“</p>
      </div>
    </TiltCard>
  );
}

export function EntscheidungenWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const offen = leseRedOs(db).notizen.filter(
    (n) => /typ:\s*decision/.test(n.inhalt) && /status:\s*offen/.test(n.inhalt) && !n.vorlage,
  );
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>⚖️ Offene Entscheidungen</h3>
      {offen.length ? (
        <>
          {offen.slice(0, 3).map((n) => (
            <button key={n.id} className="wow-row tappable" onClick={() => onNavigate("reasoning")} style={{ borderRadius: 12 }}>
              <span className="wow-row-ico">⚖️</span>
              <span className="wow-row-text"><strong>{n.titel}</strong></span>
              <span className="wow-chevron">›</span>
            </button>
          ))}
          {offen.length > 3 && <small style={{ color: "var(--wow-muted)" }}>… und {offen.length - 3} weitere</small>}
        </>
      ) : <p style={{ color: "var(--wow-muted)" }}>Nichts offen. Entscheidungen hältst du im Decision Journal fest.</p>}
    </TiltCard>
  );
}

/* 🔄 TEAM LOOP Welle 4: Loop OS auf einen Blick — offene Gates (deine
 * Entscheidungen!), Queue-Stand, Not-Aus. Reine Ableitung aus redOs.loop. */
export function LoopWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const l = leseLoop(db);
  const gates = l.gate.filter((g) => g.status === "offen").length;
  const offen = l.aufgaben.filter((a) => a.status === "offen").length;
  const laufend = l.aufgaben.filter((a) => a.status === "laufend").length;
  const letzte = l.aufgaben[0];
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🔄 Loop OS</h3>
      {l.notAus && <p style={{ color: "var(--red-ink-schlecht)", fontWeight: 600, margin: "0 0 8px" }}>⛔ Not-Aus aktiv — alle Loops angehalten.</p>}
      {gates > 0 ? (
        <button className="wow-row tappable" onClick={() => onNavigate("loop")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">✋</span>
          <span className="wow-row-text"><strong>{gates} Freigabe{gates === 1 ? "" : "n"} wartet auf dich</strong><small>Human Gate — du entscheidest</small></span>
          <span className="wow-chevron">›</span>
        </button>
      ) : letzte ? (
        <button className="wow-row tappable" onClick={() => onNavigate("loop")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">🔄</span>
          <span className="wow-row-text"><strong>{letzte.ziel.slice(0, 60)}</strong><small>{offen} offen · {laufend} laufend · {l.aufgaben.length} gesamt</small></span>
          <span className="wow-chevron">›</span>
        </button>
      ) : (
        <button className="wow-row tappable" onClick={() => onNavigate("loop")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">▶</span>
          <span className="wow-row-text"><strong>Ersten Loop starten</strong><small>z. B. „Fasse meine Woche zusammen"</small></span>
          <span className="wow-chevron">›</span>
        </button>
      )}
    </TiltCard>
  );
}
