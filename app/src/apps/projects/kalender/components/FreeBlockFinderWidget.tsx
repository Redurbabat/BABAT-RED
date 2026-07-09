import type { FreierBlock } from "../services/FreeBlockFinderService";

function dauerLabel(dauerMin: number): string {
  if (dauerMin < 60) return `${dauerMin}min`;
  const h = Math.floor(dauerMin / 60);
  const m = dauerMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

export function FocusBlockWidget({ block }: { block: FreierBlock | null }) {
  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      {block ? (
        <div style={{ fontSize: 13, fontWeight: 500 }}>
          🧘 Längste freie Zeit heute: {block.start}–{block.ende} (
          {dauerLabel(block.dauerMin)})
        </div>
      ) : (
        <div style={{ color: "var(--muted-c)", fontSize: 13 }}>
          Kein freier Block gefunden
        </div>
      )}
    </div>
  );
}
