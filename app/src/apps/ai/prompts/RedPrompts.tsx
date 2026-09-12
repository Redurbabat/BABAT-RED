import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { PortabelLeiste } from "../../../components/standard/ModulStandard";
import { ladeJsonHerunter } from "../../../utils/portabel";
import { EmptyState } from "../../../shared/ui";
import {
  lesePrompts, suchePrompts, fuegePromptHinzu, importiereStarter,
  aktualisierePrompt, loeschePrompt, zaehlePromptNutzung,
  importierePromptsJson,
} from "./services/PromptService";

const AKZENT = "#e0404d";
const LEER = { titel: "", text: "", tagsRoh: "" };

export function RedPrompts({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<typeof LEER | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const alle = lesePrompts(db);
  const liste = useMemo(() => suchePrompts(db, query), [db, query]);

  const kopieren = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("In die Zwischenablage kopiert 📋");
    } catch { showToast("Kopieren nicht möglich"); }
  };
  const speichern = () => {
    if (!form || !form.titel.trim() || !form.text.trim()) { showToast("Titel und Text nötig"); return; }
    const tags = form.tagsRoh.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
    if (editId) update(aktualisierePrompt(editId, { titel: form.titel, text: form.text, tags }));
    else update(fuegePromptHinzu({ titel: form.titel, text: form.text, tags, favorit: false }));
    showToast("Gespeichert ✓"); setForm(null); setEditId(null);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>📚 RED Prompts</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>Deine Prompt-Bibliothek — {alle.length} Vorlage(n), 1 Klick = kopiert.</div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {alle.length === 0 && <button className="wow-btn" onClick={() => { update(importiereStarter()); showToast("Starter-Prompts importiert"); }}>✨ Starter laden</button>}
            <PortabelLeiste showToast={showToast}
              onExport={() => { ladeJsonHerunter("red-prompts.json", alle); showToast(`${alle.length} Prompts exportiert`); }}
              onImport={(text) => { const { mutator, anzahl } = importierePromptsJson(text); update(mutator); return `${anzahl} Prompts importiert (Duplikate übersprungen)`; }} />
            <button className="wow-btn" onClick={() => { setForm({ ...LEER }); setEditId(null); }}>＋ Prompt</button>
          </div>
        </div>

        {form && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            <input placeholder="Titel *" aria-label="Titel" value={form.titel} onChange={(e) => setForm({ ...form, titel: e.target.value })} />
            <textarea placeholder="Prompt-Text *" aria-label="Prompt-Text" rows={5} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
            <input placeholder="Tags (Komma-getrennt)" aria-label="Tags" value={form.tagsRoh} onChange={(e) => setForm({ ...form, tagsRoh: e.target.value })} />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="wow-btn" onClick={speichern}>💾 Speichern</button>
              <button className="wow-btn" onClick={() => { setForm(null); setEditId(null); }}>Abbrechen</button>
            </div>
          </div>
        )}

        <input placeholder="🔎 Suchen …" aria-label="Prompts durchsuchen" value={query} onChange={(e) => setQuery(e.target.value)} style={{ width: "100%", marginBottom: 10 }} />

        {liste.length === 0 ? (
          alle.length === 0 ? (
            <EmptyState
              icon="💬"
              titel="Noch keine Prompts"
              text="Prompts sind wiederverwendbare Anweisungen für deine KI-Bereiche. Starte mit der mitgelieferten Sammlung oder lege eigene an."
              aktion={{ label: "✨ Starter-Prompts laden", onClick: () => { update(importiereStarter()); showToast("Starter-Prompts importiert"); } }}
            />
          ) : (
            <EmptyState icon="🔍" titel="Nichts gefunden" text="Für diese Suche gibt es keinen Prompt. Kürze den Suchbegriff oder leere das Suchfeld." />
          )
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {liste.map((p) => (
              <div key={p.id} className="wow-card" style={{ padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <b style={{ fontSize: 13.5 }}>
                    {p.favorit ? "⭐ " : ""}{p.titel}
                    {/* 500er #379: Nutzungszähler */}
                    {(p.nutzungen ?? 0) > 0 && <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.55, marginLeft: 6 }} data-e2e="prompt-nutzungen">{p.nutzungen}× genutzt</span>}
                  </b>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="wow-btn" data-e2e="prompt-kopieren"
                      onClick={() => { update(zaehlePromptNutzung(p.id)); void kopieren(p.text); }}>📋 Kopieren</button>
                    <button className="wow-btn" aria-label="Favorit" title="Favorit" onClick={() => update(aktualisierePrompt(p.id, { favorit: !p.favorit }))}>{p.favorit ? "☆" : "⭐"}</button>
                    <button className="wow-btn" aria-label="Bearbeiten" title="Bearbeiten" onClick={() => { setEditId(p.id); setForm({ titel: p.titel, text: p.text, tagsRoh: p.tags.join(", ") }); }}>✏️</button>
                    <button className="wow-btn" aria-label="Löschen" title="Löschen" onClick={() => { if (confirm(`„${p.titel}" löschen?`)) { update(loeschePrompt(p.id)); showToast("Gelöscht"); } }}>🗑</button>
                  </div>
                </div>
                <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6, whiteSpace: "pre-wrap", maxHeight: 72, overflow: "hidden" }}>{p.text}</div>
                {p.tags.length > 0 && <div style={{ marginTop: 6, display: "flex", gap: 4, flexWrap: "wrap" }}>{p.tags.map((t) => <span key={t} className="wow-chip" style={{ fontSize: 10.5 }}>#{t}</span>)}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
