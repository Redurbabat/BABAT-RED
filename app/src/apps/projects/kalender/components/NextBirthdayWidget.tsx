import type { NaechsterGeburtstag } from "../services/NextBirthdayService";

/* ============================================================
 * 🎂 RED Nächster-Geburtstag-Widget — prominente Einzel-Fakt-Anzeige
 * für RED Calendar. Rendert nichts, wenn kein bevorstehender
 * Geburtstag gefunden wurde (`naechster === null`).
 * ============================================================ */

export function NextBirthdayWidget({ naechster }: { naechster: NaechsterGeburtstag | null }) {
  if (!naechster) return null;

  const { event, tageEntfernt } = naechster;
  const tagWort = tageEntfernt === 1 ? "Tag" : "Tagen";
  const name = event.title.replace(/^🎂\s*Geburtstag:\s*/, "");

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 18px",
        borderRadius: 14,
        background: "linear-gradient(135deg, rgba(236,72,153,0.16), rgba(168,85,247,0.12))",
        border: "1px solid rgba(236,72,153,0.28)",
        fontSize: 16,
        fontWeight: 600,
      }}
    >
      🎂 Nächster Geburtstag: {name} in {tageEntfernt} {tagWort}
    </div>
  );
}
