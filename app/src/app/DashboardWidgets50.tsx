import { useDB } from "../hooks/useDB";
import { TiltCard } from "../components/wow/TiltCard";
import type { TabId } from "./redOsSpaces";
import { calcStreak } from "../apps/projects/gewohnheiten/services/GewohnheitenService";
import { budgetUebersicht } from "../registry/navigationBadges";
import { alleStatus } from "../apps/learning/challenges/services/ChallengeService";
import { computeHome } from "../apps/home/home/services/HomeService";
import { leseRedOs } from "../apps/brain/wissen/services/WissenService";
import { fmtDate, iso } from "../utils/date";
import { lese as leseKino } from "../apps/home/kino/services/KinoService";

/* ============================================================
 * 🧩 50-Funktionen-Auftrag — Welle 1: 10 neue Dashboard-Widgets.
 * Alle REINE Ableitung aus vorhandenen Daten (kein neuer Speicher),
 * gleiches TiltCard-Muster wie DashboardNeueWidgets. Registrierung in
 * dashboardWidgets.ts (WidgetId/META/STANDARD) + Render in WowDashboard.
 * ============================================================ */

const leer = (t: string) => <p style={{ color: "var(--wow-muted)", margin: 0 }}>{t}</p>;

/** 🎂 #1 Kommende Geburtstage (Kontakte, nächste 45 Tage). */
export function GeburtstageWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const heute = new Date();
  const tageBis = (geb: string): number | null => {
    const m = geb?.match(/(\d{1,2})[.\-/](\d{1,2})(?:[.\-/](\d{2,4}))?/);
    // Formate: TT.MM(.JJJJ) oder JJJJ-MM-TT
    let mon: number, tag: number;
    if (/^\d{4}-\d{1,2}-\d{1,2}/.test(geb)) { const p = geb.split("-"); mon = +p[1]; tag = +p[2]; }
    else if (m) { tag = +m[1]; mon = +m[2]; }
    else return null;
    if (!mon || !tag) return null;
    let ziel = new Date(heute.getFullYear(), mon - 1, tag);
    const t0 = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate());
    if (ziel < t0) ziel = new Date(heute.getFullYear() + 1, mon - 1, tag);
    return Math.round((ziel.getTime() - t0.getTime()) / 86_400_000);
  };
  const liste = (db.kontakte ?? [])
    .map((k) => ({ k, tage: k.geb ? tageBis(k.geb) : null }))
    .filter((x): x is { k: typeof x.k; tage: number } => x.tage !== null && x.tage <= 45)
    .sort((a, b) => a.tage - b.tage)
    .slice(0, 3);
  if (!liste.length) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🎂 Kommende Geburtstage</h3>
      {liste.length ? liste.map(({ k, tage }) => (
        <button key={k.id} className="wow-row tappable" onClick={() => onNavigate("kontakte")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">{k.ico || "🎂"}</span>
          <span className="wow-row-text"><strong>{k.name}</strong><small>{tage === 0 ? "HEUTE 🎉" : `in ${tage} Tag${tage === 1 ? "" : "en"}`}</small></span>
          <span className="wow-chevron">›</span>
        </button>
      )) : leer("Keine Geburtstage in den nächsten 45 Tagen.")}
    </TiltCard>
  );
}

/** 🔥 #2 Top-Serien (Gewohnheiten mit aktiver Streak). */
export function StreaksWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const top = (db.gewohnheiten ?? [])
    .map((g) => ({ g, streak: calcStreak(g) }))
    .filter((x) => x.streak > 0)
    .sort((a, b) => b.streak - a.streak)
    .slice(0, 3);
  if (!top.length) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🔥 Deine Serien</h3>
      {top.length ? top.map(({ g, streak }) => (
        <button key={g.id} className="wow-row tappable" onClick={() => onNavigate("gewohnheiten")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">{g.ico || "✅"}</span>
          <span className="wow-row-text"><strong>{g.name}</strong><small>{streak} Tag{streak === 1 ? "" : "e"} am Stück 🔥</small></span>
          <span className="wow-chevron">›</span>
        </button>
      )) : leer("Noch keine laufende Serie — heute starten zählt schon.")}
    </TiltCard>
  );
}

/** 📥 #3 Brain-Inbox (unsortierte Notizen). */
export function InboxWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const inbox = leseRedOs(db).notizen.filter((n) => !n.vorlage && n.ordner === "inbox");
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>📥 Brain-Inbox</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("wissen")} style={{ borderRadius: 12 }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>📥</span>
        <span className="wow-row-text">
          <strong>{inbox.length === 0 ? "Inbox leer — sauber! ✨" : `${inbox.length} Notiz${inbox.length === 1 ? "" : "en"} zu sortieren`}</strong>
          <small>{inbox[0] ? inbox[0].titel : "Neue Gedanken landen zuerst hier"}</small>
        </span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}

