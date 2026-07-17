import type { DB, LoopAufgabe, LoopWiederkehrend } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso, DATUM_MARKER_SRC, findeDatumInZeile } from "../../../../utils/date";
import { verifiziere } from "../../trust/services/TrustService";
import { neuesTodo } from "../../../projects/fokus/services/FokusService";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { addEvent } from "../../../projects/kalender/services/KalenderService";
import { darfWerkzeug, type LoopWerkzeug } from "./LoopAgentsService";
import { loopState, addAufgabe, istKritisch, loopTrace } from "./LoopKernService";
import { leseLoop } from "./LoopLeser";

/* ============================================================
 * 🔄 RED Loop OS — die Übernahme-WERKZEUGE + Statistik + Wiederkehrend
 * (Welle-7-Split; bewusst OHNE Engine-/KI-Importe, damit der Conductor
 * diesen Pfad ohne den schweren Runner-Graphen laden kann).
 *
 * EIN Übernahme-Skelett für alle Werkzeuge (Review-Fix W7):
 * nur bei Status „fertig", nur 1× je Lauf, Berechtigungs-Check,
 * Verifier je Zeile. ⚠️ Kritische Zeilen (löschen/zahlen/…) werden
 * NIE automatisch materialisiert — sie bleiben in der Ergebnis-Notiz
 * und der Nutzer behandelt sie dort (Review-Fix W8: ehrlich benannt,
 * es entsteht KEIN eigenes Gate). ⚠️ KEINE Ledger-Buchung: die Buttons
 * sind NUTZER-Aktionen — sie dürfen die Trust-Stufe nicht aufblähen.
 * ============================================================ */

// Nicht-global (per-Zeile) — .replace bleibt zustandslos. Muster aus der
// EINEN Quelle (utils/date) — kein Drift mit Future Memory.
const DATUM_MARKER = new RegExp(DATUM_MARKER_SRC);

/** Deterministisch: Aktions-Zeilen aus einem Lauf-Ergebnis ziehen
 * („- …", „1. …", „TODO: …"), Kappe 8 — keine KI, kein Ratespiel.
 * Zeilen mit @Datum-Marker sind Termine (ziehTermine), keine To-Dos. */
export function ziehAktionen(ergebnis: string): string[] {
  const out: string[] = [];
  for (const roh of (ergebnis || "").split("\n")) {
    const m = roh.trim().match(/^(?:[-*•]|\d+[.)]|todo:?)\s+(.{3,140})$/i);
    if (m && !findeDatumInZeile(m[1])) out.push(m[1].trim()); // @Datum → Termin, kein To-Do
    if (out.length >= 8) break;
  }
  return out;
}

/** Deterministisch: Aktions-Zeilen MIT @YYYY-MM-DD-Marker (OS-Muster aus
 * Future Memory) → Termin-Kandidaten für Erinnerungen/Kalender. Kappe 8. */
/** Ist `s` ein ECHTES Kalenderdatum (YYYY-MM-DD)? Fängt @2026-06-31 / @2026-13-45 ab,
 * die sonst als Erinnerung/Termin mit ungültigem Datum materialisiert würden. */
function istGueltigesDatum(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const dt = new Date(s + "T12:00:00");
  return !Number.isNaN(dt.getTime()) && iso(dt) === s;
}

export function ziehTermine(ergebnis: string): { text: string; datum: string }[] {
  const out: { text: string; datum: string }[] = [];
  for (const roh of (ergebnis || "").split("\n")) {
    const m = roh.trim().match(/^(?:[-*•]|\d+[.)]|todo:?)\s+(.+)$/i);
    if (!m) continue;
    const d = m[1].match(DATUM_MARKER);
    if (!d || !istGueltigesDatum(d[1])) continue; // syntaktisch ok, aber kalendarisch ungültig → überspringen
    const text = m[1].replace(DATUM_MARKER, "").replace(/\s{2,}/g, " ").trim();
    if (text.length >= 3) out.push({ text: text.slice(0, 140), datum: d[1] });
    if (out.length >= 8) break;
  }
  return out;
}

