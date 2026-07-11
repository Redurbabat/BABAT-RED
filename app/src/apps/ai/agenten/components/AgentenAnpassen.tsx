import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { AGENTS } from "../data/agents";
import {
  agentZuruecksetzen, istAngepasst, mitAnpassung, setzeAgentAnpassung,
} from "../services/AgentConfigService";

/* 🎨 Agenten anpassen (RED OS S9) — pro Agent Name, Farbe, Rolle und
 * Persönlichkeit (Stil). Wirkt sofort in Council, Chat und System-
 * Prompts. Leeres Feld = Registry-Standard. */
export function AgentenAnpassen({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [offenId, setOffenId] = useState<string | null>(null);

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <p style={{ margin: 0, fontSize: 13, opacity: 0.7 }}>
        Mach das Team zu deinem: Name, Farbe, Rolle und Persönlichkeit pro Agent —
        wirkt sofort überall (auch im Chat-Verhalten). Leeres Feld = Standard,
        Chat-Verläufe bleiben erhalten.
      </p>
      {AGENTS.map((roh) => {
        const a = mitAnpassung(db, roh);
        const offen = offenId === roh.id;
        const geaendert = istAngepasst(db, roh.id);
        return (
          <div key={roh.id} className="wow-card" style={{ padding: "10px 14px" }}>
            <button
              onClick={() => setOffenId(offen ? null : roh.id)}
              style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, textAlign: "left" }}
            >
              <span style={{ fontSize: 20 }}>{a.emoji}</span>
              <span style={{ flex: 1 }}>
                <strong style={{ color: a.farbe }}>{a.name}</strong>
                {geaendert && <span style={{ fontSize: 11, marginLeft: 8, opacity: 0.6 }}>· angepasst</span>}
                <small style={{ display: "block", opacity: 0.65 }}>{a.rolle.split(".")[0]}.</small>
              </span>
              <span>{offen ? "▲" : "✏️"}</span>
            </button>
            {offen && (
              <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
                {/* 🙂 500er #399: Emoji-Wahl — konsistent in Council, Chat & Karten */}
                <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                  <span style={{ width: 110 }}>Emoji</span>
                  <input defaultValue={a.emoji} placeholder={roh.emoji} maxLength={4}
                    aria-label={`Emoji für ${roh.name}`}
                    onBlur={(e) => update(setzeAgentAnpassung(roh.id, { emoji: e.target.value === roh.emoji ? "" : e.target.value }))}
                    style={{ width: 70, textAlign: "center", fontSize: 17 }} />
                  <small style={{ opacity: 0.55 }}>leer = Standard ({roh.emoji})</small>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                  <span style={{ width: 110 }}>Name</span>
                  <input defaultValue={a.name} placeholder={roh.name}
                    onBlur={(e) => update(setzeAgentAnpassung(roh.id, { name: e.target.value === roh.name ? "" : e.target.value }))}
                    style={{ flex: 1 }} />
                </label>
                {/* 500er #399: eigenes Avatar-Emoji — im Chat und den Agent-Karten konsistent */}
                <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                  <span style={{ width: 110 }}>Avatar-Emoji</span>
                  <input defaultValue={a.emoji} placeholder={roh.emoji} maxLength={4} data-e2e="agent-emoji"
                    onBlur={(e) => update(setzeAgentAnpassung(roh.id, { emoji: e.target.value === roh.emoji ? "" : e.target.value }))}
                    style={{ width: 70 }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                  <span style={{ width: 110 }}>Farbe</span>
                  <input type="color" defaultValue={a.farbe}
                    onChange={(e) => update(setzeAgentAnpassung(roh.id, { farbe: e.target.value === roh.farbe ? "" : e.target.value }))} />
                  <code style={{ opacity: 0.6, fontSize: 12 }}>{a.farbe}</code>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                  <span style={{ width: 110 }}>Rolle</span>
                  <input defaultValue={a.rolle} placeholder={roh.rolle}
                    onBlur={(e) => update(setzeAgentAnpassung(roh.id, { rolle: e.target.value === roh.rolle ? "" : e.target.value }))}
                    style={{ flex: 1 }} />
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                  <span style={{ width: 110 }}>Persönlichkeit</span>
                  <input defaultValue={a.stil} placeholder={roh.stil}
                    onBlur={(e) => update(setzeAgentAnpassung(roh.id, { stil: e.target.value === roh.stil ? "" : e.target.value }))}
                    style={{ flex: 1 }} />
                </label>
                {geaendert && (
                  <button className="wow-chip" style={{ justifySelf: "start" }}
                    onClick={() => { update(agentZuruecksetzen(roh.id)); showToast(`↺ ${roh.name} auf Standard zurückgesetzt`); }}>
                    ↺ Auf Standard zurücksetzen
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
