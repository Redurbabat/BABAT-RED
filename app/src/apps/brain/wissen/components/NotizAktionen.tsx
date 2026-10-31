import type { WissenNotiz } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { Button } from "../../../../touch";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { neueNotiz, updateNotiz } from "../services/WissenService";
import { teileNotiz } from "../services/NotizTeilen";

export function NotizAktionen({ notiz, inhalt, onOpen, showToast }: {
  notiz: WissenNotiz; inhalt: string; onOpen: (id: string) => void; showToast: (message: string) => void;
}) {
  const [, update] = useDB();
  return <RedDisclosure title="Merkzeichen & Kopie" hint="Optionales Merkzeichen oder unabhängige Kopie dieser Notiz">
    <div className="red-touch-scope ui-touch-root" data-e2e="notiz-aktionen">
      <div role="group" aria-label="Merkzeichen der Notiz">
        {["👍", "❤️", "💡", "🔥", "🤔"].map(reaktion => <Button key={reaktion} variant="plain" aria-label={`Merkzeichen ${reaktion}`}
          aria-pressed={notiz.reaktion === reaktion} onClick={() => update(updateNotiz(notiz.id, { reaktion: notiz.reaktion === reaktion ? undefined : reaktion }))}>{reaktion}</Button>)}
      </div>
      {!notiz.vorlage && <Button variant="plain" onClick={async () => {
        const ergebnis = await teileNotiz(notiz, inhalt);
        if (ergebnis === "download") showToast("Markdown-Download gestartet; ohne System-Teilen wird nichts versendet.");
        else if (ergebnis === "fehler") showToast("Teilen nicht möglich. Bitte erneut versuchen oder als Markdown exportieren.");
      }}>Notiz teilen</Button>}
      <Button variant="tinted" onClick={() => {
        const { notiz: kopie, mutator } = neueNotiz(`${notiz.titel} (Kopie)`, notiz.ordner, inhalt);
        update(mutator); onOpen(kopie.id); showToast("Unabhängige Notiz-Kopie erstellt");
      }}>Notiz duplizieren</Button>
    </div>
  </RedDisclosure>;
}
