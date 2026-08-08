import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { StudioFavorit } from "../../../../database/schema";
import { leseStudio, toggleFavorit, loescheFavorit, istFavorit, upscaleAusBild, variiereAusBild } from "../services/StudioService";
import { dbStore } from "../../../../database/store";
import { studioBildUrl, studioBildBlob } from "../services/studioMedia";

/* 🖼 Galerie — alle erzeugten Bilder als Raster (neueste zuerst), mit
 * ⭐ Favoriten-Filter. Favorisierte Bilder überleben die Verlaufs-Cap. */

interface Kachel {
  key: string;
  prompt: string;
  seed: number;
  zeit: string;
  job: string;
}

function GalerieBild({ eintrag, favorit, onToggle, onDownload, onUpscale, onVariieren }: {
  eintrag: Kachel; favorit: boolean; onToggle: () => void; onDownload: () => void; onUpscale: () => void; onVariieren: () => void;
}) {
  const [url, setUrl] = useState<string | undefined>();
  useEffect(() => {
    let weg = false;
    void studioBildUrl(eintrag.key).then((u) => { if (!weg) setUrl(u); });
    return () => { weg = true; };
  }, [eintrag.key]);

  return (
    <div className="wow-card" style={{ padding: 6, display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ position: "relative" }}>
        {url
          ? <img src={url} alt={eintrag.prompt.slice(0, 60)} style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 8, cursor: "pointer" }} onClick={() => window.open(url, "_blank", "noopener")} />
          : <div style={{ width: "100%", aspectRatio: "1", borderRadius: 8, background: "rgba(255,255,255,.06)" }} />}
        <button className="wow-chip" title={favorit ? "Favorit entfernen" : "Als Favorit merken"} onClick={onToggle}
          style={{ position: "absolute", top: 6, right: 6, padding: "2px 6px", fontSize: 13 }}>{favorit ? "⭐" : "☆"}</button>
      </div>
      <div style={{ fontSize: 10.5, opacity: 0.7, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={eintrag.prompt}>{eintrag.prompt || "(Bild)"}</div>
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
        <button className="wow-chip" style={{ fontSize: 10 }} onClick={onDownload}>⬇</button>
        <button className="wow-chip" style={{ fontSize: 10 }} title="Mit Upscale-Modell vergrößern" onClick={onUpscale}>🔍</button>
        <button className="wow-chip" style={{ fontSize: 10 }} title="Als img2img-Ausgangsbild weiterentwickeln" onClick={onVariieren}>🎨</button>
      </div>
    </div>
  );
}

async function ladeHerunter(key: string, name: string) {
  const blob = await studioBildBlob(key);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function StudioGalerie({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const s = leseStudio(db);
  const [nurFav, setNurFav] = useState(false);

  // Alle fertigen Bilder aus dem Verlauf + favorisierte (auch aus gelöschten Jobs).
  const ausJobs: Kachel[] = s.jobs
    .filter((j) => j.status === "fertig" && j.bilder?.length)
    .flatMap((j) => (j.bilder ?? []).map((key) => ({ key, prompt: j.prompt, seed: j.seed, zeit: j.zeit, job: j.id })));
  const jobKeys = new Set(ausJobs.map((k) => k.key));
  const favVerwaist: Kachel[] = (s.favoriten ?? []).filter((f) => !jobKeys.has(f.key));
  const alle = [...ausJobs, ...favVerwaist];
  const favSet = new Set((s.favoriten ?? []).map((f) => f.key));
  const sichtbar = nurFav ? alle.filter((k) => favSet.has(k.key)) : alle;

  const umschalten = (k: Kachel) => {
    const war = istFavorit(db, k.key);
    update(toggleFavorit(k.key, { prompt: k.prompt, seed: k.seed, zeit: k.zeit, job: k.job } as Omit<StudioFavorit, "key">));
    showToast(war ? "☆ Favorit entfernt" : "⭐ Als Favorit gemerkt");
  };

  if (!alle.length) {
    return <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.7 }}>Noch keine fertigen Bilder — generiere im Generator.</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }} data-galerie={alle.length}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5 }}>
        <b>{sichtbar.length} Bild(er)</b>
        <button className="wow-chip" data-favfilter="1" onClick={() => setNurFav(!nurFav)} style={nurFav ? { outline: "1px solid #e879f9" } : undefined}>
          {nurFav ? "Alle zeigen" : `Nur ⭐ Favoriten (${favSet.size})`}
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8 }}>
        {sichtbar.map((k) => (
          <GalerieBild key={k.key} eintrag={k} favorit={favSet.has(k.key)} onToggle={() => umschalten(k)}
            onDownload={() => void ladeHerunter(k.key, `red-${k.job.slice(0, 8)}-${k.seed}.png`)}
            onUpscale={() => void upscaleAusBild(dbStore.getSnapshot(), k.key).then(() => showToast("🔍 Upscale-Job eingereiht")).catch((e) => showToast(e instanceof Error ? e.message : "Fehler"))}
            onVariieren={() => void variiereAusBild(dbStore.getSnapshot(), k.key, k.prompt).then(() => showToast("🎨 img2img-Job eingereiht")).catch((e) => showToast(e instanceof Error ? e.message : "Fehler"))} />
        ))}
      </div>
      {nurFav && favVerwaist.length > 0 && (
        <div style={{ fontSize: 11, opacity: 0.55 }}>
          ⭐ Favoriten bleiben erhalten, auch wenn ihr Job aus dem Verlauf fällt.
          {" "}<button className="wow-chip" style={{ fontSize: 10.5 }} onClick={() => { favVerwaist.forEach((f) => update(loescheFavorit(f.key))); showToast("Verwaiste Favoriten entfernt"); }}>verwaiste entfernen</button>
        </div>
      )}
    </div>
  );
}
