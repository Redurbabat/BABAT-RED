import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { PERSONAS } from "./data/personas";
import { lesePersona, setzePersona, wendePersonaLook } from "./services/PersonaService";

/* ============================================================
 * 🎭 RED Persona — Arbeitsmodi. Eine Rolle gestaltet das OS um: Design-Preset
 * (Look) + Start-Bereich. Aus RED Max übernommen, in unseren Look gebracht.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedPersona({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const aktiv = lesePersona(db);

  const waehle = (id: string, startTab: TabId, name: string) => {
    const persona = PERSONAS.find((p) => p.id === id);
    if (!persona) return;
    wendePersonaLook(persona);          // Look-Preset anwenden (Reuse setLook)
    update(setzePersona(id));           // aktive Rolle merken
    showToast(`Modus „${name}" aktiv`);
    onNavigate(startTab);               // in den Start-Bereich springen
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎭 RED Persona</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Arbeitsmodi — eine Rolle wählen, und das OS passt Look und Start-Bereich an. Jederzeit umschaltbar.
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12 }}>
          {PERSONAS.map((p) => {
            const istAktiv = aktiv === p.id;
            return (
              <button key={p.id} onClick={() => waehle(p.id, p.startTab, p.name)}
                className="wow-card" aria-pressed={istAktiv}
                style={{ padding: 16, textAlign: "left", cursor: "pointer", borderColor: istAktiv ? AKZENT : undefined }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 26 }}>{p.icon}</span>
                  <span style={{ fontWeight: 700, fontSize: 16 }}>{p.name}</span>
                  {istAktiv && <span className="wow-chip" style={{ fontSize: 10, marginLeft: "auto", color: AKZENT }}>aktiv</span>}
                </div>
                <div style={{ fontSize: 13, opacity: 0.7, marginTop: 8 }}>{p.pitch}</div>
                <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>Start: {p.startTab} · Look: {p.presetId}</div>
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 16 }}>
          Persona ändert nur Look und Start-Bereich — deine Daten bleiben unberührt. Feineinstellungen in den Einstellungen.
        </div>
      </div>
    </div>
  );
}
