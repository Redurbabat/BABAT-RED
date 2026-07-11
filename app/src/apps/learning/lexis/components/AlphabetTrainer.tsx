import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { ALPHABET_KURMANCI } from "../data/alphabetKurmanci";
import { buchstabeGelernt, leseLexis } from "../services/LexisService";

/* 🔤 Alphabet-Trainer (Hawar, 31 Buchstaben): Buchstabe antippen →
 * Aussprache + Beispielwort; „Kann ich" markiert den Fortschritt. */

export function AlphabetTrainer() {
  const [db, update] = useDB();
  const [gewaehlt, setGewaehlt] = useState(ALPHABET_KURMANCI[0]);
  const sprache = leseLexis(db).sprachen["kurmanci"];
  const gelernt = new Set(sprache?.alphabetGelernt ?? []);

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <p style={{ margin: 0, fontSize: 13, opacity: 0.75 }}>
        Das Hawar-Alphabet hat {ALPHABET_KURMANCI.length} Buchstaben. Tippe einen an, lies die Aussprache
        und markiere ihn mit „✓ Kann ich", wenn er sitzt — {gelernt.size}/{ALPHABET_KURMANCI.length} gelernt.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(52px, 1fr))", gap: 6 }}>
        {ALPHABET_KURMANCI.map((b) => (
          <button key={b.zeichen}
            onClick={() => setGewaehlt(b)}
            aria-pressed={gewaehlt.zeichen === b.zeichen}
            style={{
              padding: "10px 0", fontSize: 18, fontWeight: 700, borderRadius: 10,
              outline: gewaehlt.zeichen === b.zeichen ? "2px solid var(--wow-accent, #f59e0b)" : "none",
              background: gelernt.has(b.zeichen) ? "rgba(52,211,153,0.16)" : "var(--panel-2)",
              border: "1px solid var(--wow-stroke, #e5e4e7)", cursor: "pointer", color: "inherit",
            }}>
            {b.gross}{gelernt.has(b.zeichen) ? " ✓" : ""}
          </button>
        ))}
      </div>
      <div className="wow-card" style={{ padding: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <span lang="ku" style={{ fontSize: 44, fontWeight: 800 }}>{gewaehlt.gross} {gewaehlt.zeichen}</span>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div>🗣 {gewaehlt.laut}</div>
            <div style={{ fontSize: 13, opacity: 0.75, marginTop: 4 }}>
              Beispiel: <strong lang="ku">{gewaehlt.beispiel}</strong> = {gewaehlt.beispielUebers}
            </div>
          </div>
          <button onClick={() => update(buchstabeGelernt(gewaehlt.zeichen))}
            style={{ fontWeight: 600 }}>
            {gelernt.has(gewaehlt.zeichen) ? "↩︎ Doch nochmal üben" : "✓ Kann ich"}
          </button>
        </div>
      </div>
    </div>
  );
}
