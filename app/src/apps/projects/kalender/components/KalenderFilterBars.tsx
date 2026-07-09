import type { TagHaeufigkeit } from "../services/TagExtractionService";
import type { PersonHaeufigkeit } from "../services/PersonExtractionService";
import type { OrtHaeufigkeit } from "../services/HaeufigeOrteService";
import { type Anzeigedichte } from "../services/DisplayDensityService";
import { TagFilterBar } from "./TagFilterBar";
import { PersonFilterBar } from "./PersonFilterBar";
import { OrtFilterBar } from "./OrtFilterBar";
import { FeiertagsModusToggle } from "./FeiertagsModusToggle";
import { DisplayDensityToggle } from "./DisplayDensityToggle";
import { ColorblindPaletteToggle } from "./ColorblindPaletteToggle";
import { DurationFilterSlider } from "./DurationFilterSlider";
import { PasteImportBar } from "./PasteImportBar";
import { DateRangeFilterBar } from "./DateRangeFilterBar";
import type { DatumsBereich } from "../services/DateRangeFilterService";
import { NotesFilterBar } from "./NotesFilterBar";
import type { NotizFilterModus } from "../services/NotesFilterService";
import type { KalenderEvent } from "../../../../database/schema";

interface KalenderFilterBarsProps {
  tagListe: TagHaeufigkeit[];
  aktiverTag: string | null;
  onSelectTag: (tag: string | null) => void;
  personListe: PersonHaeufigkeit[];
  aktivePerson: string | null;
  onSelectPerson: (person: string | null) => void;
  ortListe: OrtHaeufigkeit[];
  aktiverOrt: string | null;
  onSelectOrt: (ort: string | null) => void;
  feiertagsModus: boolean;
  onToggleFeiertag: () => void;
  dichte: Anzeigedichte;
  onDichteChange: (d: Anzeigedichte) => void;
  farbenblindModus: boolean;
  onToggleFarbenblind: () => void;
  minDauerMin: number;
  onMinDauerChange: (n: number) => void;
  onPasteImport: (events: KalenderEvent[]) => void;
  datumsBereich: DatumsBereich;
  onDatumsBereichChange: (bereich: DatumsBereich) => void;
  notizModus: NotizFilterModus;
  onNotizModusChange: (modus: NotizFilterModus) => void;
}

/** Bündelt Tag/Person/Ort-Filterleisten + die Toggle-Reihe, damit KalenderView.tsx schlank bleibt. */
export function KalenderFilterBars({
  tagListe,
  aktiverTag,
  onSelectTag,
  personListe,
  aktivePerson,
  onSelectPerson,
  ortListe,
  aktiverOrt,
  onSelectOrt,
  feiertagsModus,
  onToggleFeiertag,
  dichte,
  onDichteChange,
  farbenblindModus,
  onToggleFarbenblind,
  minDauerMin,
  onMinDauerChange,
  onPasteImport,
  datumsBereich,
  onDatumsBereichChange,
  notizModus,
  onNotizModusChange,
}: KalenderFilterBarsProps) {
  return (
    <>
      <TagFilterBar tags={tagListe} aktiverTag={aktiverTag} onSelect={onSelectTag} />
      <PersonFilterBar personen={personListe} aktivePerson={aktivePerson} onSelect={onSelectPerson} />
      <OrtFilterBar orte={ortListe} aktiverOrt={aktiverOrt} onSelect={onSelectOrt} />
      <DateRangeFilterBar bereich={datumsBereich} onChange={onDatumsBereichChange} />
      <NotesFilterBar modus={notizModus} onChange={onNotizModusChange} />
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <FeiertagsModusToggle aktiv={feiertagsModus} onToggle={onToggleFeiertag} />
        <DisplayDensityToggle dichte={dichte} onChange={onDichteChange} />
        <ColorblindPaletteToggle aktiv={farbenblindModus} onToggle={onToggleFarbenblind} />
        <DurationFilterSlider minuten={minDauerMin} onChange={onMinDauerChange} />
        <PasteImportBar onImport={onPasteImport} />
      </div>
    </>
  );
}
