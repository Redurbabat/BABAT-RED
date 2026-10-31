import { useState, type RefObject } from "react";
import { Toggle } from "../../../touch";
import { GRAPH_TRAUM_KEY, leseGraphTraum } from "./graphTraum";

/** Local visual preference, live engine ref: no restart and no document write. */
export function GraphTraumSchalter({ wertRef }: { wertRef: RefObject<boolean> }) {
  const [an, setAn] = useState(leseGraphTraum);
  return <div className="red-touch-scope ui-touch-root" style={{ maxWidth: "100%" }}>
    <Toggle label="Traum-Modus – ruhiger Graph" checked={an} onChange={wert => {
      wertRef.current = wert;
      setAn(wert);
      try { localStorage.setItem(GRAPH_TRAUM_KEY, wert ? "1" : "0"); } catch { /* session-only */ }
    }} />
    <p style={{ fontSize: 12, color: "var(--muted-c)", margin: "4px 0" }}>Langsamere Bewegung, ruhiger Rand. Pause, reduzierte Bewegung und 3D-Aus bleiben vorrangig.</p>
  </div>;
}
