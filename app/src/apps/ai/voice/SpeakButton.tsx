import { useEffect, useState } from "react";
import { sprachAusgabeVerfuegbar, sprich, stoppSprechen } from "./VoiceService";

/* 🔊 Vorlese-Knopf (RED Voice Stufe 1). Liest den übergebenen Text vor und
 * schaltet auf „Stopp" um, solange gesprochen wird. Blendet sich aus, wenn
 * der Browser keine Sprachausgabe kann. */
export function SpeakButton({ text, label = "Vorlesen", className = "wow-btn" }: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [sprechen, setSprechen] = useState(false);

  // Beim Verlassen der Seite nicht weiterreden.
  useEffect(() => () => stoppSprechen(), []);

  if (!sprachAusgabeVerfuegbar()) return null;

  const toggle = () => {
    if (sprechen) {
      stoppSprechen();
      setSprechen(false);
    } else {
      sprich(text, { onEnde: () => setSprechen(false) });
      setSprechen(true);
    }
  };

  return (
    <button className={className} onClick={toggle} aria-label={sprechen ? "Vorlesen stoppen" : label}>
      {sprechen ? "⏹ Stopp" : `🔊 ${label}`}
    </button>
  );
}
