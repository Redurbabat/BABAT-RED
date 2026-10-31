import { useState } from "react";
import type { WissenNotiz } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { Button } from "../../../../touch";
import { unverlinkteErwaehnungen, verlinkeErwaehnung } from "../services/NotizErwaehnungen";

export function NotizErwaehnungen({ titel, alle, onOpen }: {
  titel: string; alle: WissenNotiz[]; onOpen: (id: string) => void;
}) {
  const [offen, setOffen] = useState(false);
  const [, update] = useDB();
  // No scan while the secondary panel is closed, no stale useMemo on mutable DB.
  const treffer = offen ? unverlinkteErwaehnungen(alle, titel) : [];
  return <RedDisclosure title="Unverlinkte Erwähnungen" hint="Lokale Vorschläge · Änderungen nur auf deinen Klick" onOpenChange={setOffen}>
    {offen && <div className="red-notes-mentions red-touch-scope ui-touch-root" data-e2e="note-mentions">
      {treffer.length === 0 && <p>Keine unverlinkten Erwähnungen gefunden.</p>}
      <p role="status">{treffer.length > 0 ? `${treffer.length} Notizen erwähnen „${titel}“ ohne Verweis.` : ""}</p>
      {treffer.map(notiz => <div key={notiz.id}>
        <Button variant="plain" onClick={() => onOpen(notiz.id)}>{notiz.titel}</Button>
        <Button variant="tinted" aria-label={`Erwähnung in ${notiz.titel} verlinken`} onClick={() => update(verlinkeErwaehnung(notiz.id, titel))}>Verlinken</Button>
      </div>)}
    </div>}
  </RedDisclosure>;
}
