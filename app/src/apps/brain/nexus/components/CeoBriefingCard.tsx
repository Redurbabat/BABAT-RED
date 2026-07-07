import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { RedButton, RedPanel } from "../../../../components/red-os/RedOsUi";
import { findAgent } from "../../../ai/agenten/data/agents";
import { ollamaEinzelAnfrage } from "../../../ai/agenten/services/OllamaService";
import { merkeEreignis } from "../../../ai/agenten/services/MemoryService";
import { briefingAlsText, morgenBriefing } from "../services/NexusService";
import { leseCeoConsent, setzeCeoConsent, type CeoConsent } from "../../../../core/consent";

/* ============================================================
 * RED-CEO-Tagesbriefing (Master-Plan R1) — EINE Karte, zwei Orte:
 * Dashboard-Widget und Council-Space. Regelbasiert aus echten Daten;
 * KI verdichtet nur den (consent-gefilterten) Briefing-Text.
 * Consent-Schalter steuern, was der CEO lesen darf — Tresor und
 * Tagebuch liest er nie.
 * ============================================================ */

const CONSENT_SCHALTER: { feld: keyof CeoConsent; label: string; hinweis: string }[] = [
  { feld: "finanzen", label: "💰 Finanzen", hinweis: "Nur Monatsbilanz als Kennzahl" },
  { feld: "gesundheit", label: "❤️ Gesundheit", hinweis: "Nur Tages-Aggregate (Wasser, Schlaf, Gewicht)" },
];

export function CeoBriefingCard({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [db, update] = useDB();
  const briefing = morgenBriefing(db);
  const consent = leseCeoConsent(db);
  const ceo = findAgent("ceo");
  const [kiText, setKiText] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  const verdichten = async () => {
    setLaedt(true);
    setFehler(null);
    try {
      const text = await ollamaEinzelAnfrage(
        dbStore.getSnapshot(),
        `Du bist RED CEO, der strategische Kopf von BABAT RED. Fasse das Tages-Briefing in 3-4 motivierenden, konkreten deutschen Sätzen zusammen. Nenne die EINE wichtigste Priorität zuerst. Keine Aufzählung, keine Floskeln.`,
        briefingAlsText(briefing)
      );
      setKiText(text.trim());
      dbStore.update(merkeEreignis("RED CEO hat das Tages-Briefing verdichtet.", "nexus"));
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "KI nicht erreichbar.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <RedPanel eyebrow={`Briefing von RED CEO ${ceo?.emoji ?? ""}`} title={`${briefing.gruss}, ${briefing.name}`}>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
        <RedButton onClick={verdichten} disabled={laedt}>{laedt ? "…" : "✨ Vom CEO verdichten"}</RedButton>
      </div>
      {kiText ? (
        <p style={{ lineHeight: 1.6 }}>{kiText}</p>
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {briefing.zeilen.map((z, i) => <div key={i}>{z}</div>)}
          </div>
          <p style={{ marginTop: 10, fontWeight: 600 }}>→ {briefing.fazit}</p>
        </>
      )}
      {fehler && <p className="red-muted" style={{ marginTop: 8 }}>⚠️ {fehler}</p>}

      <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--border-c)" }}>
        <p className="red-muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
          CEO darf lesen
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {CONSENT_SCHALTER.map((s) => (
            <button
              key={s.feld}
              className={`red-consent-toggle${consent[s.feld] ? " active" : ""}`}
              title={s.hinweis}
              aria-pressed={consent[s.feld]}
              onClick={() => {
                update(setzeCeoConsent(s.feld, !consent[s.feld]));
                setKiText(null); // verdichteter Text passt nicht mehr zum neuen Consent
              }}
            >
              {consent[s.feld] ? "✓ " : "○ "}{s.label}
            </button>
          ))}
        </div>
        <p className="red-muted" style={{ marginTop: 6, fontSize: 12 }}>
          Tresor und Tagebuch liest der CEO nie. Die KI-Verdichtung erhält nur die oben sichtbaren Zeilen.
        </p>
      </div>

      <div style={{ marginTop: 8 }}>
        <button className="red-list-row" onClick={() => onNavigate("redai")}>
          <span>RED AI</span><strong>Mit dem CEO weiterreden</strong>
        </button>
      </div>
    </RedPanel>
  );
}
