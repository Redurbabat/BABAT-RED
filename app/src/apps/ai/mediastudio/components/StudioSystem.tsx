import { useEffect, useState } from "react";
import { dbStore } from "../../../../database/store";
import { aktiveEngine, type EngineModelle, type EngineSystem } from "../services/MediaEngine";

/* 🖥 Modelle & GPU — Model-Manager (liest die Engine-Bestände über die
 * offizielle API) + System-/GPU-Monitor (/system_stats). Downloads laufen
 * bewusst NICHT über den Browser — Modelle legt der Nutzer in den
 * ComfyUI-models-Ordner (Anleitung in docs/RED_STUDIO_COMFYUI.md). */

function GB(bytes?: number): string {
  return bytes === undefined ? "?" : `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

function Balken({ frei, total }: { frei?: number; total?: number }) {
  if (!total) return null;
  const belegt = Math.max(0, Math.min(1, 1 - (frei ?? 0) / total));
  return (
    <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,.08)", marginTop: 4 }}>
      <div style={{ height: 6, borderRadius: 3, width: `${Math.round(belegt * 100)}%`, background: belegt > 0.9 ? "#f87171" : "#e879f9" }} />
    </div>
  );
}

function ModellListe({ titel, eintraege }: { titel: string; eintraege: string[] }) {
  const [offen, setOffen] = useState(false);
  return (
    <div className="wow-card" style={{ padding: 12 }}>
      <button className="wow-chip" onClick={() => setOffen(!offen)} style={{ width: "100%", textAlign: "left" }}>
        {offen ? "▾" : "▸"} <b>{titel}</b> · {eintraege.length}
      </button>
      {offen && (
        <div style={{ marginTop: 8, fontSize: 12, opacity: 0.85, maxHeight: 220, overflow: "auto" }}>
          {eintraege.length ? eintraege.map((e) => <div key={e} style={{ padding: "2px 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e}</div>) : <i>keine gefunden</i>}
        </div>
      )}
    </div>
  );
}

export function StudioSystem() {
  const [sys, setSys] = useState<EngineSystem | null>(null);
  const [modelle, setModelle] = useState<EngineModelle | null>(null);
  const [fehler, setFehler] = useState("");

  const laden = () => {
    const db = dbStore.getSnapshot();
    const engine = aktiveEngine();
    setFehler("");
    engine.system(db).then(setSys).catch((e) => setFehler(e instanceof Error ? e.message : "Fehler"));
    engine.modelle(db).then(setModelle).catch(() => undefined);
  };
  useEffect(laden, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div className="wow-card" style={{ padding: 14 }} data-system="1">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <b>🖥 Engine-Status</b>
          <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={laden}>🔄 Aktualisieren</button>
          <button className="wow-chip" data-free="1" onClick={() => {
            const e = aktiveEngine();
            if (!e.gibSpeicherFrei) return;
            e.gibSpeicherFrei(dbStore.getSnapshot()).then(() => { setFehler(""); setTimeout(laden, 400); }).catch((err) => setFehler(err instanceof Error ? err.message : "Fehler"));
          }}>🧹 VRAM freigeben</button>
        </div>
        {fehler && <div style={{ fontSize: 12.5, color: "#f7a8cf", marginTop: 8 }}>⚠️ {fehler}</div>}
        {sys && (
          <div style={{ marginTop: 10, fontSize: 12.5, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", opacity: 0.8 }}>
              <span>ComfyUI {sys.version ?? "?"}</span>
              <span>{sys.os ?? ""}</span>
              <span>Python {sys.python ?? "?"}</span>
              <span>Queue: {sys.queueLaeuft} läuft · {sys.queueWartet} wartet</span>
            </div>
            <div>
              RAM: {GB(sys.ramFrei)} frei von {GB(sys.ramTotal)}
              <Balken frei={sys.ramFrei} total={sys.ramTotal} />
            </div>
            {sys.geraete.map((g, i) => (
              <div key={i}>
                {g.typ === "cuda" || g.typ === "rocm" ? "🎮" : "🧮"} {g.name} ({g.typ})
                {g.vramTotal !== undefined && <> — VRAM: {GB(g.vramFrei)} frei von {GB(g.vramTotal)}</>}
                <Balken frei={g.vramFrei} total={g.vramTotal} />
              </div>
            ))}
          </div>
        )}
      </div>

      {modelle && (
        <>
          <ModellListe titel="🧠 Checkpoints" eintraege={modelle.checkpoints} />
          <ModellListe titel="🎛 LoRAs" eintraege={modelle.loras} />
          <ModellListe titel="🔍 Upscaler" eintraege={modelle.upscaler} />
          <ModellListe titel="🗜 VAEs" eintraege={modelle.vaes} />
          <ModellListe titel="🕹 ControlNets" eintraege={modelle.controlnets} />
          <ModellListe titel="📝 Embeddings" eintraege={modelle.embeddings} />
        </>
      )}
      <div style={{ fontSize: 11.5, opacity: 0.55 }}>
        Neue Modelle: Datei in den <code>models/</code>-Ordner deiner ComfyUI-Installation legen (checkpoints/loras/upscale_models …) und hier aktualisieren.
        Quellen & Ordner-Zuordnung: <code>docs/RED_STUDIO_COMFYUI.md</code>.
      </div>
    </div>
  );
}
