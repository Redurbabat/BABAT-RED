import type { DB } from "../../../../database/schema";
import { dbStore } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { mitVerifizierung, verifiziere, type VerifyErgebnis } from "../../trust/services/TrustService";
import { verbucheToolVerlauf } from "./ToolCallSettings";
import { WERKZEUG_BY_NAME, type RedToolCall } from "./ToolSchema";
import { validiereArgs, normalisiereZahl } from "./ToolValidation";
import { hatFreigabe } from "../../../../core/kernel";
// Fremd-Domänen NUR lesend importiert (ihre Mutatoren aufrufen — Muster wie
// LoopWerkzeugeService; wir editieren diese Dateien nicht):
import { neueNotiz, sucheNotizen, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { neuesTodo } from "../../../projects/fokus/services/FokusService";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { addEvent } from "../../../projects/kalender/services/KalenderService";
import { addEintrag, monatsBericht } from "../../../finance/finanzen/services/FinanzenService";
import { addZiel } from "../../../projects/ziele/services/ZieleService";

/* ============================================================
 * 🎛 RED Tool-Calling — Ausführer mit Verify-Gate.
 *
 * Ein vom Modell vorgeschlagener Werkzeug-Aufruf (RedToolCall) wird hier zu einer
 * konkreten, NUR-ADDITIVEN Aktion geplant (`planeToolAktion`) und ERST NACH
 * Nutzer-Bestätigung durch das RED-Trust-Verify-Gate angewendet (`fuehreToolAktionAus`
 * → `mitVerifizierung`: verifiziert, verbucht im Trust-Ledger, wendet NUR bei
 * Erfolg an). Der Privat-Leak-Wächter (Passwort/Key/Tresor) gilt immer.
 *
 * BODEN: nichts wird automatisch ausgeführt; keine destruktiven Werkzeuge im
 * Wave-1-Katalog (alle legen nur NEUE Einträge an); keine privaten Speicher.
 * ============================================================ */

export type AktionKind = "notiz" | "text";

export interface ToolAktion {
  callId: string;
  toolId: string;
  toolName: string;
  /** Menschenlesbare Zusammenfassung für den Bestätigungs-Dialog. */
  label: string;
  /** Detail-Text (mehrzeilig) fürs UI. */
  detail: string;
  kind: AktionKind;
  /** Payload für den Verifier (Leer-/Leak-Prüfung). */
  payload: { titel?: string; text?: string };
  schreibt: boolean;
  kritisch: boolean;
  mutator: (db: DB) => void;
  /** Gesetzt, wenn die Argumente ungültig sind → Aktion ist blockiert. */
  fehler?: string;
}

/* ===== Argument-Helfer (robust gegen String/Number-Varianten der Modelle) ===== */
function str(v: unknown): string {
  return v === undefined || v === null ? "" : String(v).trim();
}
// Robuster Zahlen-Parser (Schweizer Apostroph-Tausender/Komma-Dezimal) — EINE Quelle
// in ToolValidation, damit Gate und Validierung dieselbe Zahl sehen (kein Drift).
const num = normalisiereZahl;
/** Ist `s` ein ECHTES Kalenderdatum (YYYY-MM-DD)? Fängt 2026-06-31 / 2026-13-45 ab. */
function istEchtesDatum(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T12:00:00");
  return !Number.isNaN(d.getTime()) && iso(d) === s;
}
/** Datum normalisieren: echtes YYYY-MM-DD → unverändert; sonst (leer/ungültig) → heute. */
function datum(v: unknown): string {
  const s = str(v);
  return istEchtesDatum(s) ? s : iso(new Date());
}
/** Uhrzeit normalisieren: HH:MM, sonst Fallback. */
function zeit(v: unknown, fallback: string): string {
  const s = str(v);
  return /^\d{1,2}:\d{2}$/.test(s) ? s.padStart(5, "0") : fallback;
}
/** +1h auf eine HH:MM-Zeit (für den Standard-Termin-Endpunkt). Wickelt NICHT über
 * Mitternacht (der Termin liegt am selben Tag → eine rückwärts laufende Endzeit wäre
 * ungültig): ab 23:xx wird auf 23:59 desselben Tages gekappt. */
function plusEineStunde(hhmm: string): string {
  const [h, m] = hhmm.split(":").map((x) => parseInt(x, 10));
  if (h >= 23) return "23:59";
  return `${String(h + 1).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Plant eine schreibende Aktion aus einem Werkzeug-Aufruf (ohne sie anzuwenden).
 * Liefert null für unbekannte oder rein lesende Werkzeuge. */
export function planeToolAktion(call: RedToolCall): ToolAktion | null {
  const def = WERKZEUG_BY_NAME[call.name];
  if (!def || !def.schreibt) return null;
  const a = call.args || {};
  // Schema-Validierung (enum/Zahl/Pflichtfeld) als Verteidigung in der Tiefe — fängt
  // z. B. einen ungültigen Buchungs-`typ` ab, statt ihn still zu „aus" zu verstümmeln.
  const schemaFehler = validiereArgs(def, a).join(" · ") || undefined;
  const basis = {
    callId: call.id || "",
    toolId: def.id,
    toolName: def.name,
    schreibt: true,
    kritisch: !!def.kritisch,
  };

  switch (call.name) {
    case "notiz_anlegen": {
      const titel = str(a.titel);
      const inhalt = str(a.inhalt);
      const fehler = titel ? undefined : "Titel fehlt.";
      return {
        ...basis, kind: "notiz",
        label: `📝 Notiz anlegen: „${titel.slice(0, 60) || "(ohne Titel)"}"`,
        detail: inhalt ? inhalt.slice(0, 400) : "(kein Inhalt)",
        payload: { titel, text: inhalt },
        mutator: (db) => neueNotiz(titel, "inbox", inhalt).mutator(db),
        fehler: fehler ?? schemaFehler,
      };
    }
    case "todo_anlegen": {
      const text = str(a.text);
      const prio = ["hoch", "mittel", "niedrig"].includes(str(a.prio)) ? (str(a.prio) as "hoch" | "mittel" | "niedrig") : "mittel";
      return {
        ...basis, kind: "text",
        label: `✅ Aufgabe anlegen: „${text.slice(0, 60)}"`,
        detail: `Priorität: ${prio}`,
        payload: { text },
        mutator: (db) => neuesTodo(text, prio)(db),
        fehler: (text ? undefined : "Aufgaben-Text fehlt.") ?? schemaFehler,
      };
    }
    case "erinnerung_anlegen": {
      const text = str(a.text);
      const d = datum(a.datum);
      const t = zeit(a.zeit, "09:00");
      return {
        ...basis, kind: "text",
        label: `⏰ Erinnerung: „${text.slice(0, 50)}"`,
        detail: `${d} um ${t}`,
        payload: { text },
        mutator: (db) => addErinnerung(text, d, t, "einmal")(db),
        fehler: (text ? undefined : "Erinnerungs-Text fehlt.") ?? schemaFehler,
      };
    }
    case "termin_anlegen": {
      const titel = str(a.titel);
      const d = datum(a.datum);
      const start = zeit(a.startzeit, "09:00");
      const ende = /^\d{1,2}:\d{2}$/.test(str(a.endzeit)) ? zeit(a.endzeit, start) : plusEineStunde(start);
      const ort = str(a.ort);
      return {
        ...basis, kind: "text",
        label: `📅 Termin: „${titel.slice(0, 50)}"`,
        detail: `${d} ${start}–${ende}${ort ? " · " + ort : ""}`,
        payload: { text: titel },
        mutator: (db) => addEvent({ title: titel, date: d, endDate: d, time: start, endTime: ende, ort, catId: "k1", recur: "none", recurUntil: "", note: "Von RED Werkzeugen angelegt" })(db),
        fehler: (titel ? undefined : "Termin-Titel fehlt.") ?? schemaFehler,
      };
    }
    case "ziel_anlegen": {
      const titel = str(a.titel);
      const kat = str(a.kategorie) || "Allgemein";
      const frist = /^\d{4}-\d{2}-\d{2}$/.test(str(a.frist)) && istEchtesDatum(str(a.frist)) ? str(a.frist) : "";
      const warum = str(a.warum);
      return {
        ...basis, kind: "text",
        label: `🎯 Ziel anlegen: „${titel.slice(0, 60)}"`,
        detail: `${kat}${frist ? " · bis " + frist : ""}${warum ? " · warum: " + warum.slice(0, 60) : ""}`,
        payload: { text: `${titel} ${warum}`.trim() },
        mutator: (db) => addZiel({ txt: titel, kat, frist, pct: 0, milestonesText: "", warum: warum || undefined })(db),
        fehler: (titel ? undefined : "Ziel-Titel fehlt.") ?? schemaFehler,
      };
    }
    case "buchung_erfassen": {
      const betrag = num(a.betrag);
      const typ = str(a.typ) === "ein" ? "ein" : "aus";
      const kat = str(a.kategorie) || "Sonstiges";
      const d = datum(a.datum);
      const notiz = str(a.notiz);
      // Betrag-Prüfung zuerst; sonst der Schema-Fehler (fängt u. a. ein ungültiges `typ` ab,
      // das sonst still als Ausgabe verbucht würde).
      const fehler = (!Number.isFinite(betrag) || betrag <= 0 ? "Betrag ungültig (muss > 0 sein)." : undefined) ?? schemaFehler;
      return {
        ...basis, kind: "text",
        label: `${typ === "ein" ? "💰 Einnahme" : "💸 Ausgabe"}: CHF ${Number.isFinite(betrag) ? betrag.toFixed(2) : "?"} · ${kat}`,
        detail: `${d}${notiz ? " · " + notiz : ""}`,
        payload: { text: `${kat} ${notiz}`.trim() },
        mutator: (db) => addEintrag({ betrag, typ, kat, date: d, note: notiz })(db),
        fehler,
      };
    }
    default:
      return null;
  }
}

