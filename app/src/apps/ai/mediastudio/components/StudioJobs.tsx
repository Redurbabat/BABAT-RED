import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { StudioJob } from "../../../../database/schema";
import { leseStudio, brichJobAb, brichAlleAb, loescheJob, wiederholeJob, toggleFavorit, istFavorit } from "../services/StudioService";
import { dbStore } from "../../../../database/store";
import { studioBildUrl, studioBildBlob } from "../services/studioMedia";
import { workflowInfo } from "../data/comfyWorkflows";

/* 📋 Warteschlange & Verlauf — alle Jobs mit Status/Fortschritt, Abbrechen,
 * Erneut-Start (füllt den Generator), Bild-Download, Löschen. */

const STATUS_LABEL: Record<StudioJob["status"], string> = {
  wartet: "⏳ wartet", laeuft: "⚙️ läuft", fertig: "✅ fertig", fehler: "❌ Fehler", abgebrochen: "🛑 abgebrochen",
};

function JobBild({ bildKey, alt, favorit, onToggle }: { bildKey: string; alt: string; favorit: boolean; onToggle: () => void }) {
  const [url, setUrl] = useState<string | undefined>();
  useEffect(() => {
    let weg = false;
    void studioBildUrl(bildKey).then((u) => { if (!weg) setUrl(u); });
    return () => { weg = true; };
  }, [bildKey]);
  return (
    <div style={{ position: "relative", width: 96, height: 96 }}>
      {url
        ? <img src={url} alt={alt} style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 8, cursor: "pointer" }} onClick={() => window.open(url, "_blank", "noopener")} />
        : <div style={{ width: 96, height: 96, borderRadius: 8, background: "rgba(255,255,255,.06)" }} />}
      <button className="wow-chip" title={favorit ? "Favorit entfernen" : "Als Favorit merken"} onClick={onToggle}
        style={{ position: "absolute", top: 4, right: 4, padding: "1px 5px", fontSize: 12 }}>{favorit ? "⭐" : "☆"}</button>
    </div>
  );
}

async function ladeHerunter(bildKey: string, name: string) {
  const blob = await studioBildBlob(bildKey);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function StudioJobs({ showToast, onErneut }: { showToast: (m: string) => void; onErneut: (j: StudioJob) => void }) {
  const [db, update] = useDB();
  const jobs = leseStudio(db).jobs;
  const offen = jobs.filter((j) => j.status === "wartet" || j.status === "laeuft");

  if (!jobs.length) {
    return <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.7 }}>Noch keine Jobs — starte im Generator.</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }} data-jobs={jobs.length}>
      {offen.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, opacity: 0.85 }}>
          <span>{offen.length} Job(s) in Arbeit — Verlauf aktualisiert sich automatisch.</span>
          <button className="wow-chip" style={{ marginLeft: "auto" }} data-cancelall="1" onClick={() => { void brichAlleAb(dbStore.getSnapshot()).then((n) => showToast(`🛑 ${n} Job(s) abgebrochen`)); }}>🛑 Alle abbrechen</button>
        </div>
      )}
      {jobs.map((j) => (
        <div key={j.id} className="wow-card" style={{ padding: 12 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 12.5 }}>
            <b>{STATUS_LABEL[j.status]}</b>
            <span className="wow-chip" style={{ fontSize: 11 }}>{workflowInfo(j.workflow)?.emoji ?? "🧩"} {workflowInfo(j.workflow)?.name ?? j.workflow}</span>
            {j.preset && <span className="wow-chip" style={{ fontSize: 11 }}>🎨 {j.preset}</span>}
            <span style={{ opacity: 0.6 }}>{new Date(j.zeit).toLocaleString("de-CH")}</span>
            {typeof j.fortschritt === "number" && j.status === "laeuft" && <span>{j.fortschritt}%</span>}
            {j.dauerMs && <span style={{ opacity: 0.6 }}>{Math.round(j.dauerMs / 1000)}s</span>}
            <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
              {(j.status === "wartet" || j.status === "laeuft") && (
                <button className="wow-chip" onClick={() => { void brichJobAb(j.id); showToast("🛑 Abbruch angefordert"); }}>🛑 Abbrechen</button>
              )}
              {(j.status === "fehler" || j.status === "abgebrochen") && (
                <button className="wow-chip" data-retry="1" onClick={() => { void wiederholeJob(dbStore.getSnapshot(), j).then(() => showToast("🔁 Neu eingereiht")).catch((e) => showToast(e instanceof Error ? e.message : "Fehler")); }}>🔁 Wiederholen</button>
              )}
              <button className="wow-chip" onClick={() => onErneut(j)}>✏️ Bearbeiten</button>
              <button className="wow-chip" onClick={() => update(loescheJob(j.id))}>🗑</button>
            </span>
          </div>
          {j.status === "laeuft" && (
            <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,.08)", margin: "8px 0 2px" }}>
              <div style={{ height: 4, borderRadius: 2, width: `${j.fortschritt ?? 5}%`, background: "#e879f9", transition: "width .4s" }} />
            </div>
          )}
          <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={j.prompt}>
            {j.prompt || "(eigener Workflow)"}
          </div>
          <div style={{ fontSize: 11, opacity: 0.5 }}>
            Seed {j.seed} · {j.steps} Steps · CFG {j.cfg} · {j.breite}×{j.hoehe}{j.modell ? ` · ${j.modell}` : ""}{j.lora ? ` · LoRA ${j.lora}` : ""}
          </div>
          {j.fehler && <div style={{ fontSize: 12, color: "#f7a8cf", marginTop: 4 }}>{j.fehler}</div>}
          {!!j.bilder?.length && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              {j.bilder.map((k, i) => (
                <div key={k} style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
                  <JobBild bildKey={k} alt={`${j.prompt.slice(0, 40)} (${i + 1})`} favorit={istFavorit(db, k)}
                    onToggle={() => { const war = istFavorit(db, k); update(toggleFavorit(k, { prompt: j.prompt, seed: j.seed, zeit: j.zeit, job: j.id })); showToast(war ? "☆ entfernt" : "⭐ gemerkt"); }} />
                  <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={() => void ladeHerunter(k, `red-${j.id.slice(0, 8)}-${i + 1}.png`)}>⬇ PNG</button>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
