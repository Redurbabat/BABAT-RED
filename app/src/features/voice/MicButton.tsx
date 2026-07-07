import { useEffect, useRef, useState } from "react";
import { spracheingabeVerfuegbar, starteHoeren } from "./VoiceService";

/* 🎤 Mikrofon-Knopf (RED Voice Stufe 2). Diktiert per Spracherkennung in
 * ein Feld: onText bekommt live den erkannten Text. Blendet sich aus,
 * wenn der Browser keine Sprach-Eingabe kann. */
export function MicButton({ onText, onFertig, className = "wow-chip", titel = "Sprechen" }: {
  /** Live-Text (wird bei jedem Zwischenergebnis gerufen; ersetzt das Feld). */
  onText?: (text: string) => void;
  /** Einmalig am Ende mit dem fertigen Text — ideal zum Anhängen (Diktat). */
  onFertig?: (text: string) => void;
  className?: string;
  titel?: string;
}) {
  const [hoert, setHoert] = useState(false);
  const handleRef = useRef<{ stopp: () => void } | null>(null);
  const letzterRef = useRef("");

  useEffect(() => () => handleRef.current?.stopp(), []);

  if (!spracheingabeVerfuegbar()) return null;

  const toggle = () => {
    if (hoert) {
      handleRef.current?.stopp();
      setHoert(false);
      return;
    }
    letzterRef.current = "";
    const h = starteHoeren(
      (t) => { letzterRef.current = t; onText?.(t); },
      () => {
        setHoert(false);
        handleRef.current = null;
        if (letzterRef.current) onFertig?.(letzterRef.current);
      },
    );
    if (h) { handleRef.current = h; setHoert(true); }
  };

  return (
    <button
      type="button"
      className={`${className}${hoert ? " mic-an" : ""}`}
      onClick={toggle}
      aria-label={hoert ? "Aufnahme stoppen" : titel}
      title={hoert ? "Ich höre zu … (klick zum Stoppen)" : titel}
    >
      {hoert ? "🔴 hört zu…" : "🎤"}
    </button>
  );
}
