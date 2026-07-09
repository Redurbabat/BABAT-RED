interface MonatsSegment {
  monat: number; // 0-11
  label: string;
  anzahl: number;
}

interface YearWheelWidgetProps {
  segmente: MonatsSegment[]; // exactly 12 entries, already computed by caller
  jahr: number;
  onMonatClick?: (monat: number) => void;
}

const MITTE = 100;
const RADIUS_MIN = 40;
const RADIUS_MAX = 90;
const GRAD_PRO_MONAT = 30; // 360 / 12
const FARBE = "#38bdf8";

function gradZuRad(grad: number): number {
  return (grad * Math.PI) / 180;
}

function punktAufKreis(radius: number, gradAbMitternacht: number): { x: number; y: number } {
  // -90° Versatz: Start bei 12 Uhr, im Uhrzeigersinn
  const winkel = gradZuRad(gradAbMitternacht - 90);
  return {
    x: MITTE + radius * Math.cos(winkel),
    y: MITTE + radius * Math.sin(winkel),
  };
}

function kurzLabel(label: string): string {
  return label.trim().slice(0, 3);
}

export function YearWheelWidget({ segmente, jahr, onMonatClick }: YearWheelWidgetProps) {
  const maxAnzahl = Math.max(1, ...segmente.map((s) => s.anzahl));

  return (
    <svg viewBox="0 0 200 200" width={200} height={200} role="img" aria-label={`Jahresrad ${jahr}`}>
      <circle cx={MITTE} cy={MITTE} r={RADIUS_MAX} fill="none" stroke="var(--border, #334155)" strokeWidth={1} />
      <text x={MITTE} y={MITTE} textAnchor="middle" dominantBaseline="middle" fontSize={10} fill="currentColor">
        {jahr}
      </text>
      {segmente.map((segment) => {
        const startGrad = segment.monat * GRAD_PRO_MONAT;
        const endGrad = startGrad + GRAD_PRO_MONAT;
        const anteil = segment.anzahl / maxAnzahl;
        const radius = RADIUS_MIN + anteil * (RADIUS_MAX - RADIUS_MIN);

        const start = punktAufKreis(radius, startGrad);
        const ende = punktAufKreis(radius, endGrad);
        const mitteGrad = startGrad + GRAD_PRO_MONAT / 2;
        const labelPunkt = punktAufKreis(RADIUS_MAX + 6, mitteGrad);

        const pfad = `M ${MITTE} ${MITTE} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} L ${ende.x.toFixed(2)} ${ende.y.toFixed(2)} Z`;

        return (
          <g key={segment.monat}>
            <path
              d={pfad}
              fill={FARBE}
              fillOpacity={0.25 + anteil * 0.65}
              stroke="#0f172a"
              strokeWidth={0.5}
              style={onMonatClick ? { cursor: "pointer" } : undefined}
              onClick={onMonatClick ? () => onMonatClick(segment.monat) : undefined}
            >
              <title>{`${segment.label}: ${segment.anzahl}`}</title>
            </path>
            <text
              x={labelPunkt.x}
              y={labelPunkt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={7}
              fill="currentColor"
            >
              {kurzLabel(segment.label)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
