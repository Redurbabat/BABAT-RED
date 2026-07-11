import type { BauteilDef, DrahtDef, SimErgebnis, Zustaende } from "../services/SchaltSimEngine";
import { PINS } from "../services/SchaltSimEngine";
import { pinPos, RASTER, Symbol as BauteilSymbol } from "./SchaltSymbole";

/* ============================================================
 * ⚡ Schalt-Sim — das interaktive Schaltbild (SVG).
 * Kontrollierte Komponente: Zustände + Ergebnis kommen von aussen,
 * Bedienung geht als (bauteil, art) nach oben. Stromführende Drähte
 * bekommen eine wandernde Strichel-Ader (respektiert
 * prefers-reduced-motion per CSS-Media-Query → dann statisches Glühen).
 * ============================================================ */

const ADER: Record<string, string> = {
  L: "#b45309",   // braun (Aussenleiter)
  N: "#60a5fa",   // hellblau (Neutralleiter)
  PE: "#3fb950",  // grün(-gelb)
  sw: "#64748b",  // schwarz/grau (geschaltete Ader)
};

/** Manhattan-Pfad zwischen zwei Pins (optional über via-Rasterpunkte). */
function drahtPfad(bauteile: Map<string, BauteilDef>, d: DrahtDef): string | null {
  const [vId, vPin] = d.von.split(".");
  const [nId, nPin] = d.nach.split(".");
  const von = bauteile.get(vId);
  const nach = bauteile.get(nId);
  if (!von || !nach) return null;
  const a = pinPos(von, vPin);
  const b = pinPos(nach, nPin);
  const pts: [number, number][] = [a, ...(d.via || []).map(([x, y]) => [x * RASTER, y * RASTER] as [number, number]), b];
  let pfad = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    if (px !== x && py !== y) pfad += ` L ${px} ${y}`; // erst vertikal, dann horizontal
    pfad += ` L ${x} ${y}`;
  }
  return pfad;
}

export interface SchaltBildProps {
  bauteile: BauteilDef[];
  draehte: DrahtDef[];
  breite: number;  // Rasterspalten
  hoehe: number;   // Rasterzeilen
  zustaende: Zustaende;
  ergebnis: SimErgebnis | null;
  onBedien: (b: BauteilDef, art: "klick" | "runter" | "hoch") => void;
  /** Editor: Bauteil ausgewählt (Rahmen), Pin-Klicks fürs Verdrahten. */
  auswahl?: string | null;
  onPinKlick?: (pinRef: string) => void;
  wartendPin?: string | null;
  /** Editor: Klick auf leere Rasterzelle (Platzieren). */
  onLeerKlick?: (x: number, y: number) => void;
  /** Fehlersuche: Klick aufs Bauteil = Verdacht äussern. */
  verdachtModus?: boolean;
  onVerdacht?: (b: BauteilDef) => void;
}

const BEDIENBAR = new Set(["schalter", "serienschalter", "taster", "oeffner", "wechsler", "kreuz", "fi", "ls", "sicherung", "motorschutz", "erdschluss", "pir"]);

export function SchaltBild({ bauteile, draehte, breite, hoehe, zustaende, ergebnis, onBedien, auswahl, onPinKlick, wartendPin, onLeerKlick, verdachtModus, onVerdacht }: SchaltBildProps) {
  const proId = new Map(bauteile.map((b) => [b.id, b]));
  const w = (breite + 1) * RASTER;
  const h = (hoehe + 1) * RASTER;

  return (
    <svg
      viewBox={`${-RASTER / 2} ${-RASTER / 2} ${w} ${h}`}
      style={{ width: "100%", maxWidth: w, display: "block", touchAction: "manipulation" }}
      data-schaltbild="1"
      role="img"
      aria-label="Schaltbild"
      onClick={(e) => {
        if (!onLeerKlick) return;
        const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * w - RASTER / 2;
        const py = ((e.clientY - rect.top) / rect.height) * h - RASTER / 2;
        onLeerKlick(Math.round(px / RASTER), Math.round(py / RASTER));
      }}
    >
      <style>{`
        .ssim-fluss { stroke-dasharray: 7 9; animation: none; }
        @media (prefers-reduced-motion: no-preference) {
          .ssim-fluss { animation: ssimFluss 0.9s linear infinite; }
          @keyframes ssimFluss { to { stroke-dashoffset: -32; } }
        }
      `}</style>

      {/* Drähte */}
      {draehte.map((d, i) => {
        const pfad = drahtPfad(proId, d);
        if (!pfad) return null;
        const farbe = ADER[d.farbe || "sw"];
        const strom = ergebnis?.stromDraehte.has(i);
        return (
          <g key={i}>
            <path d={pfad} fill="none" stroke={farbe} strokeWidth={2.4} opacity={strom ? 1 : 0.55} strokeLinejoin="round" />
            {d.farbe === "PE" && <path d={pfad} fill="none" stroke="#fbbf24" strokeWidth={2.4} strokeDasharray="6 10" opacity={0.7} />}
            {strom && <path d={pfad} fill="none" stroke="#fde68a" strokeWidth={1.6} className="ssim-fluss" strokeLinejoin="round" />}
          </g>
        );
      })}

      {/* Bauteile */}
      {bauteile.map((b) => {
        const z = zustaende[b.id] || {};
        const klickbar = BEDIENBAR.has(b.typ) || verdachtModus;
        return (
          <g
            key={b.id}
            transform={`translate(${b.x * RASTER} ${b.y * RASTER})`}
            style={{ cursor: klickbar ? "pointer" : "default" }}
            data-bauteil={b.id}
            onClick={(e) => {
              e.stopPropagation();
              if (verdachtModus) onVerdacht?.(b);
              else onBedien(b, "klick");
            }}
            onPointerDown={() => !verdachtModus && onBedien(b, "runter")}
            onPointerUp={() => !verdachtModus && onBedien(b, "hoch")}
            onPointerLeave={() => !verdachtModus && onBedien(b, "hoch")}
          >
            {/* grosszügige Touch-Fläche (Mobile ~390px) */}
            <rect x={-26} y={-26} width={52} height={52} fill="transparent" />
            {auswahl === b.id && <rect x={-28} y={-28} width={56} height={56} rx={8} fill="none" stroke="#7dd3fc" strokeWidth={1.5} strokeDasharray="4 4" />}
            <BauteilSymbol b={b} z={z} erg={ergebnis} />
            {/* Editor: Pins anzeigen + klicken */}
            {onPinKlick && PINS[b.typ].map((pin) => {
              const off = pinPos(b, pin);
              const ref = `${b.id}.${pin}`;
              return (
                <circle
                  key={pin}
                  cx={off[0] - b.x * RASTER}
                  cy={off[1] - b.y * RASTER}
                  r={5}
                  fill={wartendPin === ref ? "#7dd3fc" : "rgba(125,211,252,.35)"}
                  stroke="#7dd3fc"
                  strokeWidth={wartendPin === ref ? 2 : 0.8}
                  style={{ cursor: "crosshair" }}
                  data-pin={ref}
                  onClick={(e) => { e.stopPropagation(); onPinKlick(ref); }}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
