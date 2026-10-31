/** 🪞 Ein Objekt der Digital-Twin-Szene (selbst angelegt, privat). */
export interface TwinObjekt {
  id: string;
  label: string;
  icon: string;
  kategorie: string; // z. B. Raum, Gerät, Werkzeug, Buch
  x: number;
  y: number;
  z: number;
  info?: string; // freie Wartungs-/Info-Notiz
  verknuepft?: boolean; // mit Wissen verknüpft (Sprung nach knowledge)
}
