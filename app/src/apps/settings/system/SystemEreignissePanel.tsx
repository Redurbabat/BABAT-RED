import { useEffect, useState } from "react";
import { RedDisclosure } from "../../../components/standard/RedDisclosure";
import { leseEreignisse, SYSTEM_EREIGNIS_EVENT } from "./services/systemEreignisse";

export function SystemEreignissePanel() {
  const [eintraege, setEintraege] = useState(leseEreignisse);
  useEffect(() => {
    const aktualisiere = () => setEintraege(leseEreignisse());
    window.addEventListener(SYSTEM_EREIGNIS_EVENT, aktualisiere);
    return () => window.removeEventListener(SYSTEM_EREIGNIS_EVENT, aktualisiere);
  }, []);
  return <RedDisclosure title="Lokale Systemmeldungen" hint="Bis zu 30 Meldungen · keine Inhalte · keine Übertragung">
    <div data-e2e="system-ereignisse">
      {eintraege.length === 0 ? <p>Noch keine Systemmeldungen.</p> : <ol>{eintraege.map((eintrag, i) =>
        <li key={`${eintrag.zeit}-${i}`}><time dateTime={eintrag.zeit}>{new Date(eintrag.zeit).toLocaleString("de-CH")}</time> · {eintrag.text}</li>)}</ol>}
    </div>
  </RedDisclosure>;
}
