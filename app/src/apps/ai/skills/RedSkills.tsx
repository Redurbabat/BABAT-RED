import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseSkills, neueSkill, loescheSkill, wendeNotizSkillAn } from "./services/SkillsService";
import { SKILL_KATEGORIEN } from "./data/skills";

/* ============================================================
 * 🧩 RED Skills — wiederverwendbare Vorlagen (Report „anthropics/skills").
 * Notiz-Skills legen aus einer Vorlage eine Notiz an; Prompt-Skills werden
 * kopiert (zum Einfügen in RED AI). Eigene Skills additiv unter redOs.skills.
 * ============================================================ */

const AKZENT = "#8fa5ae";

export function RedSkills({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const skills = useMemo(() => leseSkills(db), [db]);
  const [filter, setFilter] = useState<string>("Alle");
  const [neu, setNeu] = useState({ name: "", kategorie: SKILL_KATEGORIEN[0], typ: "notiz" as "notiz" | "prompt", vorlage: "" });

  const sichtbar = filter === "Alle" ? skills : skills.filter((s) => s.kategorie === filter);

  const anwenden = async (id: string) => {
    const s = skills.find((x) => x.id === id);
    if (!s) return;
    if (s.typ === "notiz") {
      update(wendeNotizSkillAn(s).mutator);
      showToast(`🧩 „${s.name}" als Notiz angelegt.`);
      onNavigate("wissen");
    } else {
      try { await navigator.clipboard.writeText(s.vorlage); showToast("📋 Prompt kopiert — in RED AI einfügen."); }
      catch { showToast("Kopieren nicht möglich — Prompt manuell markieren."); }
    }
  };

  const anlegen = () => {
    if (!neu.name.trim() || !neu.vorlage.trim()) { showToast("Name + Vorlage/Prompt eingeben."); return; }
    update(neueSkill({ name: neu.name.trim(), icon: "🧩", kategorie: neu.kategorie, beschreibung: "Eigener Skill", typ: neu.typ, vorlage: neu.vorlage }));
    setNeu({ name: "", kategorie: SKILL_KATEGORIEN[0], typ: "notiz", vorlage: "" });
    showToast("🧩 Eigener Skill gespeichert.");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧩 RED Skills</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Wiederverwendbare Vorlagen: Notiz-Skills legen sofort eine strukturierte Notiz an, Prompt-Skills kopierst du in RED AI.
          </div>
        </div>

        {/* Filter */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          {["Alle", ...SKILL_KATEGORIEN].map((k) => (
            <button key={k} className="wow-chip" style={{ fontSize: 12, fontWeight: filter === k ? 800 : 400, borderColor: filter === k ? AKZENT : undefined }} onClick={() => setFilter(k)}>{k}</button>
          ))}
        </div>

        {/* Skill-Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
          {sichtbar.map((s) => (
            <div key={s.id} className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontSize: 20 }}>{s.icon}</div>
                <span style={{ fontSize: 10.5, opacity: 0.55 }}>{s.typ === "notiz" ? "📝 Notiz" : "💬 Prompt"} · {s.kategorie}</span>
              </div>
              <div style={{ fontWeight: 700 }}>{s.name}</div>
              <div style={{ fontSize: 12.5, opacity: 0.75, flex: 1 }}>{s.beschreibung}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                <button className="wow-btn" style={{ fontSize: 12, fontWeight: 600 }} onClick={() => anwenden(s.id)}>
                  {s.typ === "notiz" ? "Als Notiz anlegen" : "Prompt kopieren"}
                </button>
                {s.eigen && <button className="wow-chip" style={{ fontSize: 12 }} aria-label="Löschen" title="Löschen" onClick={() => { update(loescheSkill(s.id)); showToast("Skill gelöscht."); }}>🗑</button>}
              </div>
            </div>
          ))}
        </div>

        {/* Eigener Skill */}
        <div className="wow-card" style={{ padding: 14, marginTop: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>+ Eigenen Skill anlegen</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <input value={neu.name} onChange={(e) => setNeu({ ...neu, name: e.target.value })} placeholder="Name" aria-label="Skill-Name" style={{ flex: "1 1 160px" }} />
            <select value={neu.kategorie} onChange={(e) => setNeu({ ...neu, kategorie: e.target.value })} aria-label="Kategorie">
              {SKILL_KATEGORIEN.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
            <select value={neu.typ} onChange={(e) => setNeu({ ...neu, typ: e.target.value as "notiz" | "prompt" })} aria-label="Typ">
              <option value="notiz">📝 Notiz-Vorlage</option>
              <option value="prompt">💬 KI-Prompt</option>
            </select>
          </div>
          <textarea value={neu.vorlage} onChange={(e) => setNeu({ ...neu, vorlage: e.target.value })} placeholder={neu.typ === "notiz" ? "Notiz-Vorlage (Markdown, gern mit ## Abschnitten)…" : "Prompt-Text…"} aria-label="Vorlage" rows={4} style={{ width: "100%", resize: "vertical" }} />
          <button className="wow-btn" style={{ fontWeight: 600, marginTop: 8 }} onClick={anlegen}>Skill speichern</button>
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Deterministisch & lokal — Notiz-Skills brauchen keine KI. Eigene Skills bleiben auf dem Gerät.
        </div>
      </div>
    </div>
  );
}
