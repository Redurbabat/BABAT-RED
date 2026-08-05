import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { GlowRing, Toggle } from "../../../components/wow/WowBits";
import { autopilotBefunde, sauberkeitsScore } from "./AutopilotService";
import { AKTIONEN, addRegel, delRegel, leseRegeln, toggleRegel } from "./RegelService";
import { baueVorschlaege, type RedVorschlag } from "./VorschlagService";
import { KERNEL_EVENTS, letzteEvents, type KernelEventName } from "../../../core/kernel";
import type { TabId } from "../../../app/redOsSpaces";

/* 🧹 RED Autopilot — findet Aufräum-Baustellen und bietet Ein-Klick-Fixes.
 * Löscht nur LEERE/ERLEDIGTE Einträge und nur auf Klick (nie automatisch). */
export function RedAutopilot({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const befunde = autopilotBefunde(db);
  const score = sauberkeitsScore(befunde);
  const aktionen = befunde.filter((b) => b.aktion);
  const ringFarbe = score >= 80 ? "#37b24d" : score >= 55 ? "#f59f00" : "#b5675f";

  const allesSichere = () => {
    if (!aktionen.length) return;
    aktionen.forEach((b) => b.aktion && update(b.aktion.mutator));
    showToast(`🧹 ${aktionen.length} Aufräum-Aktion(en) erledigt.`);
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent={ringFarbe} />

      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: ringFarbe }}>🧹 RED AUTOPILOT</p>
          <h1>{befunde.length ? "RED räumt für dich auf" : "Alles aufgeräumt ✨"}</h1>
          <p>
            {befunde.length
              ? `${befunde.length} Baustelle(n) gefunden${aktionen.length ? ` — ${aktionen.length} davon mit einem Klick erledigt.` : "."}`
              : "Keine offenen Aufräum-Punkte. Dein RED ist blitzsauber."}
          </p>
          {aktionen.length > 0 && (
            <button className="wow-btn primary" style={{ marginTop: 14 }} onClick={allesSichere}>
              🧹 Alles Sichere aufräumen ({aktionen.length})
            </button>
          )}
        </div>
        <div className="wow-scene">
          <TiltCard className="wow-stat" style={{ width: 176, minHeight: 176 }} intensity={16}>
            <div style={{ display: "grid", placeItems: "center", padding: 6 }}>
              <GlowRing value={score} color={ringFarbe} size={144} label={`${score}`} sub="Sauberkeit" />
            </div>
          </TiltCard>
        </div>
      </section>

      <h2 className="wow-section-title" style={{ marginTop: 24 }}>🔍 Befunde · {befunde.length}</h2>
      {!befunde.length && <p style={{ color: "var(--wow-muted)" }}>Nichts zu tun — sauber! 🎉</p>}
      <div className="wow-grid cols-2 wow-scene">
        {befunde.map((b) => (
          <TiltCard key={b.id} intensity={6} glow={false}
            style={{ ["--wow-card-accent" as string]: b.ton === "aktion" ? "#f59f00" : "#8fa5ae" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 26 }}>{b.ico}</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 15 }}>{b.titel}</strong>
                <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>{b.detail}</p>
              </div>
              <span style={{ fontWeight: 800, color: "#f59f00" }}>{b.anzahl}</span>
            </div>
            <div style={{ marginTop: 12 }}>
              {b.aktion ? (
                <button className="wow-btn primary" onClick={() => { update(b.aktion!.mutator); showToast(`🧹 ${b.titel} erledigt.`); }}>
                  🧹 {b.aktion.label}
                </button>
              ) : b.tab ? (
                <button className="wow-btn" onClick={() => onNavigate(b.tab as TabId)}>Ansehen →</button>
              ) : null}
            </div>
          </TiltCard>
        ))}
      </div>

      <DenktMitSektion showToast={showToast} onNavigate={onNavigate} />

      <RegelSektion showToast={showToast} />
    </div>
  );
}

/* 🤖 RED denkt mit — proaktive Vorschläge (Tags/Termine/Ausbauen), 1-Klick-Übernahme.
 * Rein aus redOs.notizen abgeleitet; nichts wird automatisch verändert. */
