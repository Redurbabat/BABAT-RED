import { useState } from "react";
import type { LexisWortart, LexisNiveau } from "../../../../database/schema";

/** Kept at LexisView scope so tab switches preserve unfinished words and imports. */
export function useLexisWortEntwurf() {
  const [importText, setImportText] = useState("");
  // Formular „eigenes Wort"
  const [neuWort, setNeuWort] = useState("");
  const [neuUebers, setNeuUebers] = useState("");
  const [neuArt, setNeuArt] = useState<LexisWortart>("substantiv");
  const [neuNiveau, setNeuNiveau] = useState<LexisNiveau>("A1");
  const [neuThema, setNeuThema] = useState("");
  const [neuBsp, setNeuBsp] = useState("");
  const [neuBspUe, setNeuBspUe] = useState("");
  const [neuAussprache, setNeuAussprache] = useState(""); // 500er #59

  return { importText, setImportText, neuWort, setNeuWort, neuUebers, setNeuUebers, neuArt, setNeuArt, neuNiveau, setNeuNiveau, neuThema, setNeuThema, neuBsp, setNeuBsp, neuBspUe, setNeuBspUe, neuAussprache, setNeuAussprache };
}
