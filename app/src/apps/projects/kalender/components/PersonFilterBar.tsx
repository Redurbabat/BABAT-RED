interface PersonHaeufigkeit {
  person: string;
  anzahl: number;
}

interface PersonFilterBarProps {
  personen: PersonHaeufigkeit[];
  aktivePerson: string | null;
  onSelect: (person: string | null) => void;
}

export function PersonFilterBar({ personen, aktivePerson, onSelect }: PersonFilterBarProps) {
  if (personen.length === 0) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>👤</span>
      {personen.map(({ person, anzahl }) => {
        const aktiv = aktivePerson === person;
        return (
          <button
            key={person}
            onClick={() => onSelect(aktiv ? null : person)}
            title={person}
            style={{
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 12,
              cursor: "pointer",
              color: "inherit",
              background: aktiv ? "#a855f733" : "var(--panel-2)",
              border: aktiv ? "1px solid #a855f7" : "1px solid transparent",
              opacity: aktiv ? 1 : 0.7,
            }}
          >
            @{person} ({anzahl})
          </button>
        );
      })}
    </div>
  );
}
