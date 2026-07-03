import type { DB } from "../../../database/schema";
import { formatCHF } from "../../../utils/format";
import { iso } from "../../../utils/date";
import { computeHome, greeting } from "../../home/services/HomeService";
import { lernStatistik, anstehendePruefungen, noteSechsFortschritt } from "../../lernen/services/LernenService";
import { leseRedOs, offeneAufgaben } from "../../wissen/services/WissenService";

/* ============================================================
 * RED Nexus — die zentrale Übersicht, die ALLE Spaces verbindet.
 * Rein ableitend aus bestehenden Services (keine neuen Daten),
 * damit es EINE Wahrheit bleibt. Siehe Idee 200/700 "RED Nexus".
 * ============================================================ */

export interface SpaceKachel {
  id: string;
  label: string;
  emoji: string;
  tab: string;
  wert: string;
  unterzeile: string;
  farbe?: string;
  alarm?: boolean;
}

export function computeSpaces(db: DB): SpaceKachel[] {
  const h = computeHome(db);
  const stat = lernStatistik(db);
  const r = leseRedOs(db);
  const naechsterTermin = h.upcoming[0];
  const gesundheit = db.gesundheit || { gewicht: [], schlaf: [], blutdruck: [], wasser: [] };
  const letztesGewicht = gesundheit.gewicht?.[gesundheit.gewicht.length - 1];

  return [
    {
      id: "schule", label: "Schule", emoji: "🎓", tab: "schule",
      wert: h.avgNote ? h.avgNote.toFixed(2) : "—",
      unterzeile: h.hausaufgaben.length ? `${h.hausaufgaben.length} offene Hausaufgaben` : "keine offenen HA",
      alarm: h.hausaufgaben.some((x) => x.ueberfaellig),
    },
    {
      id: "lernen", label: "Lernen", emoji: "🎒", tab: "lernen",
      wert: `${stat.heuteFaellig}`,
      unterzeile: stat.heuteFaellig ? "Karten heute fällig" : "alles wiederholt",
      farbe: stat.heuteFaellig ? "#e8b339" : "#3fb950",
    },
    {
      id: "finanzen", label: "Finanzen", emoji: "💰", tab: "finanzen",
      wert: `${h.monat.bilanz >= 0 ? "+" : ""}${formatCHF(h.monat.bilanz)}`,
      unterzeile: "Monats-Bilanz",
      farbe: h.monat.bilanz >= 0 ? "#3fb950" : "#e5534b",
      alarm: h.monat.bilanz < 0,
    },
    {
      id: "wissen", label: "Wissen", emoji: "🧠", tab: "wissen",
      wert: `${r.notizen.filter((n) => !n.vorlage).length}`,
      unterzeile: "Notizen im Zweitgehirn",
    },
    {
      id: "gewohnheiten", label: "Gewohnheiten", emoji: "🏅", tab: "gewohnheiten",
      wert: `${h.habitsDone}/${h.habitsTotal}`,
      unterzeile: "heute erledigt",
      farbe: h.habitsTotal && h.habitsDone === h.habitsTotal ? "#3fb950" : undefined,
    },
    {
      id: "kalender", label: "Kalender", emoji: "📅", tab: "kalender",
      wert: naechsterTermin ? naechsterTermin.date.slice(8, 10) + "." + naechsterTermin.date.slice(5, 7) : "—",
      unterzeile: naechsterTermin ? naechsterTermin.title.slice(0, 24) : "keine Termine",
    },
    {
      id: "gesundheit", label: "Gesundheit", emoji: "💪", tab: "gesundheit",
      wert: letztesGewicht ? `${letztesGewicht.kg} kg` : "—",
      unterzeile: letztesGewicht ? "letztes Gewicht" : "keine Daten",
    },
    {
      id: "redai", label: "RED AI", emoji: "🤖", tab: "redai",
      wert: `${r.automatikLog.length}`,
      unterzeile: "Automatik-Hinweise",
    },
  ];
}

/* ===== Verbindungen: Zusammenhänge zwischen den Spaces sichtbar machen ===== */
export interface Verbindung {
  icon: string;
  text: string;
  tab: string;
  dringlich: boolean;
}

