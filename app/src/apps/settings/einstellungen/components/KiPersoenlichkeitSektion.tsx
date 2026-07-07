import { useState } from "react";
import type { KiPersoenlichkeit } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { WowSection, WowRow, Toggle } from "../../../../components/wow/WowBits";
import { lesePersoenlichkeit, speicherePersoenlichkeit } from "../../../ai/agenten/services/PersoenlichkeitService";

/* 🔮 KI-Persönlichkeit — Sektion in den Einstellungen. Wirkt auf ALLE
 * Agenten (fliesst in baueSystemPrompt). Baut auf Charta + Doktrin auf. */
export function KiPersoenlichkeitSektion({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [p, setP] = useState<KiPersoenlichkeit>(() => lesePersoenlichkeit(db));

  const set = <K extends keyof KiPersoenlichkeit>(k: K, v: KiPersoenlichkeit[K]) => {
    const next = { ...p, [k]: v };
    setP(next);
    update(speicherePersoenlichkeit(next));
  };

  const TÖNE: { id: KiPersoenlichkeit["ton"]; label: string }[] = [
    { id: "sachlich", label: "🧊 Sachlich" },
    { id: "freundlich", label: "🙂 Freundlich" },
    { id: "motivierend", label: "🔥 Motivierend" },
    { id: "locker", label: "😎 Locker" },
  ];
  const LÄNGEN: { id: KiPersoenlichkeit["laenge"]; label: string }[] = [
    { id: "knapp", label: "Knapp" },
    { id: "ausgewogen", label: "Ausgewogen" },
    { id: "ausfuehrlich", label: "Ausführlich" },
  ];

  return (
    <WowSection title="KI-Persönlichkeit" icon="🔮">
      <WowRow
        icon="✨" title="Eigene Persönlichkeit aktiv"
        sub="Wirkt auf alle RED-Agenten (die Charta bleibt vorrangig)"
        right={<Toggle on={p.aktiv} label="Persönlichkeit aktiv" onChange={(v) => set("aktiv", v)} />}
      />
      {p.aktiv && (
        <div style={{ padding: 18, display: "grid", gap: 14 }}>
          <label className="wow-field"><span>Wie soll RED dich ansprechen?</span>
            <input value={p.anrede} onChange={(e) => set("anrede", e.target.value)} placeholder="z. B. Redur, Chef, du" />
          </label>
          <label className="wow-field"><span>Begrüssung / Grundhaltung</span>
            <input value={p.begruessung} onChange={(e) => set("begruessung", e.target.value)} placeholder="z. B. Direkt zur Sache, aber warm" />
          </label>
          <label className="wow-field"><span>Denkweise</span>
            <input value={p.denkweise} onChange={(e) => set("denkweise", e.target.value)} placeholder="z. B. pragmatisch, zahlenbasiert, langfristig" />
          </label>
          <label className="wow-field"><span>Werte, die RED hochhalten soll</span>
            <input value={p.werte} onChange={(e) => set("werte", e.target.value)} placeholder="z. B. Ehrlichkeit, Fokus, Eigenverantwortung" />
          </label>

          <div className="wow-field">
            <span>Humor: {p.humor}%</span>
            <input type="range" min={0} max={100} step={5} value={p.humor}
              onChange={(e) => set("humor", parseInt(e.target.value))} aria-label="Humor-Grad" />
            <small style={{ color: "var(--wow-muted)", fontSize: 11 }}>0 = ganz sachlich · 100 = viel Witz</small>
          </div>

          <div className="wow-field">
            <span>Ton</span>
            <div className="atlas-layerbar">
              {TÖNE.map((t) => (
                <button key={t.id} className={`wow-chip${p.ton === t.id ? " active" : ""}`} onClick={() => set("ton", t.id)}>{t.label}</button>
              ))}
            </div>
          </div>

          <div className="wow-field">
            <span>Antwortlänge</span>
            <div className="atlas-layerbar">
              {LÄNGEN.map((l) => (
                <button key={l.id} className={`wow-chip${p.laenge === l.id ? " active" : ""}`} onClick={() => set("laenge", l.id)}>{l.label}</button>
              ))}
            </div>
          </div>

          <button className="wow-btn primary" style={{ justifySelf: "start" }}
            onClick={() => showToast("🔮 Persönlichkeit gespeichert — wirkt ab dem nächsten Agenten-Chat.")}>
            ✓ Gespeichert
          </button>
          <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: 0 }}>
            Alles bleibt lokal. Die Persönlichkeit prägt Ton und Anrede — Sicherheit, Wahrheit
            und deine Regeln (Charta) haben immer Vorrang.
          </p>
        </div>
      )}
    </WowSection>
  );
}