/* ===== Das EINE Übernahme-Skelett ===== */
interface UebernahmeConfig<T> {
  werkzeug: LoopWerkzeug;
  flag: "aktionenUebernommen" | "erinnerungenUebernommen" | "termineUebernommen";
  zieh: (ergebnis: string) => T[];
  textVon: (item: T) => string;
  wende: (db: DB, a: LoopAufgabe, item: T) => void;
  zielName: string; // fürs Trace, z. B. "Aufgaben (RED Fokus)"
}

function uebernehmeMit<T>(aufgabeId: string, cfg: UebernahmeConfig<T>) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === aufgabeId);
    if (!a || a.status !== "fertig" || !a.ergebnis || a[cfg.flag]) return;
    if (!darfWerkzeug(a.agent, cfg.werkzeug)) {
      loopTrace(l, { aufgabeId, zyklus: a.zyklen, phase: "gate", agent: a.agent, text: `Agent „${a.agent}" hat keine ${cfg.werkzeug}-Berechtigung — nichts übernommen`, ok: false });
      return;
    }
    const items = cfg.zieh(a.ergebnis);
    if (!items.length) return;
    let ok = 0, kritischRaus = 0, verifyRaus = 0;
    for (const item of items) {
      const text = cfg.textVon(item);
      // Kritische Zeilen werden NIE automatisch materialisiert (bleiben in der
      // Notiz); Verifier-Fehlschläge (z. B. Leak) ebenso — beide gezählt und
      // im Trace genannt, damit nichts still verschwindet (Review-Fix W8).
      if (istKritisch(text)) { kritischRaus += 1; continue; }
      if (verifiziere("text", { text }).ok) { cfg.wende(db, a, item); ok += 1; }
      else verifyRaus += 1;
    }
    a[cfg.flag] = true;
    const zusatz = [
      kritischRaus ? `${kritischRaus} kritische Zeile${kritischRaus === 1 ? "" : "n"} übersprungen (bleiben in der Notiz)` : "",
      verifyRaus ? `${verifyRaus} vom Verifier abgelehnt` : "",
    ].filter(Boolean).join(" · ");
    loopTrace(l, { aufgabeId, zyklus: a.zyklen, phase: "gate", agent: a.agent, text: `→ ${ok}/${items.length} als ${cfg.zielName} übernommen${zusatz ? " · " + zusatz : ""}`, ok: ok > 0 });
  };
}

/** Aktions-Zeilen → To-Dos (RED Fokus). */
export function uebernehmeAktionen(aufgabeId: string) {
  return uebernehmeMit<string>(aufgabeId, {
    werkzeug: "aufgabe", flag: "aktionenUebernommen", zieh: ziehAktionen,
    textVon: (t) => t, zielName: "Aufgaben (RED Fokus)",
    wende: (db, _a, text) => neuesTodo(text)(db),
  });
}

/** @Datum-Zeilen → Erinnerungen (09:00, einmalig). */
export function uebernehmeErinnerungen(aufgabeId: string) {
  return uebernehmeMit<{ text: string; datum: string }>(aufgabeId, {
    werkzeug: "erinnerung", flag: "erinnerungenUebernommen", zieh: ziehTermine,
    textVon: (t) => t.text, zielName: "Erinnerungen (09:00)",
    wende: (db, _a, t) => addErinnerung(t.text, t.datum, "09:00", "einmal")(db),
  });
}

/** @Datum-Zeilen → echte Kalender-Termine (09:00–10:00, Kategorie Standard). */
export function uebernehmeTermine(aufgabeId: string) {
  return uebernehmeMit<{ text: string; datum: string }>(aufgabeId, {
    werkzeug: "termin", flag: "termineUebernommen", zieh: ziehTermine,
    textVon: (t) => t.text, zielName: "Kalender-Termine (09:00)",
    wende: (db, a, t) => addEvent({ title: t.text, date: t.datum, endDate: t.datum, time: "09:00", endTime: "10:00", ort: "", catId: "k1", recur: "none", recurUntil: "", note: `RED Loop: ${a.ziel.slice(0, 80)}` })(db),
  });
}

/* ===== 📈 Loop-Statistik (Welle 5): reine Ableitung fürs Governance-Panel ===== */

export interface LoopTypStatistik {
  typ: string;
  laeufe: number; // beendete Läufe (fertig/gestoppt/fehler)
  fertig: number;
  quote: number; // fertig / laeufe
  mittelZyklen: number;
  mittelKostenUsd: number;
  mittelDauerMin: number | null; // null = keine Dauer messbar
}

