// Rein präsentationelles Widget: zeigt nächsten Vollmond/Neumond an.

import { fmtDate } from "../../../../utils/date";

interface NextMoonPhaseWidgetProps {
  naechsterVollmond: string | null;
  naechsterNeumond: string | null;
}

export function NextMoonPhaseWidget({ naechsterVollmond, naechsterNeumond }: NextMoonPhaseWidgetProps) {
  if (!naechsterVollmond && !naechsterNeumond) return null;

  return (
    <div style={{ borderRadius: 12, padding: 10, background: "var(--panel-2)", display: "flex", gap: 16, fontSize: 13 }}>
      {naechsterVollmond && <span>🌕 Vollmond: {fmtDate(naechsterVollmond)}</span>}
      {naechsterNeumond && <span>🌑 Neumond: {fmtDate(naechsterNeumond)}</span>}
    </div>
  );
}
