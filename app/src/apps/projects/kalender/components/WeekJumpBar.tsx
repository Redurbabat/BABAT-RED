import { useState } from "react";
import { findeMontagDerIsoWoche } from "../services/WeekJumpService";

interface WeekJumpBarProps {
  jahr: number;
  onJump: (dateIso: string) => void;
}

export function WeekJumpBar({ jahr, onJump }: WeekJumpBarProps) {
  const [wocheText, setWocheText] = useState("");

  function springen() {
    const wochenNummer = Number(wocheText);
    if (!Number.isFinite(wochenNummer) || wochenNummer < 1 || wochenNummer > 53) {
      return;
    }
    onJump(findeMontagDerIsoWoche(jahr, wochenNummer));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        springen();
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 13,
      }}
    >
      <label htmlFor="kw-sprung-input" style={{ opacity: 0.7 }}>
        KW
      </label>
      <input
        id="kw-sprung-input"
        type="number"
        min={1}
        max={53}
        value={wocheText}
        onChange={(e) => setWocheText(e.target.value)}
        placeholder="1-53"
        style={{
          width: 56,
          padding: "3px 6px",
          borderRadius: 6,
          border: "1px solid rgba(128,128,128,0.35)",
          background: "rgba(128,128,128,0.06)",
          color: "inherit",
        }}
      />
      <button
        type="submit"
        style={{
          padding: "3px 10px",
          borderRadius: 6,
          border: "1px solid rgba(128,128,128,0.35)",
          background: "rgba(128,128,128,0.08)",
          color: "inherit",
          cursor: "pointer",
        }}
      >
        Springen
      </button>
    </form>
  );
}
