import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseStudio, addStudioPrompt, updateStudioPrompt, loescheStudioPrompt, addEigenerWorkflow, loescheEigenenWorkflow, istApiWorkflow, starteGenerierung, zufallsSeed, baueConfigExport, importiereConfig } from "../services/StudioService";
import { dbStore } from "../../../../database/store";
import { ladeJsonHerunter, liesDateiAlsText, liesDateiAlsArrayBuffer } from "../../../../utils/portabel";
import { liesPngWorkflow } from "../services/pngMeta";

/* 📚 Prompt-Bibliothek + eigene Workflows. Prompts: speichern/favorisieren/
 * suchen. Eigene ComfyUI-Workflows (API-Format-JSON, in ComfyUI via
 * „Export (API)") können importiert und direkt gestartet werden — damit ist
 * JEDE ComfyUI-Fähigkeit (Video, ControlNet, IP-Adapter …) sofort nutzbar,
 * ohne dass RED die Nodes einzeln kennen muss. */

export function StudioPrompts({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const s = leseStudio(db);
  const [suche, setSuche] = useState("");
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [negativ, setNegativ] = useState("");
  const [wfName, setWfName] = useState("");
  const [wfJson, setWfJson] = useState("");
  const [hinweis, setHinweis] = useState("");

  const q = suche.trim().toLowerCase();
  const prompts = s.prompts
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.prompt.toLowerCase().includes(q) || (p.tags ?? []).some((t) => t.toLowerCase().includes(q)))
    .sort((a, b) => Number(b.favorit ?? false) - Number(a.favorit ?? false));

  const speichern = () => {
    if (!prompt.trim()) return;
    update(addStudioPrompt({ name: name.trim() || prompt.slice(0, 40), prompt: prompt.trim(), negativ: negativ.trim() || undefined }));
    setName(""); setPrompt(""); setNegativ("");
    showToast("📚 Prompt gespeichert");
  };

  const wfImport = () => {
    if (!istApiWorkflow(wfJson)) { setHinweis("⚠️ Kein gültiges ComfyUI-API-Format (in ComfyUI: Einstellungen → Dev-Mode → „Save (API Format)“)."); return; }
    if (wfJson.length > 60_000) { setHinweis("⚠️ Workflow zu groß für die lokale DB (60 KB-Grenze)."); return; }
    update(addEigenerWorkflow(wfName.trim() || `Workflow ${new Date().toLocaleDateString("de-CH")}`, wfJson));
    setWfName(""); setWfJson(""); setHinweis("");
    showToast("🧩 Workflow importiert");
  };

  const wfStarten = async (id: string) => {
    const wf = (s.eigeneWorkflows ?? []).find((w) => w.id === id);
    if (!wf) return;
    try {
      await starteGenerierung({
        workflow: "txt2img", eigenesJson: wf.json, prompt: `(eigener Workflow: ${wf.name})`,
        seed: zufallsSeed(), steps: 0, cfg: 0, breite: 0, hoehe: 0,
      }, { eigeneId: wf.id });
      showToast("🎬 Eigener Workflow eingereiht");
    } catch (e) {
      setHinweis(`⚠️ ${e instanceof Error ? e.message : "Start fehlgeschlagen"}`);
    }
  };

  const ausBildLesen = async (datei: File | undefined) => {
    if (!datei) return;
    try {
      const buf = await liesDateiAlsArrayBuffer(datei);
      const { promptJson } = liesPngWorkflow(new Uint8Array(buf));
      if (!promptJson || !istApiWorkflow(promptJson)) {
        setHinweis("⚠️ In diesem Bild ist kein ComfyUI-Workflow (API-Format) gespeichert.");
        return;
      }
      update(addEigenerWorkflow(`Aus Bild: ${datei.name.replace(/\.[^.]+$/, "")}`, promptJson));
      setHinweis("");
      showToast("🏷 Workflow aus Bild übernommen");
    } catch {
      setHinweis("⚠️ Bild konnte nicht gelesen werden.");
    }
  };

  const konfigImport = async (datei: File | undefined) => {
    if (!datei) return;
    try {
      const text = await liesDateiAlsText(datei);
      const { mutator, neuPrompts, neuWorkflows } = importiereConfig(dbStore.getSnapshot(), text);
      update(mutator);
      showToast(`📥 ${neuPrompts} Prompts + ${neuWorkflows} Workflows übernommen`);
    } catch (e) {
      setHinweis(`⚠️ ${e instanceof Error ? e.message : "Import fehlgeschlagen"}`);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <b style={{ fontSize: 13 }}>📚 Prompt-Bibliothek ({s.prompts.length})</b>
          <button className="wow-chip" style={{ fontSize: 11, marginLeft: "auto" }} data-cfgexport="1" onClick={() => ladeJsonHerunter("red-media-studio-config.json", baueConfigExport(dbStore.getSnapshot()))}>⬇ Export</button>
          <label className="wow-chip" style={{ fontSize: 11, cursor: "pointer" }}>⬆ Import
            <input type="file" accept="application/json,.json" style={{ display: "none" }} data-cfgimport="1" onChange={(e) => { void konfigImport(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
        <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="🔍 Suchen (Name, Prompt, Tag)…" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 6 }}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
          <input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Prompt" />
          <input value={negativ} onChange={(e) => setNegativ(e.target.value)} placeholder="Negativ (optional)" />
        </div>
        <button className="wow-btn" onClick={speichern} disabled={!prompt.trim()} style={{ alignSelf: "flex-start" }}>＋ Speichern</button>
        {prompts.map((p) => (
          <div key={p.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, borderTop: "1px solid rgba(255,255,255,.06)", paddingTop: 6 }}>
            <button className="wow-chip" title="Favorit" onClick={() => update(updateStudioPrompt(p.id, { favorit: !p.favorit }))}>{p.favorit ? "⭐" : "☆"}</button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>{p.name}</b>
              <div style={{ opacity: 0.7, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={p.prompt}>{p.prompt}</div>
            </div>
            <button className="wow-chip" onClick={() => { void navigator.clipboard?.writeText(p.prompt); showToast("📋 kopiert"); }}>📋</button>
            <button className="wow-chip" onClick={() => update(loescheStudioPrompt(p.id))}>🗑</button>
          </div>
        ))}
        {!prompts.length && <div style={{ fontSize: 12, opacity: 0.6 }}>Noch keine gespeicherten Prompts.</div>}
      </div>

      <div className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        <b style={{ fontSize: 13 }}>🧩 Eigene ComfyUI-Workflows ({(s.eigeneWorkflows ?? []).length}/20)</b>
        <div style={{ fontSize: 12, opacity: 0.7 }}>
          Beliebige Workflows (auch Video/ControlNet/IP-Adapter) aus ComfyUI als „API Format" exportieren und hier einfügen — RED reiht sie 1:1 ein und würfelt nur den Seed neu.
        </div>
        <input value={wfName} onChange={(e) => setWfName(e.target.value)} placeholder="Name" />
        <textarea value={wfJson} onChange={(e) => setWfJson(e.target.value)} rows={4} placeholder='{"3":{"class_type":"KSampler","inputs":{…}}, …}' data-wfjson="1" />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="wow-btn" onClick={wfImport} disabled={!wfJson.trim()} data-wfimport="1">📥 Importieren</button>
          <label className="wow-chip" style={{ cursor: "pointer" }} title="Aus einem von ComfyUI erzeugten PNG den eingebetteten Workflow lesen">🏷 Aus ComfyUI-Bild
            <input type="file" accept="image/png,.png" style={{ display: "none" }} data-pngimport="1" onChange={(e) => { void ausBildLesen(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
        {hinweis && <div style={{ fontSize: 12.5 }}>{hinweis}</div>}
        {(s.eigeneWorkflows ?? []).map((w) => (
          <div key={w.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, borderTop: "1px solid rgba(255,255,255,.06)", paddingTop: 6 }}>
            <b style={{ flex: 1 }}>{w.name}</b>
            <button className="wow-chip" onClick={() => void wfStarten(w.id)}>▶ Starten</button>
            <button className="wow-chip" onClick={() => update(loescheEigenenWorkflow(w.id))}>🗑</button>
          </div>
        ))}
      </div>
    </div>
  );
}