/** 🧧 #4 Budget-Ampel (Kategorien über/nahe Limit). */
export function BudgetAmpelWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const zeilen = budgetUebersicht(db).filter((z) => z.budget > 0);
  const rot = zeilen.filter((z) => z.prozent >= 100);
  const gelb = zeilen.filter((z) => z.prozent >= 80 && z.prozent < 100);
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🧧 Budget-Ampel</h3>
      {zeilen.length === 0 ? leer("Noch keine Monats-Budgets gesetzt.") : (
        <button className="wow-row tappable" onClick={() => onNavigate("budget")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico" style={{ fontSize: 20 }}>{rot.length ? "🔴" : gelb.length ? "🟡" : "🟢"}</span>
          <span className="wow-row-text">
            <strong>{rot.length ? `${rot.length} Kategorie${rot.length === 1 ? "" : "n"} über Budget` : gelb.length ? `${gelb.length} nahe am Limit` : "Alles im grünen Bereich"}</strong>
            <small>{(rot[0] || gelb[0])?.kat ?? `${zeilen.length} Budget${zeilen.length === 1 ? "" : "s"} aktiv`}</small>
          </span>
          <span className="wow-chevron">›</span>
        </button>
      )}
    </TiltCard>
  );
}

/** 🐖 #5 Spar-Quote des Monats (Einnahmen − Ausgaben). */
export function SparquoteWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const h = computeHome(db);
  const ein = h.monat.einnahmen ?? 0;
  const quote = ein > 0 ? Math.round((h.monat.bilanz / ein) * 100) : null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🐖 Spar-Quote</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("finanzen")} style={{ borderRadius: 12 }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>{quote === null ? "🐖" : quote >= 20 ? "🟢" : quote >= 0 ? "🟡" : "🔴"}</span>
        <span className="wow-row-text">
          <strong>{quote === null ? "Noch keine Einnahmen erfasst" : `${quote}% gespart`}</strong>
          <small>{`Bilanz ${h.monat.bilanz.toFixed(0)} CHF diesen Monat`}</small>
        </span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}

/** 🗂 #6 Zuletzt abgelegte Dokumente. */
export function DokumenteWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const docs = [...(db.dokumente ?? [])].sort((a, b) => (b.datum || "").localeCompare(a.datum || "")).slice(0, 3);
  if (!docs.length) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🗂 Neueste Dokumente</h3>
      {docs.length ? docs.map((d) => (
        <button key={d.id} className="wow-row tappable" onClick={() => onNavigate("dokumente")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">📄</span>
          <span className="wow-row-text"><strong>{d.name}</strong><small>{d.datum ? fmtDate(d.datum) : ""}{d.tags?.length ? ` · ${d.tags.slice(0, 2).join(", ")}` : ""}</small></span>
          <span className="wow-chevron">›</span>
        </button>
      )) : leer("Noch keine Dokumente abgelegt.")}
    </TiltCard>
  );
}

/** 📚 #7 Gerade am Lesen (Bücher mit Status „lesen"). */
export function LeseWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const lesen = (db.buecher ?? []).filter((b) => b.status === "lesen").slice(0, 3);
  if (!lesen.length) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>📚 Gerade am Lesen</h3>
      {lesen.length ? lesen.map((b) => (
        <button key={b.id} className="wow-row tappable" onClick={() => onNavigate("buecher")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">📖</span>
          <span className="wow-row-text"><strong>{b.titel}</strong><small>{b.autor || "—"}</small></span>
          <span className="wow-chevron">›</span>
        </button>
      )) : leer("Kein Buch offen — Zeit für ein neues Kapitel?")}
    </TiltCard>
  );
}

/** 🛒 #8 Einkaufsliste (offene Artikel). */
export function EinkaufWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const offen = (db.einkaufsliste ?? []).filter((e) => !e.done);
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🛒 Einkaufsliste</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("einkaufsliste")} style={{ borderRadius: 12 }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>🛒</span>
        <span className="wow-row-text">
          <strong>{offen.length === 0 ? "Liste abgehakt ✅" : `${offen.length} Artikel offen`}</strong>
          <small>{offen.slice(0, 3).map((e) => e.name).join(", ") || "Nichts zu besorgen"}</small>
        </span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}

