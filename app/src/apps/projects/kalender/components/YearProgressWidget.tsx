interface Jahresfortschritt {
  prozentVerstrichen: number;
  tageVerstrichen: number;
  tageGesamt: number;
  tageVerbleibend: number;
}

interface YearProgressWidgetProps {
  fortschritt: Jahresfortschritt;
  jahr: number;
}

export function YearProgressWidget({ fortschritt, jahr }: YearProgressWidgetProps) {
  return (
    <div className="kalender-year-progress-widget">
      <h3>📅 Jahresfortschritt {jahr}</h3>
      <div style={{ background: "var(--panel-2)", borderRadius: 999, height: 10 }}>
        <div
          style={{
            width: `${fortschritt.prozentVerstrichen}%`,
            background: "#38bdf8",
            borderRadius: 999,
            height: 10,
          }}
        />
      </div>
      <p>
        {fortschritt.prozentVerstrichen}% verstrichen · noch {fortschritt.tageVerbleibend} Tage
      </p>
    </div>
  );
}
