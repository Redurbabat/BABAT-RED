import { useState } from "react";

interface DatumsBereich {
  von: string;
  bis: string;
}

interface CompareRangePickerProps {
  onCompare: (bereichA: DatumsBereich, bereichB: DatumsBereich) => void;
}

export function CompareRangePicker({ onCompare }: CompareRangePickerProps) {
  const [vonA, setVonA] = useState("");
  const [bisA, setBisA] = useState("");
  const [vonB, setVonB] = useState("");
  const [bisB, setBisB] = useState("");

  const unvollstaendig = !vonA || !bisA || !vonB || !bisB;

  function handleVergleichen() {
    if (unvollstaendig) return;
    onCompare({ von: vonA, bis: bisA }, { von: vonB, bis: bisB });
  }

  return (
    <div className="compare-range-picker">
      <div className="compare-range-picker__gruppen">
        <fieldset className="compare-range-picker__gruppe">
          <legend>Zeitraum A</legend>
          <label>
            von
            <input
              type="date"
              value={vonA}
              onChange={(e) => setVonA(e.target.value)}
            />
          </label>
          <label>
            bis
            <input
              type="date"
              value={bisA}
              onChange={(e) => setBisA(e.target.value)}
            />
          </label>
        </fieldset>

        <fieldset className="compare-range-picker__gruppe">
          <legend>Zeitraum B</legend>
          <label>
            von
            <input
              type="date"
              value={vonB}
              onChange={(e) => setVonB(e.target.value)}
            />
          </label>
          <label>
            bis
            <input
              type="date"
              value={bisB}
              onChange={(e) => setBisB(e.target.value)}
            />
          </label>
        </fieldset>
      </div>

      <button
        type="button"
        className="compare-range-picker__button"
        disabled={unvollstaendig}
        onClick={handleVergleichen}
      >
        Vergleichen
      </button>
    </div>
  );
}
