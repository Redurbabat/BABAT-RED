/* ============================================================
 * 🏋️ RED Gym — Übungskatalog (Nachtschicht Block 5).
 * 14 Grundübungen, je: Muskelgruppen, 4 Technik-Schritte, 3 typische
 * Fehler, 1 Profi-Tipp. Inhalte vor Show — bewusst ohne 3D (Annahme:
 * eisen-3d-gym.jsx existiert nicht im Repo; R3F = Tag-Session-Entscheid).
 * ============================================================ */

export interface GymUebung {
  id: string;
  name: string;
  emoji: string;
  muskeln: string[];
  equipment: "Langhantel" | "Kurzhantel" | "Körpergewicht" | "Maschine/Kabel";
  schritte: [string, string, string, string];
  fehler: [string, string, string];
  tipp: string;
}

export const GYM_UEBUNGEN: GymUebung[] = [
  {
    id: "kniebeuge", name: "Kniebeuge (Squat)", emoji: "🦵", equipment: "Langhantel",
    muskeln: ["Quadrizeps", "Gesäß", "Rumpf"],
    schritte: [
      "Stange auf dem oberen Trapez ablegen, Füße schulterbreit, Zehen leicht nach außen.",
      "Rumpf anspannen, tief einatmen, Blick nach vorn.",
      "Kontrolliert absenken, bis die Hüfte mindestens auf Kniehöhe ist — Knie folgen der Fußspitze.",
      "Über die ganze Fußsohle kraftvoll aufstehen, oben ausatmen.",
    ],
    fehler: ["Fersen heben ab (Gewicht auf den Zehen)", "Knie kippen nach innen", "Rücken rundet im unteren Bereich ein"],
    tipp: "Erst die Tiefe mit leerem Stab meistern — Beweglichkeit vor Gewicht.",
  },
  {
    id: "bankdruecken", name: "Bankdrücken", emoji: "🛋", equipment: "Langhantel",
    muskeln: ["Brust", "Trizeps", "vordere Schulter"],
    schritte: [
      "Schulterblätter zusammenziehen und in die Bank drücken, Füße fest am Boden.",
      "Stange etwas breiter als schulterbreit greifen, aus dem Ständer heben.",
      "Kontrolliert zur unteren Brust absenken, Ellbogen ~45° zum Körper.",
      "Explosiv nach oben drücken, Handgelenke gerade halten.",
    ],
    fehler: ["Po hebt von der Bank ab", "Stange prellt auf der Brust", "Ellbogen flattern zu weit außen (90°)"],
    tipp: "Ohne Spotter: Sicherheitsablagen einstellen oder in der Multipresse arbeiten.",
  },
  {
    id: "kreuzheben", name: "Kreuzheben (Deadlift)", emoji: "🏋️", equipment: "Langhantel",
    muskeln: ["unterer Rücken", "Gesäß", "Beinbeuger", "Griffkraft"],
    schritte: [
      "Stange über der Fußmitte, Schienbeine fast an der Stange.",
      "Hüfte nach hinten, Rücken lang und neutral, Griff knapp außerhalb der Beine.",
      "Brust raus, Zug aufbauen — dann Beine und Hüfte GLEICHZEITIG strecken.",
      "Oben Hüfte ganz strecken (nicht überstrecken), kontrolliert absetzen.",
    ],
    fehler: ["Runder unterer Rücken", "Stange wandert vom Körper weg", "Hüfte schießt zuerst hoch (Steifbeinheben ungewollt)"],
    tipp: "Jede Wiederholung aus totem Stand aufbauen — kein Abprallen vom Boden.",
  },
  {
    id: "schulterdruecken", name: "Schulterdrücken (Overhead Press)", emoji: "💪", equipment: "Langhantel",
    muskeln: ["Schultern", "Trizeps", "Rumpf"],
    schritte: [
      "Stange auf Schlüsselbeinhöhe, Unterarme senkrecht, Körper fest angespannt.",
      "Gesäß und Bauch anspannen — kein Hohlkreuz.",
      "Stange eng am Gesicht vorbei nach oben drücken.",
      "Oben Kopf leicht „durchs Fenster“ schieben, Arme ganz strecken.",
    ],
    fehler: ["Starkes Hohlkreuz (Rumpf locker)", "Stange weit vor dem Körper", "Schwung aus den Beinen (ungewollt)"],
    tipp: "Wenn du Schwung brauchst, ist das Gewicht (noch) zu schwer.",
  },
  {
    id: "klimmzug", name: "Klimmzug", emoji: "🧗", equipment: "Körpergewicht",
    muskeln: ["Latissimus", "Bizeps", "Unterarme"],
    schritte: [
      "Etwas breiter als schulterbreit greifen, aus dem hängenden Stand starten.",
      "Schulterblätter nach unten-hinten ziehen (Schultern weg von den Ohren).",
      "Ellbogen Richtung Hüfte ziehen, bis das Kinn über der Stange ist.",
      "Langsam und kontrolliert komplett ablassen.",
    ],
    fehler: ["Halbe Wiederholungen (nie ganz gestreckt)", "Kippen/Schwungholen", "Schultern hochgezogen"],
    tipp: "Noch keiner möglich? Negativ-Klimmzüge (nur langsames Ablassen) oder Band-Unterstützung.",
  },
  {
    id: "rudern_lh", name: "Langhantel-Rudern", emoji: "🚣", equipment: "Langhantel",
    muskeln: ["oberer Rücken", "Latissimus", "hintere Schulter"],
    schritte: [
      "Hüfte nach hinten, Oberkörper ~45° oder tiefer, Rücken neutral.",
      "Stange hängen lassen, Schulterblätter aktiv.",
      "Zur unteren Brust/oberen Bauch ziehen, Ellbogen nah am Körper.",
      "Kontrolliert strecken, ohne den Oberkörper aufzurichten.",
    ],
    fehler: ["Aufrichten bei jeder Wiederholung (Schwung)", "Runder Rücken", "Nur Arme statt Rücken ziehen"],
    tipp: "Denk „Ellbogen in die Hosentasche“ — dann arbeitet der Rücken.",
  },
  {
    id: "liegestuetz", name: "Liegestütz", emoji: "🤸", equipment: "Körpergewicht",
    muskeln: ["Brust", "Trizeps", "Rumpf"],
    schritte: [
      "Hände unter den Schultern, Körper eine Linie von Kopf bis Ferse.",
      "Bauch/Gesäß anspannen (Plank-Spannung halten).",
      "Brust kontrolliert Richtung Boden, Ellbogen ~45°.",
      "Kraftvoll hochdrücken, ohne die Hüfte hängen zu lassen.",
    ],
    fehler: ["Hüfte hängt durch", "Nur halbe Tiefe", "Ellbogen zeigen ganz nach außen"],
    tipp: "Zu schwer? Hände erhöht abstützen (Bank/Tisch) statt auf die Knie zu gehen.",
  },
  {
    id: "ausfallschritt", name: "Ausfallschritte (Lunges)", emoji: "🚶", equipment: "Kurzhantel",
    muskeln: ["Quadrizeps", "Gesäß", "Balance"],
    schritte: [
      "Aufrecht stehen, Kurzhanteln seitlich halten.",
      "Großer Schritt nach vorn, Oberkörper bleibt aufrecht.",
      "Hinteres Knie Richtung Boden senken (beide Knie ~90°).",
      "Über die vordere Ferse zurückdrücken in den Stand.",
    ],
    fehler: ["Vorderes Knie schiebt weit über die Zehen hinaus", "Zu kleiner Schritt (Kniewinkel spitz)", "Oberkörper kippt vor"],
    tipp: "Erst ohne Gewicht sauber, dann langsam steigern — Balance ist die halbe Übung.",
  },
  {
    id: "huftheben", name: "Hip Thrust / Hüftheben", emoji: "🍑", equipment: "Langhantel",
    muskeln: ["Gesäß", "Beinbeuger"],
    schritte: [
      "Oberer Rücken auf der Bank, Stange (gepolstert) über der Hüfte.",
      "Füße hüftbreit, Schienbeine am oberen Punkt senkrecht.",
      "Hüfte nach oben drücken, bis Oberschenkel und Rumpf eine Linie bilden.",
      "Oben 1 s das Gesäß bewusst anspannen, langsam ablassen.",
    ],
    fehler: ["Überstrecken im unteren Rücken", "Kinn Richtung Decke (Nacken überstreckt)", "Zu schnelles Abfedern"],
    tipp: "Blick nach vorn (nicht zur Decke) hält die Wirbelsäule neutral.",
  },
  {
    id: "rdl", name: "Rumänisches Kreuzheben (RDL)", emoji: "🦴", equipment: "Langhantel",
    muskeln: ["Beinbeuger", "Gesäß", "unterer Rücken"],
    schritte: [
      "Stange aus dem Stand vor den Oberschenkeln, Knie leicht gebeugt.",
      "Hüfte nach hinten schieben, Stange eng an den Beinen abwärts führen.",
      "Bis zur spürbaren Dehnung im Beinbeuger absenken (Rücken neutral!).",
      "Mit der Hüfte nach vorn wieder aufrichten.",
    ],
    fehler: ["Rücken rundet ein", "Knie beugen zu stark (wird Kniebeuge)", "Stange wandert vom Körper weg"],
    tipp: "Bewegungsende ist dort, wo dein Rücken gerade bleibt — nicht der Boden.",
  },
  {
    id: "seitheben", name: "Seitheben", emoji: "🕊", equipment: "Kurzhantel",
    muskeln: ["seitliche Schulter"],
    schritte: [
      "Aufrecht, leichte Kurzhanteln seitlich, Ellbogen minimal gebeugt.",
      "Arme seitlich bis etwa Schulterhöhe anheben.",
      "Handgelenke neutral — die Ellbogen führen die Bewegung.",
      "Betont langsam (2–3 s) wieder absenken.",
    ],
    fehler: ["Schwung aus dem Oberkörper", "Über Schulterhöhe reißen", "Schultern zu den Ohren gezogen"],
    tipp: "Seitheben lebt von LEICHTEM Gewicht und sauberem Tempo — Ego weglassen.",
  },
  {
    id: "bizepscurl", name: "Bizeps-Curls", emoji: "💪", equipment: "Kurzhantel",
    muskeln: ["Bizeps", "Unterarme"],
    schritte: [
      "Aufrecht stehen, Ellbogen eng am Körper fixiert.",
      "Hanteln kontrolliert nach oben curlen (Unterarm dreht leicht nach außen).",
      "Oben kurz anspannen, ohne die Ellbogen nach vorn zu schieben.",
      "Langsam bis fast zur vollen Streckung ablassen.",
    ],
    fehler: ["Schwungholen mit dem Rücken", "Ellbogen wandern nach vorn", "Nur halbe Streckung unten"],
    tipp: "Die negative Phase (Ablassen) langsam machen — da wächst der Arm.",
  },
  {
    id: "trizepsdruecken", name: "Trizepsdrücken am Kabel", emoji: "🪢", equipment: "Maschine/Kabel",
    muskeln: ["Trizeps"],
    schritte: [
      "Vor dem Kabelzug stehen, Ellbogen eng am Körper „festkleben“.",
      "Griff/Seil aus ~90° Ellbogenwinkel nach unten drücken.",
      "Arme ganz strecken, Trizeps kurz anspannen.",
      "Kontrolliert zurück, Ellbogen bleiben am Körper.",
    ],
    fehler: ["Ellbogen wandern vor/zurück", "Oberkörper drückt mit (Gewicht zu hoch)", "Nur Teilstreckung"],
    tipp: "Beim Seilgriff die Enden unten leicht auseinanderziehen — mehr Spannung am Ende.",
  },
  {
    id: "plank", name: "Plank (Unterarmstütz)", emoji: "🧱", equipment: "Körpergewicht",
    muskeln: ["Rumpf", "Schultern", "Gesäß"],
    schritte: [
      "Unterarme unter den Schultern, Füße hüftbreit.",
      "Körper bildet eine Linie — Bauch UND Gesäß aktiv anspannen.",
      "Ruhig weiteratmen, Spannung halten.",
      "Lieber kürzer und sauber als lang und durchhängend.",
    ],
    fehler: ["Hüfte hängt durch (Hohlkreuz)", "Po zu hoch (Zelt)", "Luft anhalten"],
    tipp: "Steigerung nicht über Dauer, sondern über Varianten (Bein heben, Shoulder-Taps).",
  },
];

/** 1RM nach Epley: geschätztes Maximalgewicht für 1 Wiederholung. */
export function epley1RM(gewicht: number, wdh: number): number {
  if (gewicht <= 0 || wdh <= 0) return 0;
  if (wdh === 1) return gewicht;
  return Math.round(gewicht * (1 + wdh / 30) * 10) / 10;
}