/** Wendet eine geplante Aktion durch das RED-Trust-Verify-Gate an (verifiziert,
 * verbucht im Ledger, wendet NUR bei Erfolg an). Nutzt den globalen Store. */
export function fuehreToolAktionAus(aktion: ToolAktion): VerifyErgebnis {
  if (aktion.fehler) {
    // Blockierte Aktion (ungültige Argumente) transparent im Verlauf festhalten.
    dbStore.update((db) => verbucheToolVerlauf(db, aktion.toolId, aktion.label, false, aktion.fehler!));
    return { ok: false, gruende: [aktion.fehler] };
  }
  let erg: VerifyErgebnis = { ok: false, gruende: ["nicht ausgeführt"] };
  dbStore.update((db) => {
    erg = mitVerifizierung(db, `tool:${aktion.toolId}`, aktion.label, aktion.kind, aktion.payload, aktion.mutator);
    verbucheToolVerlauf(db, aktion.toolId, aktion.label, erg.ok, erg.gruende[0] || "");
  });
  return erg;
}

/** Verifiziert eine geplante Aktion, OHNE sie anzuwenden (für die Vorschau im UI). */
export function pruefeToolAktion(aktion: ToolAktion): VerifyErgebnis {
  if (aktion.fehler) return { ok: false, gruende: [aktion.fehler] };
  return verifiziere(aktion.kind, aktion.payload);
}