/** 🎯 #9 Fokus-Aufgaben (offene To-dos, Priorität zuerst). */
export function FokusAufgabenWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const rang = { hoch: 0, mittel: 1, niedrig: 2 } as const;
  const offen = (db.todos ?? [])
    .filter((t) => !t.done)
    .sort((a, b) => (rang[a.prio] ?? 1) - (rang[b.prio] ?? 1))
    .slice(0, 3);
  if (!offen.length) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🎯 Fokus-Aufgaben</h3>
      {offen.length ? offen.map((t) => (
        <button key={t.id} className="wow-row tappable" onClick={() => onNavigate("fokus")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">{t.prio === "hoch" ? "🔴" : t.prio === "mittel" ? "🟡" : "⚪"}</span>
          <span className="wow-row-text"><strong>{t.text}</strong><small>Priorität {t.prio}</small></span>
          <span className="wow-chevron">›</span>
        </button>
      )) : leer("Keine offenen Aufgaben — alles erledigt. 🎉")}
    </TiltCard>
  );
}

/** 🏁 #10 Challenge-Fortschritt (aktive Lern-Challenge). */
export function ChallengeWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const s = alleStatus(db).aktiv.sort((a, b) => b.pct - a.pct)[0];
  if (!s) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🏁 Challenge</h3>
      {s ? (
        <button className="wow-row tappable" onClick={() => onNavigate("challenges")} style={{ borderRadius: 12 }}>
          <span className="wow-row-ico">{s.c.icon || "🏁"}</span>
          <span className="wow-row-text">
            <strong>{s.c.titel}</strong>
            <small>{`Tag ${Math.min(s.tagNr, s.c.tage)}/${s.c.tage} · ${s.pct}%${s.heuteAbgehakt ? " · heute ✓" : ""}`}</small>
          </span>
          <span className="wow-chevron">›</span>
        </button>
      ) : leer("Keine aktive Challenge — eine 30-Tage-Runde starten?")}
    </TiltCard>
  );
}

/* ============================================================
 * 🧩 Welle 8: 5 weitere „Dein Tag im Blick"-Karten (self-hiding).
 * ============================================================ */

/** 🌙 Heute geschafft — Zusammenfassung der heutigen Aktivität. */
export function HeuteGeschafftWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const heute = iso(new Date());
  const habits = (db.gewohnheiten ?? []).filter((g) => (g.checks ?? []).includes(heute)).length;
  const wasser = (db.gesundheit?.wasser ?? []).filter((w) => w.date === heute).reduce((s, w) => s + w.ml, 0);
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage && (n.geaendert || "").startsWith(heute)).length;
  const teile = [
    habits > 0 ? `${habits} Gewohnheit${habits === 1 ? "" : "en"} ✓` : "",
    wasser > 0 ? `${wasser} ml 💧` : "",
    notizen > 0 ? `${notizen} Notiz${notizen === 1 ? "" : "en"} 📝` : "",
  ].filter(Boolean);
  if (!teile.length) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🌙 Heute geschafft</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("rueckblick")} style={{ borderRadius: 12, width: "100%" }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>🌙</span>
        <span className="wow-row-text"><strong>{teile.join(" · ")}</strong><small>Dein Tag in Zahlen</small></span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}

/** 📆 Nächster Termin (kommendes Kalender-Ereignis). */
export function NaechsterTerminWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const heute = iso(new Date());
  const naechster = (db.kalender ?? [])
    .filter((e) => e.date >= heute)
    .sort((a, b) => (a.date + (a.time || "99")).localeCompare(b.date + (b.time || "99")))[0];
  if (!naechster) return null;
  const tage = Math.max(0, Math.round((Date.parse(naechster.date) - Date.parse(heute)) / 86_400_000));
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>📆 Nächster Termin</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("kalender")} style={{ borderRadius: 12, width: "100%" }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>📆</span>
        <span className="wow-row-text">
          <strong>{naechster.title}</strong>
          <small>{tage === 0 ? "heute" : tage === 1 ? "morgen" : `in ${tage} Tagen`}{naechster.time ? ` · ${naechster.time}` : ""} · {fmtDate(naechster.date)}</small>
        </span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}

/** 💊 Medikamente — Vorrat reicht noch X Tage (warnt bei Knappheit). */
export function MedikamenteWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const meds = (db.gesundheit?.medikamente ?? []).filter((m) => m.proTag > 0);
  if (!meds.length) return null;
  const knapp = meds
    .map((m) => ({ m, tage: Math.floor(m.vorrat / m.proTag) }))
    .sort((a, b) => a.tage - b.tage)[0];
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>💊 Medikamente</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("gesundheit")} style={{ borderRadius: 12, width: "100%" }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>{knapp.tage <= 7 ? "⚠️" : "💊"}</span>
        <span className="wow-row-text">
          <strong>{knapp.m.name}: reicht {knapp.tage} Tag{knapp.tage === 1 ? "" : "e"}</strong>
          <small>{knapp.tage <= 7 ? "Nachschub besorgen" : `${meds.length} Medikament${meds.length === 1 ? "" : "e"} erfasst`}</small>
        </span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}

