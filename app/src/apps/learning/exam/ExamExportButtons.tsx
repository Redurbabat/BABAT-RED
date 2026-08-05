import type { ExamBlueprint } from "./ExamService";
import { ladeHerunter, ladeCsvHerunter } from "../../../utils/portabel";
import { examFragenMarkdown, examFragenCsvZeilen, examDateiname, EXAM_CSV_KOPF } from "./ExamExport";

/** Kleiner additiver Export-Block: nimmt den generierten Prüfungssatz offline mit
 * (Markdown zum Ausdrucken/Lernen, CSV für Anki/Tabellen). Rein clientseitig. */
export function ExamExportButtons({
  blueprint,
  showToast,
}: {
  blueprint: ExamBlueprint;
  showToast: (msg: string) => void;
}) {
  const anzahl = blueprint.questions.length;
  if (!anzahl) return null;
  const label = `${anzahl} Frage${anzahl === 1 ? "" : "n"}`;

  const exportMarkdown = () => {
    ladeHerunter(examDateiname(blueprint, "md"), examFragenMarkdown(blueprint), "text/markdown");
    showToast(`${label} als Markdown exportiert.`);
  };
  const exportCsv = () => {
    ladeCsvHerunter(examDateiname(blueprint, "csv"), EXAM_CSV_KOPF, examFragenCsvZeilen(blueprint));
    showToast(`${label} als CSV exportiert.`);
  };

  return (
    <div className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <strong style={{ fontSize: 14 }}>📤 Fragen exportieren</strong>
        <span style={{ fontSize: 12, opacity: 0.7 }}>{label} · mit Musterantwort</span>
      </div>
      <p style={{ fontSize: 12.5, color: "var(--wow-muted)", margin: "6px 0 10px" }}>
        Nimm den Pruefungssatz offline mit: Markdown zum Ausdrucken und Lernen, CSV fuer Anki oder Tabellen.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="wow-btn" onClick={exportMarkdown} aria-label="Fragen als Markdown herunterladen" style={{ borderColor: "#e0404d" }}>
          ⬇ Markdown
        </button>
        <button className="wow-btn" onClick={exportCsv} aria-label="Fragen als CSV herunterladen" style={{ borderColor: "#8fa5ae" }}>
          ⬇ CSV (Frage/Antwort/Skill)
        </button>
      </div>
    </div>
  );
}