/** Führt ein LESENDES Werkzeug sofort aus (kein Gate nötig) und liefert einen
 * kurzen Ergebnis-Text. Wave 1: nur `notiz_suchen` (nicht-private Notizen). */
export function fuehreLeseWerkzeug(db: DB, call: RedToolCall): string {
  if (call.name === "notiz_suchen") {
    const q = str(call.args.suche);
    if (!q) return "🔍 Kein Suchbegriff angegeben.";
    const treffer = sucheNotizen(leseRedOs(db).notizen, q).slice(0, 5);
    if (!treffer.length) return `🔍 Keine Notiz zu „${q}" gefunden.`;
    return `🔍 ${treffer.length} Treffer zu „${q}":\n` + treffer.map((n) => `- ${n.titel}`).join("\n");
  }
  if (call.name === "finanz_lesen") {
    // 🛡 Consent-Matrix: gleiche Freigabe wie der CoreSnapshot-Pfad — das Werkzeug
    // darf die Matrix nicht umgehen (Einstellungen → Freigaben → ki.finanzen).
    if (!hatFreigabe(db, "ki.finanzen")) return "💰 Finanz-Zugriff ist nicht freigegeben (Einstellungen → Freigaben).";
    const monat = /^\d{4}-\d{2}$/.test(str(call.args.monat)) ? str(call.args.monat) : iso(new Date()).slice(0, 7);
    const b = monatsBericht(db.finanzen?.eintraege ?? [], monat);
    const top = b.topKategorien.slice(0, 3).map((k) => `${k.kat} CHF ${k.summe.toFixed(0)}`).join(", ");
    return `💰 Finanzen ${monat}: Einnahmen CHF ${b.einnahmen.toFixed(0)}, Ausgaben CHF ${b.ausgaben.toFixed(0)}, Bilanz CHF ${b.bilanz.toFixed(0)} (${b.anzahl} Buchungen).${top ? " Top-Ausgaben: " + top + "." : ""}`;
  }
  if (call.name === "todo_lesen") {
    const offen = (db.todos ?? []).filter((t) => !t.done);
    if (!offen.length) return "✅ Keine offenen Aufgaben.";
    return `✅ ${offen.length} offene Aufgabe(n):\n` + offen.slice(0, 10).map((t) => `- ${t.text} (${t.prio})`).join("\n");
  }
  if (call.name === "gewohnheit_lesen") {
    const heute = iso(new Date());
    const gew = db.gewohnheiten ?? [];
    if (!gew.length) return "🔁 Keine Gewohnheiten angelegt.";
    const zeilen = gew.slice(0, 12).map((g) => `- ${g.ico || "•"} ${g.name}: ${(g.checks ?? []).includes(heute) ? "✓ heute erledigt" : "offen"}`);
    return `🔁 Gewohnheiten heute:\n` + zeilen.join("\n");
  }
  if (call.name === "kalender_lesen") {
    const heute = iso(new Date());
    const tage = Number.isFinite(num(call.args.tage)) ? Math.max(1, Math.min(365, Math.round(num(call.args.tage)))) : 14;
    const grenze = iso(new Date(Date.now() + tage * 86_400_000));
    const kommend = (db.kalender ?? [])
      .filter((e) => e.date && e.date >= heute && e.date <= grenze)
      .sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")))
      .slice(0, 8);
    if (!kommend.length) return `📅 Keine Termine in den nächsten ${tage} Tagen.`;
    return `📅 ${kommend.length} kommende Termine:\n` + kommend.map((e) => `- ${e.date}${e.time ? " " + e.time : ""}: ${e.title}${e.ort ? " @ " + e.ort : ""}`).join("\n");
  }
  return "Unbekanntes Lese-Werkzeug.";
}
