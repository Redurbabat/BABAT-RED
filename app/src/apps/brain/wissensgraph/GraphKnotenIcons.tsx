import { useState, type RefObject } from "react";
import { Toggle } from "../../../touch";
import { GRAPH_ICONS_KEY, leseGraphIcons } from "./graphIcons";
export function GraphKnotenIcons({ wertRef }: { wertRef: RefObject<boolean> }) {
  const [an, setAn] = useState(leseGraphIcons);
  return <div className="red-touch-scope ui-touch-root">
    <Toggle label="Typ-Icons an Knoten" checked={an} onChange={wert => {
      wertRef.current = wert; setAn(wert);
      try { localStorage.setItem(GRAPH_ICONS_KEY, wert ? "1" : "0"); } catch { /* session-only */ }
    }} />
  </div>;
}
