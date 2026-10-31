import { useState } from "react";
import { Button } from "../../../../touch";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import type { WissenOrdner } from "../../../../database/schema";
export type NotizSuchFilter = { suche: string; tag: string; ordner: WissenOrdner | "alle" | "favoriten" | "vorlagen" };
type Suche = NotizSuchFilter & { label: string };
const KEY = "redOs.wissenSuchen";
const ORDNER = ["inbox", "projects", "areas", "resources", "archive", "alle", "favoriten", "vorlagen"];
export function leseNotizSuchen(): Suche[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(data) ? data.filter((s): s is Suche => s && typeof s.label === "string" && s.label.length <= 80
      && typeof s.suche === "string" && s.suche.length <= 400 && typeof s.tag === "string" && s.tag.length <= 100
      && ORDNER.includes(s.ordner)).slice(0, 8) : [];
  } catch { return []; }
}
export function GespeicherteNotizSuchen({ filter, onWaehlen }: { filter: NotizSuchFilter; onWaehlen: (filter: NotizSuchFilter) => void }) {
  const [suchen, setSuchen] = useState(leseNotizSuchen);
  const schreibe = (werte: Suche[]) => {
    setSuchen(werte);
    try { localStorage.setItem(KEY, JSON.stringify(werte)); } catch { /* session still usable */ }
  };
  const gleich = (s: Suche) => s.suche === filter.suche.trim() && s.tag === filter.tag && s.ordner === filter.ordner;
  return <RedDisclosure title="Gespeicherte Suchen" hint="Bis zu acht Filter auf diesem Gerät">
    <div className="red-touch-scope ui-touch-root" data-e2e="notiz-suchen">
      {suchen.map((s, index) => <div key={`${index}-${s.label}`}>
        <Button variant="plain" onClick={() => onWaehlen(s)}>{s.label}</Button>
        <Button variant="plain" aria-label={`Gespeicherte Suche ${s.label} entfernen`} onClick={() => schreibe(suchen.filter((_, i) => i !== index))}>Entfernen</Button>
      </div>)}
      <Button variant="tinted" disabled={suchen.length >= 8 || suchen.some(gleich) || (!filter.suche.trim() && !filter.tag && filter.ordner === "alle")}
        onClick={() => schreibe([...suchen, { ...filter, suche: filter.suche.trim().slice(0, 400),
          label: [filter.suche.trim(), filter.tag && `#${filter.tag}`, filter.ordner !== "alle" && filter.ordner].filter(Boolean).join(" · ").slice(0, 80) }])}>
        Aktuelle Suche merken
      </Button>
    </div>
  </RedDisclosure>;
}
