import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { Button, SearchBar } from "../../../../touch";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { benenneThemaUm, emojiVorschlag, istGueltigerThemenname, setzeThemaEmoji, sprachFortschritt, themaEmoji } from "../services/LexisThemenService";

export function LexisThemenWerkzeuge({ thema, sprache, onThema, showToast }: {
  thema: string; sprache: string; onThema: (name: string) => void; showToast: (message: string) => void;
}) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  return <RedDisclosure title="Themen & Sprachfortschritt" hint="Thema umbenennen, Merkzeichen und deine echten Lernstände">
    <div className="red-touch-scope ui-touch-root" data-e2e="lexis-themen-tools">
      {thema !== "alle" ? <>
        <p>Gewähltes Thema: <strong>{themaEmoji(db, thema)} {thema}</strong>. Wörter und Lernstände bleiben erhalten.</p>
        <SearchBar label="Neuer Themenname" value={name} onChange={setName} placeholder="Neuer Themenname" />
        <Button disabled={!istGueltigerThemenname(name) || name.trim() === thema} onClick={() => {
          update(benenneThemaUm(thema, name, sprache)); onThema(name.trim()); setName(""); showToast("Thema umbenannt");
        }}>Thema umbenennen</Button>
        <SearchBar label="Merkzeichen des Themas" value={emoji} onChange={setEmoji} placeholder="Bis zu zwei Zeichen" />
        <Button variant="tinted" onClick={() => setEmoji(emojiVorschlag(thema))}>Merkzeichen vorschlagen</Button>
        <Button variant="tinted" onClick={() => { update(setzeThemaEmoji(thema, emoji)); showToast(emoji.trim() ? "Merkzeichen gespeichert" : "Merkzeichen entfernt"); }}>Merkzeichen übernehmen</Button>
      </> : <p>Wähle zuerst oben ein Thema, um es umzubenennen oder ein Merkzeichen zu setzen.</p>}
      <ul>{Object.entries(sprachFortschritt(db)).map(([code, stand]) => <li key={code}>
        <strong>{code}</strong>: {stand.woerter} Wörter · {stand.gefestigt} gefestigt (mindestens zweimal wiederholt)
      </li>)}</ul>
    </div>
  </RedDisclosure>;
}
