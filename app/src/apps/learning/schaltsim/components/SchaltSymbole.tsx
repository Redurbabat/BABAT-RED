import type { BauteilDef, BauteilTyp, BauteilZustand, SimErgebnis } from "../services/SchaltSimEngine";

/* ============================================================
 * ⚡ Schalt-Sim — SVG-Schaltzeichen (IEC-angelehnt, vereinfacht).
 * Jedes Symbol lebt in einer 60er-Rasterzelle; PIN_OFFSETS liefert
 * die Anschlusspunkte in Pixeln relativ zum Bauteil-Anker — Renderer
 * UND Draht-Routing nutzen dieselbe Quelle.
 * ============================================================ */

export const RASTER = 60;

type Off = Record<string, [number, number]>;

export const PIN_OFFSETS: Record<BauteilTyp, Off> = {
  quelle: { p: [0, 0] },
  lampe: { p1: [0, -20], p2: [0, 20] },
  steckdose: { p1: [0, -20], p2: [0, 20] },
  klingel: { p1: [0, -20], p2: [0, 20] },
  heizung: { p1: [0, -20], p2: [0, 20] },
  motor: { p1: [0, -20], p2: [0, 20] },
  storenmotor: { auf: [-20, -25], ab: [20, -25], n: [0, 25] },
  drehstrommotor: { u: [-20, -25], v: [0, -25], w: [20, -25] },
  schalter: { p1: [0, -20], p2: [0, 20] },
  serienschalter: { p: [0, -20], a: [-14, 20], b: [14, 20] },
  taster: { p1: [0, -20], p2: [0, 20] },
  oeffner: { p1: [0, -20], p2: [0, 20] },
  wechsler: { com: [0, -20], a: [-14, 20], b: [14, 20] },
  kreuz: { a1: [-14, -20], a2: [14, -20], b1: [-14, 20], b2: [14, 20] },
  stromstoss: { a1: [-16, -20], a2: [-16, 20], k1: [16, -20], k2: [16, 20] },
  treppenlicht: { a1: [-16, -20], a2: [-16, 20], k1: [16, -20], k2: [16, 20] },
  nachlauf: { a1: [-16, -20], a2: [-16, 20], k1: [16, -20], k2: [16, 20] },
  schuetz: { a1: [-30, -20], a2: [-30, 20], h1: [-10, -20], h2: [-10, 20], h3: [5, -20], h4: [5, 20], h5: [20, -20], h6: [20, 20], no1: [38, -20], no2: [38, 20], nc1: [54, -20], nc2: [54, 20] },
  fi: { l1: [-10, -20], l2: [-10, 20], n1: [10, -20], n2: [10, 20] },
  ls: { p1: [0, -20], p2: [0, 20] },
  sicherung: { p1: [0, -20], p2: [0, 20] },
  motorschutz: { p1: [-20, -20], p2: [-20, 20], p3: [0, -20], p4: [0, 20], p5: [20, -20], p6: [20, 20] },
  trafo: { p1: [-14, -25], p2: [14, -25], s1: [-14, 25], s2: [14, 25] },
  pir: { p1: [0, -20], p2: [0, 20] },
  dimmer: { p1: [0, -20], p2: [0, 20] },
  zeitschaltuhr: { p1: [0, -20], p2: [0, 20] },
  daemmerung: { p1: [0, -20], p2: [0, 20] },
  thermostat: { p1: [0, -20], p2: [0, 20] },
  endschalter: { p1: [0, -20], p2: [0, 20] },
  zeitrelais: { a1: [-22, -20], a2: [-22, 20], k1: [2, -20], k2: [2, 20], d1: [24, -20], d2: [24, 20] },
  erdschluss: { p: [0, -14] },
  klemme: { p1: [0, -14], p2: [0, 14], p3: [-14, 0], p4: [14, 0] },
};

export function pinPos(b: BauteilDef, pin: string): [number, number] {
  const off = PIN_OFFSETS[b.typ]?.[pin] || [0, 0];
  const oy = b.kippen ? -off[1] : off[1];
  return [b.x * RASTER + off[0], b.y * RASTER + oy];
}

const AUS = "var(--muted-c, #8b949e)";
const AN = "#fbbf24";
const ROT = "#ef4444";
const GRUEN = "#3fb950";

