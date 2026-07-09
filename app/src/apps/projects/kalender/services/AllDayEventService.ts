/**
 * Erkennung von "ganztägigen" Terminen: ein Termin ohne gesetzte Uhrzeit
 * (`time` leer/nur Leerzeichen) gilt als ganztägig.
 */
export function istGanztaegig(event: { time: string }): boolean {
  return !event.time || event.time.trim() === "";
}

export function zaehleGanztaegigeEvents(events: { time: string }[]): number {
  return events.filter(istGanztaegig).length;
}