export function verbindungen(db: DB): Verbindung[] {
  const out: Verbindung[] = [];
  const h = computeHome(db);
  const pruef = anstehendePruefungen(db);
  const r = leseRedOs(db);

  // Prüfung bald + Karten fällig → lernen
  pruef.filter((p) => p.inTagen <= 7).forEach((p) => {
    if (p.faelligImFach > 0) {
      out.push({
        icon: "🔗", dringlich: p.inTagen <= 3, tab: "lernen",
        text: `Prüfung „${p.titel}" ${p.inTagen === 0 ? "heute" : p.inTagen === 1 ? "morgen" : `in ${p.inTagen} Tagen`} — ${p.faelligImFach} Karten fällig. Jetzt wiederholen.`,
      });
    } else if (p.kartenImFach === 0) {
      out.push({
        icon: "🔗", dringlich: p.inTagen <= 3, tab: "lernen",
        text: `Prüfung „${p.titel}" naht, aber noch keine Lernkarten im Fach ${p.fachName}. Karten anlegen.`,
      });
    }
  });

  // Schwächstes Fach unter 5.0 → Fokus
  const schwach = noteSechsFortschritt(db).find((f) => f.schnitt > 0 && f.schnitt < 5);
  if (schwach) {
    out.push({
      icon: "🎯", dringlich: false, tab: "lernen",
      text: `${schwach.name} steht bei ${schwach.schnitt.toFixed(2)} — grösster Hebel Richtung Note 6.`,
    });
  }

  // Überfällige Hausaufgaben
  const ueberfaellig = h.hausaufgaben.filter((x) => x.ueberfaellig).length;
  if (ueberfaellig) {
    out.push({ icon: "⚠️", dringlich: true, tab: "schule", text: `${ueberfaellig} überfällige Hausaufgabe${ueberfaellig === 1 ? "" : "n"} — zuerst erledigen.` });
  }

  // Monats-Bilanz negativ
  if (h.monat.bilanz < 0) {
    out.push({ icon: "💸", dringlich: false, tab: "finanzen", text: `Diesen Monat ${formatCHF(Math.abs(h.monat.bilanz))} mehr ausgegeben als eingenommen — Ausgaben prüfen.` });
  }

  // Offene Aufgaben in Notizen → als To-Do
  const aufgaben = offeneAufgaben(r.notizen);
  if (aufgaben.length) {
    out.push({ icon: "📌", dringlich: false, tab: "redai", text: `${aufgaben.length} Aufgabe${aufgaben.length === 1 ? "" : "n"} in deinen Notizen — im RED-AI-Bereich als To-Do übernehmen.` });
  }

  // Habits noch offen (abends)
  if (h.habitsTotal && h.habitsDone < h.habitsTotal && new Date().getHours() >= 17) {
    out.push({ icon: "🏅", dringlich: false, tab: "gewohnheiten", text: `Noch ${h.habitsTotal - h.habitsDone} Gewohnheit${h.habitsTotal - h.habitsDone === 1 ? "" : "en"} offen für heute.` });
  }

  return out.sort((a, b) => Number(b.dringlich) - Number(a.dringlich)).slice(0, 6);
}

/* ===== Morgen-Briefing vom RED CEO (regelbasiert, aus echten Daten) ===== */
export interface Briefing {
  gruss: string;
  name: string;
  zeilen: string[];
  fazit: string;
}

export function morgenBriefing(db: DB): Briefing {
  const h = computeHome(db);
  const stat = lernStatistik(db);
  const today = iso(new Date());
  const pruef = anstehendePruefungen(db);
  const zeilen: string[] = [];

  const termineHeute = h.upcoming.filter((e) => e.date === today);
  if (termineHeute.length) {
    zeilen.push(`📅 Heute ${termineHeute.length} Termin${termineHeute.length === 1 ? "" : "e"}: ${termineHeute.map((e) => e.title + (e.time ? ` (${e.time})` : "")).join(", ")}.`);
  }

  const naechste = pruef[0];
  if (naechste) {
    zeilen.push(`✏️ Nächste Prüfung: „${naechste.titel}" (${naechste.fachName}) ${naechste.inTagen === 0 ? "HEUTE" : naechste.inTagen === 1 ? "morgen" : `in ${naechste.inTagen} Tagen`}${naechste.faelligImFach ? ` — ${naechste.faelligImFach} Karten fällig` : ""}.`);
  }

  if (stat.heuteFaellig) zeilen.push(`🎒 ${stat.heuteFaellig} Lernkarten warten heute auf Wiederholung.`);

  const offeneHa = h.hausaufgaben.length;
  if (offeneHa) {
    const ueber = h.hausaufgaben.filter((x) => x.ueberfaellig).length;
    zeilen.push(`📚 ${offeneHa} offene Hausaufgabe${offeneHa === 1 ? "" : "n"}${ueber ? ` (davon ${ueber} überfällig!)` : ""}.`);
  }

  if (h.offeneTodos) zeilen.push(`✅ ${h.offeneTodos} offene To-Do${h.offeneTodos === 1 ? "" : "s"}.`);

  zeilen.push(`💰 Monats-Bilanz: ${h.monat.bilanz >= 0 ? "+" : ""}${formatCHF(h.monat.bilanz)}.`);

  if (h.habitsTotal) zeilen.push(`🏅 Gewohnheiten heute: ${h.habitsDone}/${h.habitsTotal}.`);

  if (zeilen.length <= 1) zeilen.push("Ruhiger Tag — perfekt, um im Wissens-Space etwas Neues zu verknüpfen oder Karten vorzuarbeiten.");

  // Fazit Richtung Note-6-Ziel
  const schwach = noteSechsFortschritt(db).find((f) => f.schnitt > 0 && f.schnitt < 5.5);
  const fazit = naechste && naechste.inTagen <= 3
    ? "Prio heute: Prüfungsvorbereitung. Der Rest kann warten."
    : schwach
      ? `Prio heute: ${schwach.name} — dein grösster Hebel Richtung Note 6.`
      : stat.heuteFaellig
        ? "Prio heute: erst die fälligen Karten, dann der Rest."
        : "Guter Ausgangspunkt — halte das Momentum.";

  return { gruss: greeting(), name: db.profil.name || "Ich", zeilen, fazit };
}

/** Kompakter Prompt-Text für optionale KI-Verdichtung des Briefings. */
export function briefingAlsText(b: Briefing): string {
  return `${b.gruss} ${b.name}.\n${b.zeilen.join("\n")}\nFazit: ${b.fazit}`;
}