/** Kontakt-Hebel: von (0,-14) nach unten; offen = schräg, zu = gerade. */
function Hebel({ zu, x = 0 }: { zu: boolean; x?: number }) {
  return <line x1={x} y1={-14} x2={zu ? x : x - 10} y2={12} stroke={zu ? AN : AUS} strokeWidth={2.4} strokeLinecap="round" />;
}

interface SymProps {
  b: BauteilDef;
  z: BauteilZustand;
  erg: SimErgebnis | null;
}

/** Das eigentliche Schaltzeichen (im lokalen Koordinatensystem des Ankers). */
export function Symbol({ b, z, erg }: SymProps) {
  const an = (key?: string) => !!erg?.lastAn.has(key ?? b.id);
  const t = (txt: string, y = 34, size = 10) => (
    <text y={y} textAnchor="middle" fontSize={size} fill="var(--muted-c, #8b949e)">{txt}</text>
  );

  switch (b.typ) {
    case "quelle": {
      const farbe = b.label === "N" ? "#60a5fa" : b.label === "PE" ? GRUEN : "#f59e0b";
      return (
        <g>
          <circle r={7} fill={farbe} opacity={0.9} />
          <text y={-12} textAnchor="middle" fontSize={12} fontWeight={700} fill={farbe}>{b.label || "L"}</text>
        </g>
      );
    }
    case "lampe": {
      const hell = erg?.lastAn.get(b.id) ?? 0;
      return (
        <g>
          {hell > 0 && <circle r={16} fill={AN} opacity={0.18 + 0.3 * hell} />}
          <circle r={11} fill="none" stroke={hell > 0 ? AN : AUS} strokeWidth={2} />
          <line x1={-7.5} y1={-7.5} x2={7.5} y2={7.5} stroke={hell > 0 ? AN : AUS} strokeWidth={2} />
          <line x1={-7.5} y1={7.5} x2={7.5} y2={-7.5} stroke={hell > 0 ? AN : AUS} strokeWidth={2} />
          {t(b.label || "E1")}
        </g>
      );
    }
    case "steckdose": {
      const watt = z.watt || 0;
      return (
        <g>
          <path d="M -11 0 A 11 11 0 0 1 11 0" fill="none" stroke={watt > 0 && an() ? AN : AUS} strokeWidth={2} />
          <line x1={0} y1={-11} x2={0} y2={-20} stroke={AUS} strokeWidth={2} />
          <line x1={-11} y1={0} x2={11} y2={0} stroke={AUS} strokeWidth={2} />
          {t(watt > 0 ? `${watt} W` : b.label || "X1")}
        </g>
      );
    }
    case "klingel":
      return (
        <g>
          <path d="M -10 4 A 10 10 0 0 1 10 4 Z" fill="none" stroke={an() ? AN : AUS} strokeWidth={2} />
          <line x1={-10} y1={4} x2={10} y2={4} stroke={an() ? AN : AUS} strokeWidth={2} />
          {an() && <text y={-14} textAnchor="middle" fontSize={12}>🔔</text>}
          {t(b.label || "Sonnerie")}
        </g>
      );
    case "heizung": {
      const temp = Math.round(z.temp ?? 45);
      return (
        <g>
          <rect x={-12} y={-12} width={24} height={24} fill="none" stroke={an() ? ROT : AUS} strokeWidth={2} />
          <path d="M -8 6 L -4 -6 L 0 6 L 4 -6 L 8 6" fill="none" stroke={an() ? ROT : AUS} strokeWidth={1.6} />
          {t(`${temp} °C`, 34, 11)}
        </g>
      );
    }
    case "motor": {
      const laeuft = an();
      return (
        <g>
          <circle r={13} fill="none" stroke={laeuft ? GRUEN : AUS} strokeWidth={2} />
          <text y={4.5} textAnchor="middle" fontSize={11} fontWeight={700} fill={laeuft ? GRUEN : AUS}>M</text>
          {laeuft && <text y={-18} x={14} fontSize={11}>💨</text>}
          {t(b.label || "M1")}
        </g>
      );
    }
    case "storenmotor": {
      const auf = an(`${b.id}#0`), ab = an(`${b.id}#1`);
      const pos = Math.round(z.position ?? 50);
      return (
        <g>
          <circle r={14} fill="none" stroke={auf || ab ? GRUEN : AUS} strokeWidth={2} />
          <text y={4.5} textAnchor="middle" fontSize={10} fontWeight={700} fill={auf || ab ? GRUEN : AUS}>M⇅</text>
          <rect x={22} y={-16} width={8} height={32} fill="none" stroke={AUS} strokeWidth={1} />
          <rect x={22} y={-16} width={8} height={32 * (1 - pos / 100)} fill="#94a3b8" opacity={0.8} />
          {t(auf ? "fährt AUF" : ab ? "fährt AB" : `Storen ${pos} %`, 36, 10)}
        </g>
      );
    }
    case "drehstrommotor": {
      const r = erg?.motorRichtung.get(b.id) ?? 0;
      return (
        <g>
          <circle r={15} fill="none" stroke={r !== 0 ? GRUEN : AUS} strokeWidth={2} />
          <text y={4.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={r !== 0 ? GRUEN : AUS}>M 3~</text>
          {r !== 0 && <text y={-20} textAnchor="middle" fontSize={12}>{r > 0 ? "↻" : "↺"}</text>}
          {t(r > 0 ? "Rechtslauf" : r < 0 ? "Linkslauf" : b.label || "M1", 38, 10)}
        </g>
      );
    }
    case "schalter":
      return <g><Hebel zu={!!z.an} />{t(b.label || "S1")}</g>;
    case "serienschalter":
      return (
        <g>
          <line x1={0} y1={-20} x2={0} y2={-12} stroke={AUS} strokeWidth={2} />
          <line x1={0} y1={-12} x2={z.an ? -14 : -20} y2={z.an ? 14 : 8} stroke={z.an ? AN : AUS} strokeWidth={2.2} strokeLinecap="round" />
          <line x1={0} y1={-12} x2={z.an2 ? 14 : 20} y2={z.an2 ? 14 : 8} stroke={z.an2 ? AN : AUS} strokeWidth={2.2} strokeLinecap="round" />
          {t(b.label || "S (Serie)")}
        </g>
      );
    case "taster":
      return (
        <g>
          <Hebel zu={!!z.gedrueckt} />
          <line x1={z.gedrueckt ? -6 : -14} y1={-2} x2={z.gedrueckt ? -14 : -20} y2={-2} stroke={AUS} strokeWidth={1.4} />
          {t(b.label || "T1")}
        </g>
      );
    case "oeffner":
      return (
        <g>
          <line x1={0} y1={-14} x2={z.gedrueckt ? -10 : 0} y2={12} stroke={z.gedrueckt ? AUS : AN} strokeWidth={2.4} strokeLinecap="round" />
          <line x1={-6} y1={-14} x2={6} y2={-14} stroke={AUS} strokeWidth={1.6} />
          {t(b.label || "Ö1")}
        </g>
      );
    case "wechsler": {
      // kippen: Geometrie vertikal spiegeln, Beschriftung bleibt lesbar
      const f = b.kippen ? -1 : 1;
      return (
        <g>
          <line x1={0} y1={-20 * f} x2={0} y2={-12 * f} stroke={AUS} strokeWidth={2} />
          <line x1={0} y1={-12 * f} x2={z.stellung ? 14 : -14} y2={14 * f} stroke={AN} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={-14} cy={16 * f} r={2} fill={AUS} />
          <circle cx={14} cy={16 * f} r={2} fill={AUS} />
          {t(b.label || "S3")}
        </g>
      );
    }
    case "kreuz":
      return (
        <g>
          {z.stellung
            ? <>
                <line x1={-14} y1={-14} x2={14} y2={14} stroke={AN} strokeWidth={2.2} />
                <line x1={14} y1={-14} x2={-14} y2={14} stroke={AN} strokeWidth={2.2} />
              </>
            : <>
                <line x1={-14} y1={-14} x2={-14} y2={14} stroke={AN} strokeWidth={2.2} />
                <line x1={14} y1={-14} x2={14} y2={14} stroke={AN} strokeWidth={2.2} />
              </>}
          {t(b.label || "S6 (Kreuz)")}
        </g>
      );
    case "stromstoss":
    case "treppenlicht":
    case "nachlauf": {
      const spule = an();
      const rest = Math.ceil(z.restzeit ?? 0);
      const name = b.typ === "stromstoss" ? "S⤸" : b.typ === "treppenlicht" ? "t⏱" : "t→";
      return (
        <g>
          <rect x={-24} y={-11} width={16} height={22} fill="none" stroke={spule ? AN : AUS} strokeWidth={2} />
          <text x={-16} y={4} textAnchor="middle" fontSize={8.5} fill={spule ? AN : AUS}>{name}</text>
          <Hebel zu={!!z.kontakt} x={16} />
          {b.typ !== "stromstoss" && z.kontakt && rest > 0 && (
            <text x={16} y={-20} textAnchor="middle" fontSize={9} fill={AN}>{rest}s</text>
          )}
          {t(b.label || (b.typ === "stromstoss" ? "Stromstossrelais" : b.typ === "treppenlicht" ? "Treppenlicht-Automat" : "Nachlauf-Relais"), 36, 9)}
        </g>
      );
    }
    case "schuetz": {
      const anZ = !!z.kontakt;
      return (
        <g>
          <rect x={-38} y={-11} width={16} height={22} fill="none" stroke={an() ? AN : AUS} strokeWidth={2} />
          <text x={-30} y={3.5} textAnchor="middle" fontSize={8} fill={an() ? AN : AUS}>K</text>
          <Hebel zu={anZ} x={-10} />
          <Hebel zu={anZ} x={5} />
          <Hebel zu={anZ} x={20} />
          <Hebel zu={anZ} x={38} />
          <line x1={44} y1={-14} x2={54 + (anZ ? -10 : 0)} y2={anZ ? 12 : -14} stroke={anZ ? AUS : AN} strokeWidth={2} strokeLinecap="round" />
          <text x={54} y={-18} textAnchor="middle" fontSize={7.5} fill={AUS}>NC</text>
          {t(b.label || "K1", 36, 10)}
        </g>
      );
    }
    case "fi": {
      const aus = !!z.ausgeloest;
      return (
        <g>
          <rect x={-20} y={-14} width={40} height={28} rx={3} fill={aus ? "rgba(239,68,68,.15)" : "none"} stroke={aus ? ROT : GRUEN} strokeWidth={2} />
          <text y={4} textAnchor="middle" fontSize={9} fontWeight={700} fill={aus ? ROT : GRUEN}>{aus ? "FI ⤫" : "FI"}</text>
          <circle cx={14} cy={-8} r={3} fill="#f59e0b" />
          {t(b.label || "30 mA", 36, 9)}
        </g>
      );
    }
    case "ls": {
      const aus = !!z.ausgeloest;
      return (
        <g>
          <rect x={-11} y={-14} width={22} height={28} rx={3} fill={aus ? "rgba(239,68,68,.15)" : "none"} stroke={aus ? ROT : AUS} strokeWidth={2} />
          <text y={4} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={aus ? ROT : AUS}>{aus ? "⤫" : b.label || `B${b.ampere ?? 13}`}</text>
          {t("LS", 36, 9)}
        </g>
      );
    }
    case "sicherung": {
      const aus = !!z.ausgeloest;
      return (
        <g>
          <rect x={-6} y={-14} width={12} height={28} fill="none" stroke={aus ? ROT : AUS} strokeWidth={2} />
          {aus ? <text y={4} textAnchor="middle" fontSize={9} fill={ROT}>⤫</text> : <line x1={0} y1={-14} x2={0} y2={14} stroke={AUS} strokeWidth={1.4} />}
          {t(b.label || "F1", 36, 9)}
        </g>
      );
    }
    case "motorschutz": {
      const aus = !!z.ausgeloest;
      return (
        <g>
          <rect x={-30} y={-14} width={60} height={28} rx={3} fill={aus ? "rgba(239,68,68,.15)" : "none"} stroke={aus ? ROT : AUS} strokeWidth={2} />
          <text y={4} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={aus ? ROT : AUS}>{aus ? "AUSGELÖST" : b.label || "Q1  I▷"}</text>
          {t("Motorschutz", 36, 9)}
        </g>
      );
    }
    case "trafo":
      return (
        <g>
          <circle cy={-7} r={10} fill="none" stroke={an() ? AN : AUS} strokeWidth={2} />
          <circle cy={7} r={10} fill="none" stroke={an() ? AN : AUS} strokeWidth={2} />
          {t(b.label || "230/12 V", 38, 9)}
        </g>
      );
    case "pir": {
      const aktivP = !!z.kontakt;
      return (
        <g>
          <rect x={-14} y={-12} width={28} height={24} rx={4} fill="none" stroke={aktivP ? AN : AUS} strokeWidth={2} />
          <text y={4} textAnchor="middle" fontSize={8.5} fill={aktivP ? AN : AUS}>PIR</text>
          {aktivP && <path d="M 18 -8 A 12 12 0 0 1 18 8" fill="none" stroke={AN} strokeWidth={1.5} />}
          {t(b.label || "Bewegungsmelder", 36, 9)}
        </g>
      );
    }
    case "dimmer": {
      const stufe = z.stufe ?? 0;
      return (
        <g>
          <rect x={-14} y={-12} width={28} height={24} rx={4} fill="none" stroke={stufe > 0 ? AN : AUS} strokeWidth={2} />
          <path d="M -8 6 L 8 6 L 8 -6 Z" fill={stufe > 0 ? AN : AUS} opacity={0.8} />
          {t(`${stufe} %`, 36, 9)}
        </g>
      );
    }
    case "zeitschaltuhr": {
      const h = z.stunde ?? 12;
      return (
        <g>
          <circle r={12} fill="none" stroke={AUS} strokeWidth={2} />
          <line x1={0} y1={0} x2={0} y2={-8} stroke={AUS} strokeWidth={1.6} transform={`rotate(${(h % 12) * 30})`} />
          {t(`${Math.floor(h)}:00 Uhr`, 34, 9)}
        </g>
      );
    }
    case "daemmerung": {
      const hell = z.helligkeit ?? 80;
      return (
        <g>
          <rect x={-14} y={-12} width={28} height={24} rx={4} fill="none" stroke={AUS} strokeWidth={2} />
          <text y={4} textAnchor="middle" fontSize={10}>{hell < (b.schwelle ?? 30) ? "🌙" : "☀️"}</text>
          {t(b.label || "Dämmerung", 36, 9)}
        </g>
      );
    }
    case "thermostat":
      return (
        <g>
          <rect x={-14} y={-12} width={28} height={24} rx={4} fill="none" stroke={AUS} strokeWidth={2} />
          <text y={4} textAnchor="middle" fontSize={9.5} fill={AUS}>ϑ {z.soll ?? 60}°</text>
          {t(b.label || "Thermostat", 36, 9)}
        </g>
      );
    case "endschalter":
      return (
        <g>
          <line x1={0} y1={-14} x2={0} y2={12} stroke={AN} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={-6} cy={-2} r={3.5} fill="none" stroke={AUS} strokeWidth={1.4} />
          {t(b.label || "Endschalter", 36, 8.5)}
        </g>
      );
    case "zeitrelais": {
      const umgeschaltet = !!z.kontakt;
      return (
        <g>
          <rect x={-30} y={-11} width={16} height={22} fill="none" stroke={an() ? AN : AUS} strokeWidth={2} />
          <text x={-22} y={3.5} textAnchor="middle" fontSize={7.5} fill={an() ? AN : AUS}>K⏱</text>
          <Hebel zu={!umgeschaltet} x={2} />
          <Hebel zu={umgeschaltet} x={24} />
          <text x={2} y={-20} textAnchor="middle" fontSize={7.5} fill={AUS}>Y</text>
          <text x={24} y={-20} textAnchor="middle" fontSize={7.5} fill={AUS}>Δ</text>
          {t(b.label || "Zeitrelais Y/Δ", 36, 8.5)}
        </g>
      );
    }
    case "erdschluss": {
      const aktivE = !!z.aktiv;
      return (
        <g opacity={aktivE ? 1 : 0.45}>
          <path d="M 0 -14 L 4 -6 L -4 2 L 0 8" fill="none" stroke={aktivE ? ROT : AUS} strokeWidth={2} />
          <line x1={-9} y1={12} x2={9} y2={12} stroke={aktivE ? GRUEN : AUS} strokeWidth={2} />
          <line x1={-6} y1={16} x2={6} y2={16} stroke={aktivE ? GRUEN : AUS} strokeWidth={2} />
          <line x1={-3} y1={20} x2={3} y2={20} stroke={aktivE ? GRUEN : AUS} strokeWidth={2} />
          {aktivE && <text y={-20} textAnchor="middle" fontSize={11}>⚡</text>}
        </g>
      );
    }
    case "klemme":
      return <circle r={3.5} fill={AUS} />;
    default:
      return <circle r={4} fill={ROT} />;
  }
}
