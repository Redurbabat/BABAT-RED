import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { aktiveEngine, type EngineSystem } from "../services/MediaEngine";
import { leseStudio, starteGenerierung, zufallsSeed } from "../services/StudioService";
import { studioBildUrl } from "../services/studioMedia";

/* 📊 Übersicht — die Landing-Seite des Media Studios (Master-Prompt UI-Punkt
 * „Dashboard"): Engine-Kurzstatus, Kennzahlen, letzte Bilder, Schnell-Start.
 * Reine Komposition vorhandener Daten — kein neuer Speicher. */

function MiniBild({ bildKey }: { bildKey: string }) {
  const [url, setUrl] = useState<string | undefined>();
  useEffect(() => {
    let weg = false;
    void studioBildUrl(bildKey).then((u) => { if (!weg) setUrl(u); });
    return () => { weg = true; };
  }, [bildKey]);
  return url
    ? <img src={url} alt="" style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 8 }} />
    : <div style={{ width: 72, height: 72, borderRadius: 8, background: "rgba(255,255,255,.06)" }} />;
}

function Kachel({ zahl, label }: { zahl: number | string; label: string }) {
  return (
    <div className="wow-card" style={{ padding: "10px 14px", flex: "1 1 120px", minWidth: 100 }}>
      <div style={{ fontSize: 22, fontWeight: 700 }}>{zahl}</div>
      <div style={{ fontSize: 11.5, opacity: 0.7 }}>{label}</div>
    </div>
  );
}

export function StudioUebersicht({ showToast, aufGenerator }: { showToast: (m: string) => void; aufGenerator: () => void }) {
  const [db] = useDB();
  const s = leseStudio(db);
  const [sys, setSys] = useState<EngineSystem | null>(null);
  const [schnell, setSchnell] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let weg = false;
    aktiveEngine().system(dbStore.getSnapshot()).then((x) => { if (!weg) setSys(x); }).catch(() => undefined);
    return () => { weg = true; };
  }, []);

  const fertige = s.jobs.filter((j) => j.status === "fertig");
  const offen = s.jobs.filter((j) => j.status === "wartet" || j.status === "laeuft").length;
  const bilderGesamt = fertige.reduce((n, j) => n + (j.bilder?.length ?? 0), 0);
  const letzte = fertige.flatMap((j) => j.bilder ?? []).slice(0, 8);

  const schnellStart = async () => {
    if (!schnell.trim()) return;
    setBusy(true);
    try {
      const d = s.defaults ?? {};
      await starteGenerierung({
        workflow: "txt2img", prompt: schnell.trim(), negativ: d.negativ,
        seed: zufallsSeed(), steps: d.steps ?? 28, cfg: d.cfg ?? 6,
        breite: d.breite ?? 1024, hoehe: d.hoehe ?? 1024, modell: d.modell, sampler: d.sampler ?? "euler",
      });
      setSchnell("");
      showToast("🎬 Schnell-Job eingereiht");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Start fehlgeschlagen");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-uebersicht="1">
      <div className="wow-card" style={{ padding: 14, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <b style={{ fontSize: 14 }}>{sys ? "🟢 Engine bereit" : "⏳ Engine wird geprüft…"}</b>
        {sys && <span style={{ fontSize: 12, opacity: 0.75 }}>ComfyUI {sys.version ?? "?"} · {sys.geraete[0]?.name ?? "Gerät ?"}</span>}
        {sys && sys.geraete[0]?.vramTotal ? <span style={{ fontSize: 12, opacity: 0.6 }}>VRAM {(sys.geraete[0].vramFrei! / 1024 ** 3).toFixed(1)}/{(sys.geraete[0].vramTotal! / 1024 ** 3).toFixed(1)} GB frei</span> : null}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Kachel zahl={bilderGesamt} label="Bilder erzeugt" />
        <Kachel zahl={s.jobs.length} label="Jobs im Verlauf" />
        <Kachel zahl={offen} label="in Arbeit" />
        <Kachel zahl={(s.favoriten ?? []).length} label="⭐ Favoriten" />
        <Kachel zahl={s.prompts.length} label="Prompts" />
      </div>

      <div className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        <b style={{ fontSize: 13 }}>⚡ Schnell-Start</b>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input value={schnell} onChange={(e) => setSchnell(e.target.value)} placeholder="Prompt eingeben → sofort mit deinen Standard-Einstellungen generieren" style={{ flex: "1 1 260px" }} onKeyDown={(e) => e.key === "Enter" && schnellStart()} data-schnell="1" />
          <button className="wow-btn" onClick={schnellStart} disabled={busy || !schnell.trim()}>▶ Los</button>
          <button className="wow-chip" onClick={aufGenerator}>🎨 Voller Generator</button>
        </div>
      </div>

      {letzte.length > 0 && (
        <div className="wow-card" style={{ padding: 14 }}>
          <b style={{ fontSize: 13 }}>🖼 Zuletzt erzeugt</b>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            {letzte.map((k) => <MiniBild key={k} bildKey={k} />)}
          </div>
        </div>
      )}
    </div>
  );
}
