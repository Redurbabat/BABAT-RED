import type { DB, AutomationRegel } from "../../../database/schema";
import { dbStore, uid } from "../../../database/store";
import { iso } from "../../../utils/date";
import { on, hatFreigabe, KERNEL_EVENTS, type KernelEvent, type KernelEventName } from "../../../core/kernel";
import { ros } from "../../brain/wissen/services/WissenService";
import { neueNotiz } from "../../brain/wissen/services/WissenService";
import { addEvent } from "../../projects/kalender/services/KalenderService";
import { ollamaEinzelAnfrage } from "../agenten/services/OllamaService";

/* ============================================================
 * ⚡ Automation Engine (Wenn→Dann) — OS-Fahrplan Stufe 1c.
 * Der Nutzer verbindet Kernel-Events mit Aktionen aus einem festen
 * Katalog BESTEHENDER Mutatoren. Deterministisch und lokal; die eine
 * KI-Aktion läuft nur mit der Freigabe "automation.ki" (Kernel).
 * Ausgeführte Regeln werden im Automatik-Log sichtbar gemacht.
 * ============================================================ */

export interface AktionDef {
  id: string;
  ico: string;
  label: string;
  hinweis: string;
  /** Für welche Events diese Aktion sinnvoll ist. */
  passtZu: KernelEventName[];
  /** Braucht die Freigabe automation.ki. */
  ki?: boolean;
}

export const AKTIONEN: AktionDef[] = [
  {
    id: "log", ico: "🧾", label: "Im Automatik-Log festhalten",
    hinweis: "Schreibt das Ereignis sichtbar ins Log (RED AI → Automatik).",
    passtZu: ["notiz.neu", "aufgabe.neu", "dokument.neu", "karte.gelernt", "buchung.neu", "lernen.session.fertig", "lexis.wort.falsch", "finanz.budget.ueber", "redmax.build.fertig"],
  },
  {
    id: "kalender", ico: "◷", label: "Kalender-Eintrag heute anlegen",
    hinweis: "Legt die neue Aufgabe als Termin für heute an.",
    passtZu: ["aufgabe.neu"],
  },
  {
    id: "brainnotiz", ico: "□", label: "Notiz im Brain anlegen",
    hinweis: "Legt eine Inbox-Notiz mit Verweis auf das neue Dokument an.",
    passtZu: ["dokument.neu"],
  },
  {
    id: "ki.zusammenfassung", ico: "AI", label: "KI-Kurzfassung ins Log",
    hinweis: "Die KI fasst die neue Notiz in 1–2 Sätzen zusammen (Freigabe nötig).",
    passtZu: ["notiz.neu"], ki: true,
  },
];

/* ===== Regeln lesen/ändern ===== */

export function leseRegeln(db: DB): AutomationRegel[] {
  return db.redOs?.automationRegeln ?? [];
}

export function addRegel(wennEvent: KernelEventName, dannAktion: string) {
  return (db: DB) => {
    const r = ros(db);
    if (!r.automationRegeln) r.automationRegeln = [];
    r.automationRegeln.push({ id: uid(), wennEvent, dannAktion, aktiv: true, erstellt: iso(new Date()) });
  };
}

export function toggleRegel(id: string) {
  return (db: DB) => {
    const r = ros(db);
    r.automationRegeln = (r.automationRegeln ?? []).map((x) => (x.id === id ? { ...x, aktiv: !x.aktiv } : x));
  };
}

export function delRegel(id: string) {
  return (db: DB) => {
    const r = ros(db);
    r.automationRegeln = (r.automationRegeln ?? []).filter((x) => x.id !== id);
  };
}

/* ===== Ausführung ===== */

function logHinweis(text: string) {
  return (db: DB) => {
    ros(db).automatikLog.unshift({ id: uid(), zeit: new Date().toISOString(), typ: "hinweis", text: text.slice(0, 200) });
  };
}

function eventLabel(name: KernelEventName): string {
  return KERNEL_EVENTS[name]?.label ?? name;
}

/** Kettenschutz: Aktionen können selbst Events auslösen (brainnotiz → notiz.neu).
 * Mehr als 3 verschachtelte Regel-Läufe werden abgebrochen. */
let kettenTiefe = 0;

async function fuehreAktionAus(regel: AutomationRegel, ev: KernelEvent): Promise<void> {
  const db = dbStore.getSnapshot();
  const aktion = AKTIONEN.find((a) => a.id === regel.dannAktion);
  if (!aktion) return;

  if (aktion.ki && !hatFreigabe(db, "automation.ki")) {
    dbStore.update(logHinweis(`⚡ Regel übersprungen (KI-Freigabe aus): ${eventLabel(ev.name as KernelEventName)} → ${aktion.label}`));
    return;
  }

  switch (aktion.id) {
    case "log":
      dbStore.update(logHinweis(`⚡ ${eventLabel(ev.name as KernelEventName)}: ${ev.detail}`));
      return;
    case "kalender":
      dbStore.update(addEvent({ title: ev.detail || "Neue Aufgabe", date: iso(new Date()), endDate: "", time: "", endTime: "", ort: "", catId: "", recur: "none", recurUntil: "", note: "⚡ Automatisch aus Aufgabe angelegt" }));
      dbStore.update(logHinweis(`⚡ Kalender-Eintrag angelegt: ${ev.detail}`));
      return;
    case "brainnotiz": {
      const { mutator } = neueNotiz(`Dokument: ${ev.detail}`, "inbox", `Neues Dokument **${ev.detail}** wurde abgelegt.\n\n- [ ] Einsortieren / verschlagworten\n`);
      dbStore.update(mutator);
      dbStore.update(logHinweis(`⚡ Brain-Notiz angelegt für Dokument: ${ev.detail}`));
      return;
    }
    case "ki.zusammenfassung": {
      const notiz = (db.redOs?.notizen ?? []).find((n) => n.titel === ev.detail);
      if (!notiz || !notiz.inhalt.trim()) return;
      try {
        const text = await ollamaEinzelAnfrage(
          db,
          "Fasse die Notiz in 1-2 deutschen Sätzen zusammen. Nur die Kernaussage, keine Floskeln.",
          `Titel: ${notiz.titel}\n\n${notiz.inhalt.slice(0, 2000)}`
        );
        dbStore.update(logHinweis(`⚡ KI zu „${notiz.titel}": ${text.trim()}`));
      } catch (e) {
        dbStore.update(logHinweis(`⚡ KI-Kurzfassung fehlgeschlagen: ${e instanceof Error ? e.message : "KI nicht erreichbar"}`));
      }
      return;
    }
  }
}

let gestartet = false;

/** Einmalig beim App-Start registrieren (App.tsx, dynamischer Import). */
export function starteAutomation(): void {
  if (gestartet) return;
  gestartet = true;
  on("*", (ev) => {
    if (ev.name === "tab.gewechselt") return; // Navigation löst keine Regeln aus
    if (kettenTiefe >= 3) return;
    const regeln = leseRegeln(dbStore.getSnapshot()).filter((r) => r.aktiv && r.wennEvent === ev.name);
    if (!regeln.length) return;
    kettenTiefe++;
    Promise.allSettled(regeln.map((r) => fuehreAktionAus(r, ev))).finally(() => { kettenTiefe--; });
  });
}
