interface BalanceErgebnis {
  arbeitAnzahl: number;
  privatAnzahl: number;
  arbeitAnteil: number;
}

interface WorkLifeBalanceWidgetProps {
  balance: BalanceErgebnis;
}

const HINWEIS_TEXT =
  "Geschätzt aus den Kategorienamen deiner Termine (z. B. \"Arbeit\", \"Büro\", \"Meeting\") — " +
  "keine exakte Zeiterfassung, sondern eine grobe Näherung.";

export function WorkLifeBalanceWidget({ balance }: WorkLifeBalanceWidgetProps) {
  const { arbeitAnzahl, privatAnzahl, arbeitAnteil } = balance;
  const privatAnteil = 100 - arbeitAnteil;

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ margin: "0 0 4px" }}>⚖️ Arbeit-Privat-Balance</h3>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 12 }} title={HINWEIS_TEXT}>
        {HINWEIS_TEXT}
      </div>

      <div
        role="img"
        aria-label={`${arbeitAnteil}% Arbeit, ${privatAnteil}% Privat (geschätzt aus Kategorienamen)`}
        title={HINWEIS_TEXT}
        style={{
          display: "flex",
          width: "100%",
          height: 14,
          borderRadius: 999,
          overflow: "hidden",
          border: "1px solid #e5e4e7",
        }}
      >
        <div
          style={{
            width: `${arbeitAnteil}%`,
            background: "#6366f1",
            transition: "width 0.3s ease",
          }}
        />
        <div
          style={{
            width: `${privatAnteil}%`,
            background: "#d1d5db",
            transition: "width 0.3s ease",
          }}
        />
      </div>

      <div style={{ fontSize: 13, marginTop: 8, opacity: 0.85 }} title={HINWEIS_TEXT}>
        ⚖️ {arbeitAnteil}% Arbeit · {privatAnteil}% Privat (geschätzt aus Kategorienamen)
      </div>

      <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>
        {arbeitAnzahl} Arbeits-Termine · {privatAnzahl} private Termine
      </div>
    </div>
  );
}
