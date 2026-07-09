import { berechneAlter, extrahiereGeburtsjahr } from "../services/AgeCalculatorService";

/* ============================================================
 * 🎂 RED Alters-Badge — zeigt neben einem Geburtstags-Termin "wird N",
 * WENN sich ein Geburtsjahr aus Titel/Notiz extrahieren lässt.
 * Rein darstellend, keine Mutation.
 *
 * ⚠️ Ehrlich: Bei den synthetischen Geburtstags-Terminen aus
 * `GeburtstagsBridgeService.birthdaysAsEvents()` steckt aktuell KEIN
 * Geburtsjahr im Text → dieses Badge rendert für sie `null`, bis die
 * Brücke (oder der Kontakt-Datensatz) das Jahr irgendwo mitliefert.
 * ============================================================ */

interface AgeBadgeProps {
  event: { title: string; note: string };
  jahr: number;
}

export function AgeBadge({ event, jahr }: AgeBadgeProps) {
  const geburtsjahr = extrahiereGeburtsjahr(event);
  if (geburtsjahr === null) return null;

  const alter = berechneAlter(geburtsjahr, jahr);
  return <span className="red-age-badge">🎂 wird {alter}</span>;
}
