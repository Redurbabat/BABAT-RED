interface Props {
  anzahl: number;
  onConfirm: () => void;
}

/** Button für die Sammelaktion "vergangene, unmarkierte Termine als erledigt markieren". */
export default function BulkMarkCompletedButton({ anzahl, onConfirm }: Props) {
  if (anzahl === 0) return null;

  function handleClick() {
    const ok = window.confirm(
      `${anzahl} vergangene Termine ohne Status als "erledigt" markieren?`,
    );
    if (ok) onConfirm();
  }

  return (
    <button type="button" onClick={handleClick}>
      ✅ {anzahl} vergangene Termine als erledigt markieren
    </button>
  );
}
