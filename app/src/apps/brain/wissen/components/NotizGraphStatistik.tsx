import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { Button } from "../../../../touch";
import { aktivitaetJeTag, toteLinks, verbindungsStatistik } from "../services/NotizGraphStatistik";

export function NotizGraphStatistik({ onGraph }: { onGraph: (ids: string[], label: string) => void }) {
  const [db] = useDB(), [offen, setOffen] = useState(false);
  const zahlen = offen ? verbindungsStatistik(db) : null;
  return <RedDisclosure title="Verbindungen & Aktivität" hint="Echte Notiz-Verweise und lokale Tagesgrenzen" onOpenChange={setOffen}>
    {zahlen && <div className="red-touch-scope ui-touch-root" data-e2e="notiz-graph-statistik">
      <p>{zahlen.notizen} aktive Notizen · {zahlen.linksGesamt} Verweise · {zahlen.mitLinks} vernetzt · {zahlen.oJeNotiz} Verweise pro Notiz</p>
      <h3>Nicht vorhandene Linkziele ({zahlen.tote})</h3>
      <p>Verweise auf archivierte Notizen gelten weiterhin als vorhanden. Es wird nichts automatisch angelegt oder gelöscht.</p>
      {toteLinks(db).map((link, i) => <div key={`${link.notizId}-${i}`}>
        <Button variant="plain" onClick={() => onGraph([link.notizId], "Ausgangsnotiz")}>{link.notizTitel} → {link.ziel}</Button>
      </div>)}
      <h3>Letzte 14 Tage</h3>
      <p>Erstellung und jeweils letzte Änderung der heutigen Notizen, keine vollständige Bearbeitungshistorie.</p>
      <ul>{aktivitaetJeTag(db, 14).map(tag => <li key={tag.iso}>{tag.iso}: {tag.neu} neu · {tag.geaendert} zuletzt geändert</li>)}</ul>
    </div>}
  </RedDisclosure>;
}
