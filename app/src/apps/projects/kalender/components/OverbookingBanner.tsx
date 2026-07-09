import { fmtDate } from "../../../../utils/date";

interface UeberbuchterTag {
  date: string;
  gesamtMinuten: number;
  anzahlTermine: number;
}

interface OverbookingBannerProps {
  tage: UeberbuchterTag[];
  onDayClick?: (date: string) => void;
}

function fmtMinuten(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}min` : `${m}min`;
}

export function OverbookingBanner({ tage, onDayClick }: OverbookingBannerProps) {
  if (tage.length === 0) return null;

  return (
    <div style={{ border: "1px solid #f59e0b", borderRadius: 12, padding: 10, background: "rgba(245,158,11,0.08)" }}>
      <strong style={{ fontSize: 13 }}>📅 {tage.length} überbuchte(r) Tag(e)</strong>
      {tage.slice(0, 5).map((t, i) => (
        <div
          key={i}
          onClick={onDayClick ? () => onDayClick(t.date) : undefined}
          style={{
            fontSize: 12,
            marginTop: 4,
            cursor: onDayClick ? "pointer" : "default",
          }}
        >
          {fmtDate(t.date)}: {fmtMinuten(t.gesamtMinuten)} verplant, {t.anzahlTermine} Termine
        </div>
      ))}
    </div>
  );
}
