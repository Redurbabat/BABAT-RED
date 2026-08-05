import { useMemo, useState } from "react";
import type { Flashcard } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import {
  normalisiereTag,
  planeMassenTag,
  planeTagUmbenennen,
  wendeTagAenderungenAn,
} from "../services/MassenTags";

/* ============================================================
 * 🏷 Massen-Tagging über der aktuell gefilterten Karten-Menge:
 * einen Tag zu vielen Karten hinzufügen/entfernen ODER einen Tag
 * über die Menge umbenennen. Reine Ableitung — die Vorschau-Zahl
 * kommt aus den getesteten Plan-Funktionen, der Schreibvorgang aus
 * `wendeTagAenderungenAn`. Kein neuer Speicher, keine neue Route.
 * ============================================================ */

const GOLD = "#e0404d";
const STAHL = "#8fa5ae";
const GRUEN = "#3fb950";

type Modus = "hinzufuegen" | "entfernen" | "umbenennen";

export function MassenTagLeiste({ karten }: { karten: Flashcard[] }) {
  const [, update] = useDB();
  const [modus, setModus] = useState<Modus>("hinzufuegen");
  const [neuerTag, setNeuerTag] = useState("");
  const [zielTag, setZielTag] = useState("");
  const [status, setStatus] = useState("");

  // Tags, die in der aktuellen Auswahl tatsächlich vorkommen.
  const vorhandeneTags = useMemo(
    () => [...new Set(karten.flatMap((k) => k.tags ?? []))].sort(),
    [karten],
  );

  const plan = useMemo(() => {
    if (modus === "umbenennen") return planeTagUmbenennen(karten, zielTag, neuerTag);
    return planeMassenTag(karten, modus, modus === "entfernen" ? zielTag : neuerTag);
  }, [karten, modus, zielTag, neuerTag]);

  const zielNorm = normalisiereTag(neuerTag);
  const kannAnwenden =
    plan.length > 0 &&
    (modus === "hinzufuegen"
      ? !!zielNorm
      : modus === "entfernen"
        ? !!zielTag
        : !!zielTag && !!zielNorm);

  const vorschau = (): string => {
    if (modus === "hinzufuegen") {
      if (!zielNorm) return "";
      return plan.length
        ? `#${zielNorm} zu ${plan.length} von ${karten.length} Karten hinzufügen`
        : "Alle Karten der Auswahl haben diesen Tag bereits.";
    }
    if (modus === "entfernen") {
      if (!zielTag) return "";
      return plan.length
        ? `#${zielTag} aus ${plan.length} Karten entfernen`
        : "Keine Karte der Auswahl trägt diesen Tag.";
    }
    if (!zielTag || !zielNorm) return "";
    return plan.length
      ? `#${zielTag} → #${zielNorm} auf ${plan.length} Karten`
      : "Keine Änderung nötig.";
  };

  const anwenden = () => {
    const n = plan.length;
    if (!n) return;
    update(wendeTagAenderungenAn(plan));
    const kartenWort = (x: number) => `${x} Karte${x === 1 ? "" : "n"}`;
    const msg =
      modus === "hinzufuegen"
        ? `#${zielNorm} zu ${kartenWort(n)} hinzugefügt.`
        : modus === "entfernen"
          ? `#${zielTag} aus ${kartenWort(n)} entfernt.`
          : `#${zielTag} → #${zielNorm} auf ${kartenWort(n)} angewendet.`;
    setStatus("✅ " + msg);
    setNeuerTag("");
    setZielTag("");
  };

  const wechsel = (m: Modus) => {
    setModus(m);
    setStatus("");
  };

  const chip = (m: Modus, label: string, titel: string) => (
    <button
      className={`wow-chip${modus === m ? " active" : ""}`}
      aria-pressed={modus === m}
      onClick={() => wechsel(m)}
      title={titel}
    >
      {label}
    </button>
  );

  const brauchtZiel = modus === "entfernen" || modus === "umbenennen";
  const feldStil = { width: "auto", flex: "1 1 160px", minWidth: 140 } as const;

  return (
    <details
      style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: "12px 16px" }}
      data-e2e="massen-tag"
    >
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>
        🏷 Massen-Tagging <span style={{ opacity: 0.6, fontWeight: 400 }}>· {karten.length} Karten in der Auswahl</span>
      </summary>

      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <p style={{ margin: 0, fontSize: 13, opacity: 0.75 }}>
          Wirkt genau auf die {karten.length} aktuell <strong>gefilterten</strong> Karten der Tabelle — enger filtern
          grenzt die Menge ein. Tags werden kleingeschrieben und dedupliziert.
        </p>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="group" aria-label="Aktion wählen">
          {chip("hinzufuegen", "＋ Hinzufügen", "Einen Tag zu allen gefilterten Karten hinzufügen")}
          {chip("entfernen", "✕ Entfernen", "Einen Tag aus allen gefilterten Karten entfernen")}
          {chip("umbenennen", "✎ Umbenennen", "Einen Tag über die gefilterten Karten umbenennen")}
        </div>

        {brauchtZiel && vorhandeneTags.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: STAHL }} role="status">
            In dieser Auswahl gibt es noch keine Tags zum {modus === "entfernen" ? "Entfernen" : "Umbenennen"}.
          </p>
        ) : (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {brauchtZiel && (
              <select
                value={zielTag}
                onChange={(e) => { setZielTag(e.target.value); setStatus(""); }}
                aria-label={modus === "entfernen" ? "Zu entfernenden Tag wählen" : "Umzubenennenden Tag wählen"}
                style={{ width: "auto" }}
                data-e2e="massen-tag-ziel"
              >
                <option value="">Tag wählen …</option>
                {vorhandeneTags.map((t) => <option key={t} value={t}>#{t}</option>)}
              </select>
            )}
            {modus !== "entfernen" && (
              <input
                value={neuerTag}
                onChange={(e) => { setNeuerTag(e.target.value); setStatus(""); }}
                placeholder={modus === "umbenennen" ? "Neuer Tag-Name" : "🏷 Neuer Tag"}
                aria-label={modus === "umbenennen" ? "Neuer Tag-Name" : "Neuer Tag"}
                style={feldStil}
                data-e2e="massen-tag-eingabe"
              />
            )}
            <button
              onClick={anwenden}
              disabled={!kannAnwenden}
              style={{ borderColor: kannAnwenden ? GOLD : undefined }}
              data-e2e="massen-tag-anwenden"
            >
              Anwenden
            </button>
          </div>
        )}

        {vorschau() && (
          <p style={{ margin: 0, fontSize: 13, color: plan.length ? GOLD : "var(--muted-c)" }} role="status">
            {plan.length ? "→ " : ""}{vorschau()}
          </p>
        )}
        {status && (
          <p style={{ margin: 0, fontSize: 13, color: GRUEN, fontWeight: 600 }} role="status" data-e2e="massen-tag-status">
            {status}
          </p>
        )}
      </div>
    </details>
  );
}
