import { useEffect, useRef, useState } from "react";

/* 🩹 Inpaint-Maskeneditor — die Maske wird direkt im Browser gemalt (statt ein
 * Alpha-Bild vorzubereiten). Ergebnis = das Quellbild als RGBA-PNG, wo die
 * gemalten Stellen TRANSPARENT sind. ComfyUIs LoadImage leitet daraus die MASK
 * ab (transparent → wird neu generiert). Rein clientseitig, kein Upload hier. */

const MAX_ANZEIGE = 420;

export function StudioMaskeneditor({ datei, onMaske }: { datei: File; onMaske: (f: File | null) => void }) {
  const anzeigeRef = useRef<HTMLCanvasElement>(null);
  const maskeRef = useRef<HTMLCanvasElement>(document.createElement("canvas"));
  const bildRef = useRef<HTMLImageElement | null>(null);
  const [pinsel, setPinsel] = useState(40);
  const [bereit, setBereit] = useState(false);
  const maltRef = useRef(false);

  // Quellbild laden → Anzeige- und (offscreen) Maskencanvas dimensionieren.
  useEffect(() => {
    const url = URL.createObjectURL(datei);
    const img = new Image();
    img.onload = () => {
      bildRef.current = img;
      const maske = maskeRef.current;
      maske.width = img.naturalWidth; maske.height = img.naturalHeight;
      maske.getContext("2d")!.clearRect(0, 0, maske.width, maske.height);
      const c = anzeigeRef.current;
      if (c) {
        const skala = Math.min(1, MAX_ANZEIGE / img.naturalWidth);
        c.width = Math.round(img.naturalWidth * skala);
        c.height = Math.round(img.naturalHeight * skala);
        zeichne();
      }
      setBereit(true);
      onMaske(null);
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datei]);

  // Anzeige = Bild + rot-transparente Maske drüber.
  const zeichne = () => {
    const c = anzeigeRef.current, img = bildRef.current;
    if (!c || !img) return;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    ctx.globalAlpha = 0.5;
    ctx.drawImage(maskeRef.current, 0, 0, c.width, c.height);
    ctx.globalAlpha = 1;
  };

  const malAn = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = anzeigeRef.current, img = bildRef.current;
    if (!c || !img) return;
    const rect = c.getBoundingClientRect();
    // Client- → natürliche Bildkoordinaten (Maske liegt in Originalauflösung).
    const nx = ((e.clientX - rect.left) / rect.width) * img.naturalWidth;
    const ny = ((e.clientY - rect.top) / rect.height) * img.naturalHeight;
    const mctx = maskeRef.current.getContext("2d")!;
    mctx.fillStyle = "#ff2d55";
    mctx.beginPath();
    mctx.arc(nx, ny, pinsel * (img.naturalWidth / c.width), 0, Math.PI * 2);
    mctx.fill();
    zeichne();
  };

  const fertig = () => {
    maltRef.current = false;
    // Composite: Bild zeichnen, gemalte Stellen transparent setzen → Datei.
    const img = bildRef.current;
    if (!img) return;
    const exp = document.createElement("canvas");
    exp.width = img.naturalWidth; exp.height = img.naturalHeight;
    const ectx = exp.getContext("2d")!;
    ectx.drawImage(img, 0, 0);
    const bild = ectx.getImageData(0, 0, exp.width, exp.height);
    const maske = maskeRef.current.getContext("2d")!.getImageData(0, 0, exp.width, exp.height);
    let gemalt = false;
    for (let i = 0; i < maske.data.length; i += 4) {
      if (maske.data[i + 3] > 10) { bild.data[i + 3] = 0; gemalt = true; } // Alpha 0 = Inpaint-Region
    }
    if (!gemalt) { onMaske(null); return; }
    ectx.putImageData(bild, 0, 0);
    exp.toBlob((blob) => {
      if (blob) onMaske(new File([blob], `maske-${datei.name.replace(/\.[^.]+$/, "")}.png`, { type: "image/png" }));
    }, "image/png");
  };

  const leeren = () => {
    const m = maskeRef.current;
    m.getContext("2d")!.clearRect(0, 0, m.width, m.height);
    zeichne();
    onMaske(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }} data-maskeneditor="1">
      <div style={{ fontSize: 11.5, opacity: 0.7 }}>🖌 Male den Bereich, der NEU generiert werden soll (rot = Inpaint-Region).</div>
      <canvas ref={anzeigeRef}
        style={{ borderRadius: 8, cursor: "crosshair", touchAction: "none", maxWidth: "100%", border: "1px solid rgba(255,255,255,.12)" }}
        onPointerDown={(e) => { maltRef.current = true; e.currentTarget.setPointerCapture(e.pointerId); malAn(e); }}
        onPointerMove={(e) => { if (maltRef.current) malAn(e); }}
        onPointerUp={fertig}
        onPointerLeave={() => { if (maltRef.current) fertig(); }}
      />
      <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, flexWrap: "wrap" }}>
        <label>Pinsel <input type="range" min={8} max={100} value={pinsel} onChange={(e) => setPinsel(Number(e.target.value))} /></label>
        <button type="button" className="wow-chip" onClick={leeren} data-maskeclear="1">🧽 Maske leeren</button>
        {!bereit && <span style={{ opacity: 0.6 }}>lädt…</span>}
      </div>
    </div>
  );
}
