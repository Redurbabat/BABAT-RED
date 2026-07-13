export interface Trainingsplan {
  id: string;
  name: string;
  fokus: string;
  beschreibung: string;
  dauer: string;
  uebungIds: string[];
}

export const TRAININGSPLAENE: Trainingsplan[] = [
  {
    id: "push",
    name: "Push",
    fokus: "Brust, Schulter, Trizeps",
    beschreibung: "Ein klarer Oberkörper-Tag für drückende Bewegungen.",
    dauer: "45-60 Min.",
    uebungIds: ["bankdruecken", "schulterdruecken", "brustpresse", "seitheben", "trizepsdruecken"],
  },
  {
    id: "pull",
    name: "Pull",
    fokus: "Rücken, Bizeps, hintere Schulter",
    beschreibung: "Zugbewegungen, Rückenbreite und kontrollierte Arm-Arbeit.",
    dauer: "45-60 Min.",
    uebungIds: ["klimmzug", "kabelrudern", "rudern_lh", "reverse_fly", "preacher_curl"],
  },
  {
    id: "legs",
    name: "Legs",
    fokus: "Beine, Gesäß, Rumpf",
    beschreibung: "Stabiler Unterkörper mit Kniebeuge, Hüfte und Core.",
    dauer: "50-65 Min.",
    uebungIds: ["kniebeuge", "ausfallschritt", "beincurl", "huftheben", "dead_bug"],
  },
  {
    id: "full-body",
    name: "Ganzkörper",
    fokus: "Kraftbasis und Bewegung",
    beschreibung: "Eine ausgewogene Einheit fuer drei Trainingstage pro Woche.",
    dauer: "40-55 Min.",
    uebungIds: ["kniebeuge", "bankdruecken", "kabelrudern", "schulterdruecken", "plank"],
  },
];
