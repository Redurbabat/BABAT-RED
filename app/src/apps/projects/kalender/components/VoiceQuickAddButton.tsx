import { useState } from "react";
import {
  isSpracherkennungVerfuegbar,
  verarbeiteSpracheingabe,
  type SpracheingabeErgebnis,
} from "../services/VoiceQuickAddService";

interface SpeechRecognitionResultLike {
  results: { [index: number]: { [index: number]: { transcript: string } } };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  start(): void;
  onresult: ((event: SpeechRecognitionResultLike) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionWindow {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

interface VoiceQuickAddButtonProps {
  onErgebnis: (ergebnis: SpracheingabeErgebnis) => void;
  onError?: (nachricht: string) => void;
}

export function VoiceQuickAddButton({ onErgebnis, onError }: VoiceQuickAddButtonProps) {
  const [hoert, setHoert] = useState(false);

  function starteAufnahme() {
    if (!isSpracherkennungVerfuegbar()) {
      onError?.("Spracherkennung wird von diesem Browser nicht unterstützt.");
      return;
    }

    const win = window as unknown as SpeechRecognitionWindow;
    const Engine = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Engine) {
      onError?.("Spracherkennung wird von diesem Browser nicht unterstützt.");
      return;
    }

    const erkennung = new Engine();
    erkennung.lang = "de-DE";
    erkennung.interimResults = false;

    erkennung.onresult = (event) => {
      const transkript = event.results[0][0].transcript;
      const ergebnis = verarbeiteSpracheingabe(transkript, new Date());
      onErgebnis(ergebnis);
    };

    erkennung.onerror = () => {
      onError?.("Spracherkennung ist fehlgeschlagen. Bitte erneut versuchen.");
      setHoert(false);
    };

    erkennung.onend = () => {
      setHoert(false);
    };

    setHoert(true);
    erkennung.start();
  }

  return (
    <button type="button" onClick={starteAufnahme} disabled={hoert}>
      {hoert ? "🎤 Höre zu..." : "🎤"}
    </button>
  );
}
