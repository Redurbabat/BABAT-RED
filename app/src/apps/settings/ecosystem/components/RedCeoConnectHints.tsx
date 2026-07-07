import { TiltCard } from "../../../../components/wow/TiltCard";
import raw from "../data/ceoHints.json";

/* 👑 RED CEO — „Was solltest du als Nächstes verbinden?".
 * Kleine Dashboard-Karte, gespeist aus data/ceoHints.json (vorberechnet aus
 * den recommends/improves-Kanten — bewusst KEIN Import der grossen
 * ecosystem.json, damit das Haupt-Bundle klein bleibt). Klick öffnet das
 * Ökosystem. */

type CeoHint = {
  sourceName: string;
  sourceIcon: string;
  targetName: string;
  relationType: string;
  insight: string;
};

const hints = (raw as { hints: CeoHint[] }).hints.slice(0, 4);
const REL_COLOR: Record<string, string> = { recommends: "#38bdf8", improves: "#34d399" };

export function RedCeoConnectHints({ onOpen }: { onOpen: () => void }) {
  if (!hints.length) return null;

  return (
    <TiltCard intensity={6} glow={false}>
      <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>
        👑 RED CEO — was als Nächstes verbinden?
      </h3>
      <div style={{ display: "grid", gap: 8 }}>
        {hints.map((h, i) => (
          <button
            key={i}
            className="wow-row tappable"
            onClick={onOpen}
            style={{ borderRadius: 12, textAlign: "left" }}
          >
            <span className="wow-row-ico">{h.sourceIcon}</span>
            <span className="wow-row-text">
              <strong>
                {h.sourceName}{" "}
                <span style={{ color: REL_COLOR[h.relationType] ?? "#c4b5fd" }}>
                  {h.relationType === "recommends" ? "empfiehlt" : "verbessert"}
                </span>{" "}
                {h.targetName}
              </strong>
              <small>{h.insight}</small>
            </span>
            <span className="wow-chevron">›</span>
          </button>
        ))}
      </div>
    </TiltCard>
  );
}