/** Statistik je Aufgabentyp aus den beendeten Läufen — reine Ableitung,
 * kein neuer Speicher (pure Funktion, unit-testbar). */
export function loopStatistik(aufgaben: LoopAufgabe[]): LoopTypStatistik[] {
  const gruppen = new Map<string, LoopAufgabe[]>();
  for (const a of aufgaben) {
    if (a.status !== "fertig" && a.status !== "gestoppt" && a.status !== "fehler") continue;
    gruppen.set(a.typ, [...(gruppen.get(a.typ) ?? []), a]);
  }
  const out: LoopTypStatistik[] = [];
  for (const [typ, liste] of gruppen) {
    const dauern = liste
      .filter((a) => a.gestartet && a.beendet)
      .map((a) => (new Date(a.beendet!).getTime() - new Date(a.gestartet!).getTime()) / 60_000)
      .filter((m) => m >= 0);
    const fertig = liste.filter((a) => a.status === "fertig").length;
    out.push({
      typ,
      laeufe: liste.length,
      fertig,
      quote: liste.length ? fertig / liste.length : 0,
      mittelZyklen: liste.reduce((s, a) => s + a.zyklen, 0) / liste.length,
      mittelKostenUsd: liste.reduce((s, a) => s + a.kosten, 0) / liste.length,
      mittelDauerMin: dauern.length ? dauern.reduce((s, m) => s + m, 0) / dauern.length : null,
    });
  }
  return out.sort((a, b) => b.laeufe - a.laeufe);
}

/* ===== 🔁 Wiederkehrend (Welle 3): Conductor legt fällige Aufgaben in die Queue ===== */

export function leseWiederkehrend(db: DB): LoopWiederkehrend[] {
  return leseLoop(db).wiederkehrend ?? [];
}

export function addWiederkehrend(ziel: string, agent = "pm", tage = 7) {
  return (db: DB) => {
    if (!ziel.trim()) return;
    const l = loopState(db);
    l.wiederkehrend = [...(l.wiederkehrend ?? []), { id: uid(), ziel: ziel.trim(), agent, tage: Math.max(1, Math.round(tage)) }].slice(0, 12);
  };
}

export function delWiederkehrend(id: string) {
  return (db: DB) => {
    const l = loopState(db);
    l.wiederkehrend = (l.wiederkehrend ?? []).filter((w) => w.id !== id);
  };
}

/** Legt fällige wiederkehrende Aufgaben als „offen" in die Queue — NUR anlegen,
 * NIE starten (kein heimlicher KI-Aufruf/keine Kosten ohne den Nutzer).
 * Wird vom Conductor-Tick gerufen; respektiert Not-Aus und dedupliziert.
 * Tagesgrenze LOKAL via iso() — nie toISOString().slice (Review-Fix W7). */
export function legeFaelligeAufgabenAn(db: DB): number {
  const l = loopState(db);
  if (l.notAus) return 0;
  const heute = iso(new Date());
  let n = 0;
  for (const w of l.wiederkehrend ?? []) {
    if (w.letzter === heute) continue;
    // `w.letzter` und `heute` sind LOKALE iso()-Datumsstrings — beide Enden lokal am
    // Mittag vergleichen (nie `new Date("YYYY-MM-DD")` = UTC-Mitternacht gegen Date.now()
    // rechnen: das driftete je Zeitzone um einen Tag).
    const faellig = !w.letzter || (new Date(heute + "T12:00").getTime() - new Date(w.letzter + "T12:00").getTime()) / 86_400_000 >= w.tage;
    if (!faellig) continue;
    const offenSchon = l.aufgaben.some((a) => a.ziel === w.ziel && (a.status === "offen" || a.status === "laufend" || a.status === "warte_gate"));
    if (offenSchon) { w.letzter = heute; continue; }
    addAufgabe(w.ziel, w.agent).mutator(db);
    w.letzter = heute;
    n += 1;
  }
  if (n) loopTrace(l, { aufgabeId: "-", zyklus: 0, phase: "plan", text: `🔁 Conductor: ${n} wiederkehrende Aufgabe(n) in die Queue gelegt (offen — Start im Loop OS)`, ok: true });
  return n;
}
