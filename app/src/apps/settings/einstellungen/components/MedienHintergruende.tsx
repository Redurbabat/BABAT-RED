import { useRef, useState } from "react";
import type { SpaceId } from "../../../../app/redOsSpaces";
import { SPACES } from "../../../../app/redOsSpaces";
import {
  entferneSpaceMedium, setzeSpaceMedium, useSpaceMedien,
  MAX_BILD_BYTES, MAX_VIDEO_BYTES,
} from "../../../../settings/spaceMedia";

/* 🖼️ Eigene Bild-/Video-Hintergründe pro Space (Design & Look).
 * Dateien bleiben NUR auf diesem Gerät (IndexedDB) — keine Cloud,
 * kein GitHub, kein Upload. Pro Space genau ein Medium. */
export function MedienHintergruende({ showToast }: { showToast: (msg: string) => void }) {
  const medien = useSpaceMedien();
  const dateiRef = useRef<HTMLInputElement>(null);
  const [zielSpace, setZielSpace] = useState<SpaceId | null>(null);
  const [laedt, setLaedt] = useState(false);

  const waehle = (spaceId: SpaceId) => {
    setZielSpace(spaceId);
    dateiRef.current?.click();
  };

  const onDatei = async (datei: File | undefined) => {
    if (!datei || !zielSpace) return;
    setLaedt(true);
    try {
      await setzeSpaceMedium(zielSpace, datei);
      showToast(`✅ Hintergrund für ${SPACES.find((s) => s.id === zielSpace)?.label ?? zielSpace} gesetzt`);
    } catch (e) {
      showToast(`⚠️ ${e instanceof Error ? e.message : "Konnte den Hintergrund nicht speichern."}`);
    } finally {
      setLaedt(false);
      if (dateiRef.current) dateiRef.current.value = "";
    }
  };

  return (
    <div className="medienbg-liste">
      <p className="red-muted" style={{ margin: "0 0 8px", fontSize: 13 }}>
        Eigenes Bild oder Video als Hintergrund pro Space — bleibt <strong>nur auf diesem Gerät</strong> (IndexedDB),
        wird nie hochgeladen. Bild ≤ {Math.round(MAX_BILD_BYTES / 1048576)} MB, Video ≤ {Math.round(MAX_VIDEO_BYTES / 1048576)} MB.
        Videos laufen stumm in Schleife; bei „Animation aus" steht das Standbild.
      </p>
      <input
        ref={dateiRef}
        type="file"
        accept="image/*,video/mp4,video/webm,video/quicktime"
        style={{ display: "none" }}
        onChange={(e) => void onDatei(e.target.files?.[0])}
      />
      {SPACES.map((s) => {
        const m = medien.get(s.id);
        return (
          <div className="wow-row" key={s.id}>
            <span className="wow-row-ico" style={{ color: s.accent }}>{s.icon}</span>
            <span className="wow-row-text">
              <strong>{s.label}</strong>
              <small className="red-muted">
                {m ? `${m.typ === "bild" ? "🖼️" : "🎬"} ${m.name} · ${(m.groesse / 1048576).toFixed(1)} MB` : "Standard (Aurora / Gargantua)"}
              </small>
            </span>
            <span className="wow-row-right">
              {m && (
                <span className="medienbg-vorschau">
                  {m.typ === "bild"
                    ? <img src={m.url} alt="" loading="lazy" />
                    : <video src={m.url} muted preload="metadata" />}
                </span>
              )}
              <button className="wow-chip" disabled={laedt} onClick={() => waehle(s.id)}>
                {m ? "Ändern" : "📁 Wählen"}
              </button>
              {m && (
                <button
                  className="wow-chip"
                  aria-label={`Hintergrund von ${s.label} entfernen`}
                  title={`Hintergrund von ${s.label} entfernen`}
                  onClick={() => void entferneSpaceMedium(s.id).then(() => showToast("🗑️ Hintergrund entfernt"))}
                >
                  ✕
                </button>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