/** 🩸 Blutdruck — letzter erfasster Wert. */
export function BlutdruckWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const letzter = [...(db.gesundheit?.blutdruck ?? [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  if (!letzter) return null;
  // grobe Ampel nach ESC-Leitlinie (informativ, keine Diagnose)
  const hoch = letzter.sys >= 140 || letzter.dia >= 90;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🩸 Blutdruck</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("gesundheit")} style={{ borderRadius: 12, width: "100%" }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>{hoch ? "🟠" : "🟢"}</span>
        <span className="wow-row-text">
          <strong>{letzter.sys}/{letzter.dia} mmHg{letzter.puls ? ` · ${letzter.puls} bpm` : ""}</strong>
          <small>Zuletzt {fmtDate(letzter.date)}</small>
        </span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}

/** 🚶 Schritte heute (falls erfasst). */
/** 🎬 Filmabend-Idee — geplante Filme aus RED Kino (localStorage-Store). */
export function KinoWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  useDB(); // re-render bei DB-Updates (Store ist localStorage)
  const geplant = leseKino().filter((f) => f.status === "geplant").slice(0, 3);
  if (!geplant.length) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🎬 Filmabend-Idee</h3>
      {geplant.map((f) => (
        <button key={f.id} className="wow-row tappable" onClick={() => onNavigate("kino")} style={{ borderRadius: 12, width: "100%" }}>
          <span className="wow-row-ico">{f.typ === "serie" ? "📺" : "🍿"}</span>
          <span className="wow-row-text"><strong>{f.titel}</strong><small>{[f.jahr || null, f.genre || null, f.regie ? `🎬 ${f.regie}` : null].filter(Boolean).join(" · ") || "geplant"}</small></span>
          <span className="wow-chevron">›</span>
        </button>
      ))}
    </TiltCard>
  );
}

/* 🏋️ Fitness heute: Kalorien/Protein gegen das aktive Ziel — bewusst über
 * ROHE db-Lesezugriffe (kein FitnessState-Import: der zöge Zod/Sanitizer in
 * den Dashboard-Chunk — Muster Befehlspalette/navigationBadges). */
export function FitnessWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const fitness = db.redOs?.fitness;
  const heute = iso(new Date());
  const heutige = (fitness?.mealEntries ?? []).filter((e) => e?.date === heute);
  if (!heutige.length) return null;
  const kcal = Math.round(heutige.reduce((s, e) => s + (e.kcal || 0), 0));
  const protein = Math.round(heutige.reduce((s, e) => s + (e.proteinG || 0), 0));
  const ziel = (fitness?.nutritionGoals ?? []).find((g) => g?.aktiv);
  const anteil = ziel?.kcal ? Math.round((kcal / ziel.kcal) * 100) : null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🏋️ Fitness heute</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("fitness")} style={{ borderRadius: 12, width: "100%" }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>{anteil !== null && anteil >= 100 ? "✅" : "🍽"}</span>
        <span className="wow-row-text">
          <strong>{kcal.toLocaleString("de-CH")}{ziel?.kcal ? ` / ${ziel.kcal.toLocaleString("de-CH")}` : ""} kcal</strong>
          <small>{protein}{ziel?.proteinG ? ` / ${ziel.proteinG}` : ""} g Protein{anteil !== null ? ` · ${anteil} %` : ""}</small>
        </span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}

export function SchritteWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const heute = iso(new Date());
  const eintrag = (db.gesundheit?.schritte ?? []).find((s) => s.date === heute);
  if (!eintrag || eintrag.n <= 0) return null;
  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 10px" }}>🚶 Schritte heute</h3>
      <button className="wow-row tappable" onClick={() => onNavigate("gesundheit")} style={{ borderRadius: 12, width: "100%" }}>
        <span className="wow-row-ico" style={{ fontSize: 20 }}>{eintrag.n >= 10000 ? "🏆" : "🚶"}</span>
        <span className="wow-row-text"><strong>{eintrag.n.toLocaleString("de-CH")} Schritte</strong><small>{eintrag.n >= 10000 ? "Tagesziel erreicht!" : "Ziel: 10 000"}</small></span>
        <span className="wow-chevron">›</span>
      </button>
    </TiltCard>
  );
}
