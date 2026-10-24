import { FileText, ScanLine } from "lucide-react";
import type { DokumentMeta } from "../../../../database/schema";
import type { TabId } from "../../../../app/redOsSpaces";
import { RedPage, RedPageSection, RedPageGrid, RedPageMetric } from "../../../../components/standard/RedPage";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { dokumenteStatistik, formatSize } from "../services/DokumenteService";
import { fmtDate } from "../../../../utils/date";
import "./DokumenteView.css";

export function DocumentsOverview({ docs, loading, error, onNavigate, onSpatial }: {
  docs: DokumentMeta[]; loading: boolean; error: string | null;
  onNavigate: (tab: TabId) => void; onSpatial: () => void;
}) {
  const stat = dokumenteStatistik(docs);
  const recent = [...docs].sort((a, b) => b.datum.localeCompare(a.datum)).slice(0, 4);
  return <div className="red-documents-calm">
    <RedPage variant="overview" appearance="premium" kicker="Dateien & Dokumente" title="Deine Dokumente" lead="Dateien wiederfinden, öffnen und sicher lokal aufbewahren.">
      <nav className="red-documents-entries" aria-label="Dokumentbereiche">
        <button type="button" onClick={() => onNavigate("dokumente")}><FileText size={24} aria-hidden="true" /><span><strong>Bibliothek öffnen</strong><small>Deine PDFs, Bilder und Dateien</small></span></button>
        <button type="button" onClick={() => onNavigate("pdftools")}><ScanLine size={24} aria-hidden="true" /><span><strong>PDF-Werkzeuge</strong><small>Konvertieren, teilen und prüfen</small></span></button>
      </nav>
      {error && <p role="alert">Die Dokumentenliste wird aus dem bisherigen Speicher gelesen. {error}</p>}
      <RedPageSection title="Letzte Dokumente">
        {loading ? <p role="status">Dokumente werden geladen …</p> : recent.length ? <div className="red-documents-recent">
          {recent.map((doc) => <button type="button" key={doc.id} aria-label={`Bibliothek öffnen – ${doc.name}`} onClick={() => onNavigate("dokumente")}><FileText size={18} aria-hidden="true" /><span><strong>{doc.name}</strong><small>{fmtDate(doc.datum.slice(0, 10))} · {formatSize(doc.size)}</small></span></button>)}
        </div> : <p>Deine Dateien erscheinen hier, sobald du sie in der Bibliothek hinzufügst.</p>}
      </RedPageSection>
      <RedDisclosure title="Speicher und Organisation" hint="Dokumentzahl, Tags und belegter Speicher">
        {loading ? <p role="status">Dokumente werden geladen …</p> : <RedPageGrid min="160px">
          <RedPageMetric label="Dokumente" value={String(stat.anzahl)} />
          <RedPageMetric label="Getaggt" value={String(docs.filter((doc) => doc.tags.length).length)} />
          <RedPageMetric label="Speicher" value={formatSize(stat.gesamtGroesse)} />
        </RedPageGrid>}
      </RedDisclosure>
      <RedDisclosure title="Weitere Möglichkeiten" hint="Datenschutz, Notizen und Raumansicht">
        <nav className="red-documents-tools" aria-label="Weitere Dokumentwerkzeuge">
          <button type="button" onClick={() => onNavigate("datenschutz")}>Datenschutz</button>
          <button type="button" onClick={() => onNavigate("wissen")}>Brain Notes</button>
          <button type="button" onClick={onSpatial}>Raumansicht</button>
        </nav>
      </RedDisclosure>
    </RedPage>
  </div>;
}