const DISMISS_KEY = "autopilot.denktMit.dismiss";

function ladeDismiss(): Set<string> {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

const VORSCHLAG_AKZENT: Record<RedVorschlag["typ"], string> = {
  tag: "#e0404d", // Gold — Übernehmen
  termin: "#8fa5ae", // Stahlblau — Übernehmen
  todo: "#e0404d", // Gold — Übernehmen (Aufgabe)
  verknuepfen: "#f2a7ab", // Champagner — Übernehmen (Verknüpfung)
  ausbauen: "#8f2d38", // Brass — nur Hinweis/Sprung
};

function DenktMitSektion({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const [dismiss, setDismiss] = useState<Set<string>>(ladeDismiss);

  const alle = useMemo(() => baueVorschlaege(db), [db]);
  const vorschlaege = alle.filter((v) => !dismiss.has(v.id));

  const ausblenden = (id: string) => {
    setDismiss((prev) => {
      const next = new Set(prev).add(id);
      try {
        localStorage.setItem(DISMISS_KEY, JSON.stringify([...next]));
      } catch {
        /* Speicher voll — Ausblenden bleibt dann nur für diese Sitzung. */
      }
      return next;
    });
  };

  const uebernehmen = (v: RedVorschlag) => {
    if (!v.aktion) return;
    update(v.aktion);
    showToast(`🤖 ${v.titel} — übernommen.`);
  };

  // „alles automatische machen": nur die sicheren Tag-Vorschläge auf einen Klick,
  // in EINEM update-Schritt (idempotent, additiv — kein Termin/kein Löschen).
  const sichere = vorschlaege.filter((v) => v.typ === "tag" && v.aktion);
  const alleSicherenUebernehmen = () => {
    if (!sichere.length) return;
    update((d) => { for (const v of sichere) v.aktion?.(d); });
    showToast(`🤖 ${sichere.length} sichere Vorschläge übernommen.`);
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 28, flexWrap: "wrap" }}>
        <h3 className="wow-section-title" style={{ margin: 0 }}>🤖 RED denkt mit · {vorschlaege.length}</h3>
        {sichere.length > 0 && (
          <button className="wow-btn primary" onClick={alleSicherenUebernehmen}
            title="Alle sicheren Tag-Vorschläge auf einmal übernehmen">
            ✓ {sichere.length} sichere übernehmen
          </button>
        )}
      </div>
      {!vorschlaege.length ? (
        <p style={{ color: "var(--wow-muted)" }}>
          Keine offenen Punkte — RED findet gerade nichts zum Vorschlagen. Notizen mit Tags,
          Datums-Markern (@JJJJ-MM-TT) und Verknüpfungen halten den Kopf frei.
        </p>
      ) : (
        <div className="wow-grid cols-2 wow-scene">
          {vorschlaege.map((v) => (
            <TiltCard key={v.id} intensity={6} glow={false}
              style={{ ["--wow-card-accent" as string]: VORSCHLAG_AKZENT[v.typ] }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 26 }}>{v.ico}</span>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 15 }}>{v.titel}</strong>
                  <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>{v.detail}</p>
                </div>
              </div>
              <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                {v.aktion ? (
                  <button className="wow-btn primary" onClick={() => uebernehmen(v)}>✓ Übernehmen</button>
                ) : (
                  <button className="wow-btn" onClick={() => onNavigate(v.tab)}>🌱 Ausbauen →</button>
                )}
                {v.aktion && (
                  <button className="wow-btn" onClick={() => onNavigate(v.tab)} aria-label="Notiz ansehen" title="Notiz ansehen">Ansehen →</button>
                )}
                <button className="wow-btn" onClick={() => ausblenden(v.id)} aria-label="Vorschlag ausblenden" title="Vorschlag ausblenden">Später</button>
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </>
  );
}

/* ⚡ Wenn→Dann-Regeln (Automation Engine, Kernel-Stufe 1c). */
function RegelSektion({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const regeln = leseRegeln(db);
  const eventNamen = Object.keys(KERNEL_EVENTS).filter((e) => e !== "tab.gewechselt") as KernelEventName[];
  const [wenn, setWenn] = useState<KernelEventName>("notiz.neu");
  const passende = AKTIONEN.filter((a) => a.passtZu.includes(wenn));
  const [dann, setDann] = useState(passende[0]?.id ?? "log");
  const events = letzteEvents().slice(0, 6);
  const aktionsLabel = (id: string) => AKTIONEN.find((a) => a.id === id)?.label ?? id;

  const anlegen = () => {
    const aktion = passende.some((a) => a.id === dann) ? dann : passende[0]?.id;
    if (!aktion) return;
    update(addRegel(wenn, aktion));
    showToast("⚡ Regel angelegt.");
  };

  return (
    <>
      <h3 className="wow-section-title" style={{ marginTop: 28 }}>⚡ Wenn→Dann-Regeln · {regeln.length}</h3>
      <div className="wow-grid cols-2 wow-scene">
        <TiltCard intensity={6} glow={false}>
          <strong style={{ fontSize: 14 }}>Neue Regel</strong>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
            <label style={{ fontSize: 12, color: "var(--wow-muted)" }}>Wenn …
              <select value={wenn} onChange={(e) => { const w = e.target.value as KernelEventName; setWenn(w); const p = AKTIONEN.filter((a) => a.passtZu.includes(w)); setDann(p[0]?.id ?? "log"); }} style={{ width: "100%", marginTop: 3 }}>
                {eventNamen.map((e) => <option key={e} value={e}>{KERNEL_EVENTS[e].ico} {KERNEL_EVENTS[e].label}</option>)}
              </select>
            </label>
            <label style={{ fontSize: 12, color: "var(--wow-muted)" }}>… dann
              <select value={dann} onChange={(e) => setDann(e.target.value)} style={{ width: "100%", marginTop: 3 }}>
                {passende.map((a) => <option key={a.id} value={a.id}>{a.ico} {a.label}{a.ki ? " (KI-Freigabe nötig)" : ""}</option>)}
              </select>
            </label>
            <p style={{ fontSize: 11.5, color: "var(--wow-muted)", margin: 0 }}>{AKTIONEN.find((a) => a.id === dann)?.hinweis}</p>
            <button className="wow-btn primary" onClick={anlegen}>＋ Regel anlegen</button>
          </div>
        </TiltCard>

        <TiltCard intensity={6} glow={false}>
          <strong style={{ fontSize: 14 }}>Aktive Regeln</strong>
          {regeln.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
              {regeln.map((r) => (
                <div key={r.id} className="wow-row" style={{ borderRadius: 12, border: "1px solid var(--wow-stroke)" }}>
                  <span className="wow-row-text">
                    <strong>{KERNEL_EVENTS[r.wennEvent as KernelEventName]?.label ?? r.wennEvent}</strong>
                    <small>→ {aktionsLabel(r.dannAktion)}</small>
                  </span>
                  <Toggle on={r.aktiv} label="Regel aktiv" onChange={() => update(toggleRegel(r.id))} />
                  <button onClick={() => { update(delRegel(r.id)); showToast("Regel gelöscht."); }} aria-label="Regel löschen" title="Regel löschen" style={{ fontSize: 12 }}>✕</button>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--wow-muted)", fontSize: 13, marginTop: 10 }}>
              Noch keine Regeln. Beispiel: „Neue Aufgabe erstellt → Kalender-Eintrag heute anlegen".
            </p>
          )}
          {events.length > 0 && (
            <div style={{ marginTop: 14, borderTop: "1px solid var(--wow-stroke)", paddingTop: 10 }}>
              <small style={{ color: "var(--wow-muted)" }}>Zuletzt passiert (diese Sitzung):</small>
              {events.map((e, i) => (
                <div key={i} style={{ fontSize: 12, color: "var(--wow-muted)", padding: "3px 0" }}>
                  {KERNEL_EVENTS[e.name].ico} {KERNEL_EVENTS[e.name].label}{e.detail ? ` · ${e.detail}` : ""}
                </div>
              ))}
            </div>
          )}
        </TiltCard>
      </div>
    </>
  );
}
