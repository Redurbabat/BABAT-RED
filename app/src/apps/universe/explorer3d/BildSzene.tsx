import { useEffect, useMemo, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { SzeneModell } from "./typen";
import { TeilPanel } from "./TeilPanel";
import { elektroXp } from "../../learning/schaltsim/services/SchaltSimService";

/* ============================================================
 * 🖼 BildSzene — Explorer im „echtes Bild"-Modus. Zeigt eine selbst
 * gezeichnete SVG-Illustration (kein Foto, keine Fremdbilder) auf einer
 * perspektivischen Bühne und legt antippbare Hotspots darüber; Antippen
 * öffnet dasselbe Wissenspanel wie der 3D-Modus.
 * Welle 1 (RED_TOOLS_100): Entdeckt-Fortschritt, Durchblättern, Überrasch-mich,
 * Vollbild, PNG-Export, Hover-Tooltip, sanftes Schweben.
 * ============================================================ */

export function BildSzene({ modell, showToast, onNavigate, onModus }: {
  modell: SzeneModell;
  showToast?: (m: string) => void;
  onNavigate?: (tab: TabId) => void;
  onModus?: () => void;
}) {
  const [db, update] = useDB();
  const akzent = modell.akzent ?? "#7dd3fc";
  const [aus, setAus] = useState<Set<string>>(new Set());
  const [pickId, setPickId] = useState<string | null>(null);
  const [suche, setSuche] = useState("");
  const rahmenRef = useRef<HTMLDivElement | null>(null);
  const illuRef = useRef<SVGSVGElement | null>(null);

  const szeneKey = `redOs.tools.entdeckt.${modell.titel}`;
  const [entdeckt, setEntdeckt] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem(szeneKey) ?? "[]")); } catch { return new Set(); }
  });
  // 🔖 Zuletzt geöffnetes Bauteil je Szene merken (Welle 10 #14).
  const [zuletzt, setZuletzt] = useState<string | null>(() => localStorage.getItem(`${szeneKey}.last`));

  const hotspots = useMemo(() => modell.teile.filter((t) => t.bild && !aus.has(t.schichtId)), [modell, aus]);
  const alleMitBild = useMemo(() => modell.teile.filter((t) => t.bild), [modell]);
  // 🗓 Bauteil des Tages (Welle 6 #36): deterministisch per Tag-des-Jahres.
  const heuteTeil = useMemo(() => {
    if (!alleMitBild.length) return null;
    const d = new Date();
    const doy = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000);
    return alleMitBild[doy % alleMitBild.length];
  }, [alleMitBild]);
  const pick = pickId ? modell.teile.find((t) => t.id === pickId) ?? null : null;
  const buehne = useMemo(() => baueBuehne(akzent), [akzent]);
  // Gesamtzahl je Szene festhalten, damit der Werkstätten-Hub „X/Y" zeigen kann (Welle 11 #37).
  useEffect(() => {
    try { localStorage.setItem(`${szeneKey}.total`, String(alleMitBild.length)); } catch { /* egal */ }
  }, [szeneKey, alleMitBild.length]);
  const fertig = alleMitBild.length > 0 && alleMitBild.every((t) => entdeckt.has(t.id));
  // 📊 Gesamt-Fortschritt über ALLE Tools-Welten (Welle 13 #40-nah), aus localStorage.
  const gesamt = useMemo(() => {
    let n = 0, m = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("redOs.tools.entdeckt.") && k.endsWith(".total")) {
          const base = k.slice(0, -".total".length);
          if (base === szeneKey) continue; // aktuelle Szene unten live zählen
          const total = Number(localStorage.getItem(k) || 0);
          const disc = (JSON.parse(localStorage.getItem(base) || "[]") as unknown[]).length;
          n += Math.min(disc, total); m += total;
        }
      }
    } catch { /* egal */ }
    n += entdeckt.size; m += alleMitBild.length; // aktuelle Szene live
    return { n, m };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entdeckt, alleMitBild.length, szeneKey]);

  const oeffne = (id: string | null) => {
    setPickId(id);
    if (id) { setZuletzt(id); try { localStorage.setItem(`${szeneKey}.last`, id); } catch { /* egal */ } }
    if (id && !entdeckt.has(id)) {
      const n = new Set(entdeckt); n.add(id);
      setEntdeckt(n);
      try { localStorage.setItem(szeneKey, JSON.stringify([...n])); } catch { /* egal */ }
      if (n.size === alleMitBild.length && alleMitBild.length > 0) {
        // 🎓 XP fürs vollständige Entdecken (Welle 7 #33), einmalig je Szene.
        const xpKey = `${szeneKey}.xp`;
        if (!localStorage.getItem(xpKey)) {
          try { localStorage.setItem(xpKey, "1"); } catch { /* egal */ }
          update(elektroXp(20));
          showToast?.(`🏅 Alle ${alleMitBild.length} Teile von ${modell.titel} entdeckt! +20 XP`);
        } else showToast?.(`🏅 Alle ${alleMitBild.length} Teile von ${modell.titel} entdeckt!`);
      }
    }
  };

  // Bauteil-Durchblättern (Welle 1 #5): nächstes/voriges sichtbares Teil.
  const blaettern = (richtung: 1 | -1) => {
    if (!hotspots.length) return;
    const idx = pick ? hotspots.findIndex((t) => t.id === pick.id) : -1;
    const next = hotspots[(idx + richtung + hotspots.length) % hotspots.length];
    oeffne(next.id);
  };
  const ueberrasch = () => { if (hotspots.length) oeffne(hotspots[Math.floor(entdeckt.size * 7 + hotspots.length / 2) % hotspots.length].id); };
  const zuruecksetzen = () => {
    if (!window.confirm(`Entdeckt-Fortschritt von ${modell.titel} zurücksetzen?`)) return;
    setEntdeckt(new Set());
    try { localStorage.removeItem(szeneKey); localStorage.removeItem(`${szeneKey}.xp`); } catch { /* egal */ }
    setPickId(null);
  };

  const vollbild = () => {
    const el = rahmenRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void el.requestFullscreen?.().catch(() => showToast?.("Vollbild nicht verfügbar."));
  };

  // PNG-Export (Welle 1 #10): Illustration als Bild speichern.
  const speicherePng = () => {
    const vb = modell.bildViewBox ?? "0 0 400 300";
    const [, , wStr, hStr] = vb.split(/\s+/);
    const w = Number(wStr) || 400, h = Number(hStr) || 300;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 2}" height="${h * 2}"><rect width="100%" height="100%" fill="#0b0f1a"/>${modell.bildSvg ?? ""}</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement("canvas");
      cv.width = w * 2; cv.height = h * 2;
      const ctx = cv.getContext("2d");
      if (ctx) { ctx.drawImage(img, 0, 0); cv.toBlob((b) => { if (b) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${modell.titel.replace(/\s+/g, "-")}.png`; a.click(); URL.revokeObjectURL(a.href); } }); }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => { URL.revokeObjectURL(url); showToast?.("Bild-Export nicht möglich."); };
    img.src = url;
  };

  const alleSchichtenAn = aus.size === 0;

  return (
    <div>
      {/* Kopf: Schichten + Werkzeuge + Modus-Umschalter */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8, alignItems: "center" }}>
        {modell.schichten.length > 1 && <span style={{ fontSize: 11, opacity: 0.55 }}>Schichten:</span>}
        {modell.schichten.length > 1 && (
          <button className="wow-chip" style={{ fontSize: 11.5 }} data-e2e="szene-schichten-alle"
            onClick={() => setAus(alleSchichtenAn ? new Set(modell.schichten.map((s) => s.id)) : new Set())}>
            {alleSchichtenAn ? "◪ Alle aus" : "◩ Alle an"}
          </button>
        )}
        {modell.schichten.map((s) => {
          const an = !aus.has(s.id);
          const anzahl = alleMitBild.filter((t) => t.schichtId === s.id).length;
          return (
            <button key={s.id} className={an ? "wow-btn" : "wow-chip"} style={{ fontSize: 11.5, borderColor: s.farbe }}
              onClick={() => setAus((prev) => { const n = new Set(prev); if (an) n.add(s.id); else n.delete(s.id); return n; })}>
              {an ? "◉" : "○"} {s.label}{anzahl ? ` (${anzahl})` : ""}
            </button>
          );
        })}
        {onModus && (
          <button className="wow-chip" style={{ fontSize: 11.5, marginLeft: "auto" }} onClick={onModus} data-e2e="szene-modus">
            🧊 3D-Modell
          </button>
        )}
      </div>

      {/* Werkzeugleiste (Welle 1) */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8, alignItems: "center" }}>
        <span data-e2e="szene-fortschritt" style={{ fontSize: 12, fontWeight: 700, color: fertig ? "#4ade80" : "var(--wow-muted, #9aa4b1)" }}>
          {fertig ? "🏅 " : "🔍 "}{entdeckt.size}/{alleMitBild.length} Teile entdeckt
        </span>
        {heuteTeil && (
          <button className="wow-chip" style={{ fontSize: 11.5 }} data-e2e="szene-heute" onClick={() => oeffne(heuteTeil.id)}
            title="Bauteil des Tages">🗓 Heute: {heuteTeil.label.replace(/^[^\s]+\s/, "")}</button>
        )}
        {zuletzt && !pick && alleMitBild.some((t) => t.id === zuletzt) && (
          <button className="wow-chip" style={{ fontSize: 11.5 }} data-e2e="szene-zuletzt" onClick={() => oeffne(zuletzt)}
            title="Zuletzt geöffnet">↩ Zuletzt: {(alleMitBild.find((t) => t.id === zuletzt)?.label ?? "").replace(/^[^\s]+\s/, "")}</button>
        )}
        {entdeckt.size > 0 && (
          <button className="wow-chip" style={{ fontSize: 11.5 }} data-e2e="szene-reset" onClick={zuruecksetzen} title="Fortschritt zurücksetzen" aria-label="Fortschritt zurücksetzen">🔄</button>
        )}
        {gesamt.m > 0 && (
          <span data-e2e="szene-gesamt" style={{ fontSize: 11, opacity: 0.6 }} title="Über alle Tools-Welten">📊 Gesamt: {gesamt.n}/{gesamt.m}</span>
        )}
        <button className="wow-chip" style={{ fontSize: 11.5, marginLeft: "auto" }} onClick={() => blaettern(-1)} data-e2e="szene-prev" aria-label="Voriges Teil" title="Voriges Teil">‹</button>
        <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => blaettern(1)} data-e2e="szene-next" aria-label="Nächstes Teil">Nächstes ›</button>
        <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={ueberrasch} data-e2e="szene-random">🎲 Überrasch mich</button>
        <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={vollbild} data-e2e="szene-vollbild" aria-label="Vollbild" title="Vollbild">⛶</button>
        <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={speicherePng} data-e2e="szene-png" aria-label="Als Bild speichern" title="Als Bild speichern">📷</button>
        <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="🔎 Teil suchen…" aria-label="Teil suchen" data-e2e="szene-suche"
          style={{ fontSize: 11.5, padding: "3px 8px", borderRadius: 999, border: `1px solid ${akzent}55`, background: "transparent", color: "inherit", width: 130 }} />
      </div>

      {/* Illustration + Hotspots auf perspektivischer Bühne */}
      <div ref={rahmenRef} data-e2e="bild-szene" tabIndex={0} role="group" aria-label={`${modell.titel} — Pfeiltasten blättern, Esc schliesst`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); blaettern(1); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); blaettern(-1); }
          else if (e.key === "Escape") setPickId(null);
        }}
        style={{ position: "relative", width: "100%", borderRadius: 16, overflow: "hidden", border: `1px solid ${akzent}44`, background: "#070a12", outline: "none" }}>
        {/* ⚠️ Bewusst OHNE sanitizeHtml: buehne/bildSvg sind SELBST GEZEICHNETE,
         * statische SVG-Strings aus dem eigenen Quellcode (kein Nutzer-/KI-Input);
         * die enge Sanitizer-Allowlist (nur Inline-Tags) würde die SVGs zerstören. */}
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
          dangerouslySetInnerHTML={{ __html: buehne }} />
        {/* Illustration schwebt sanft; Hotspots bleiben ruhig (stabile Tap-Ziele) */}
        <div key={modell.titel} className="red-bild-fadein" style={{ position: "relative", zIndex: 1 }}>
          <svg ref={illuRef} className="red-bild-illu" viewBox={modell.bildViewBox ?? "0 0 400 300"}
            style={{ width: "100%", height: "auto", display: "block", filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.45))" }}
            role="img" aria-label={`${modell.titel} Illustration`}
            dangerouslySetInnerHTML={{ __html: modell.bildSvg ?? "" }} />
          {hotspots.map((t) => {
            const gepickt = pickId === t.id;
            const raus = entdeckt.has(t.id);
            const s = suche.trim().toLowerCase();
            const treffer = s.length > 0 && t.label.toLowerCase().includes(s);
            const daneben = s.length > 0 && !treffer;
            const istHeute = heuteTeil?.id === t.id;
            return (
              <button key={t.id} data-e2e="bild-hotspot" aria-label={t.label} title={t.label}
                className={treffer ? "red-treffer" : (!gepickt && !raus ? "red-hotspot-puls" : undefined)}
                onClick={() => oeffne(gepickt ? null : t.id)}
                style={{
                  position: "absolute", left: `${t.bild!.x}%`, top: `${t.bild!.y}%`, transform: `translate(-50%,-50%) scale(${treffer ? 1.25 : 1})`, zIndex: treffer ? 3 : 2,
                  width: gepickt ? 26 : 20, height: gepickt ? 26 : 20, borderRadius: 999, padding: 0,
                  background: t.farbe, border: `2px solid ${gepickt ? "#fff" : istHeute ? "#fde047" : "rgba(255,255,255,0.85)"}`,
                  boxShadow: istHeute && !gepickt ? "0 0 0 4px rgba(253,224,71,0.45), 0 2px 8px rgba(0,0,0,0.5)" : `0 0 0 4px ${t.farbe}44, 0 2px 8px rgba(0,0,0,0.5)`, cursor: "pointer", opacity: daneben ? 0.3 : 1,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#0b0f1a", fontWeight: 800,
                }}>
                {raus && !gepickt ? "✓" : "+"}
              </button>
            );
          })}
        </div>
        <div style={{ position: "absolute", bottom: 8, left: 10, zIndex: 3, fontSize: 11, opacity: 0.6, color: "#fff", textShadow: "0 1px 3px #000" }}>
          Einen Punkt antippen und lernen
        </div>
      </div>

      {pick && (
        <div>
          <TeilPanel teil={pick} akzent={akzent} db={db} onClose={() => setPickId(null)} onNavigate={onNavigate}
            schichtLabel={modell.schichten.find((s) => s.id === pick.schichtId)?.label} />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => blaettern(-1)}>‹ Voriges</button>
            {onNavigate && !pick.inhalt?.sprung && (
              <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("flashcards")} data-e2e="teil-lernen">🎓 Dazu lernen</button>
            )}
            <button className="wow-chip" style={{ fontSize: 12, marginLeft: "auto" }} onClick={() => blaettern(1)}>Nächstes Teil ›</button>
          </div>
        </div>
      )}
      {modell.hinweis && <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 10 }}>{modell.hinweis}</div>}
    </div>
  );
}

/* 🌌 Perspektivische Bühne: Rückwand-Verlauf, Horizont-Glow in Akzentfarbe und
 * ein Fluchtpunkt-Bodenraster (Linien laufen auf den Horizont zu) — gibt jeder
 * Illustration ohne eigenen Aufwand echten Raum-Tiefeneindruck. */
function baueBuehne(akzent: string): string {
  const vpx = 200, hy = 150; // Fluchtpunkt / Horizont
  const strahlen = [-260, -160, -95, -50, -18, 18, 50, 95, 160, 260]
    .map((dx) => `<line x1="${vpx + dx}" y1="300" x2="${vpx}" y2="${hy}" stroke="${akzent}" stroke-width="1" opacity="0.16"/>`).join("");
  const quer = Array.from({ length: 7 }, (_, i) => {
    const t = (i + 1) / 8;
    const y = hy + (300 - hy) * t * t;      // perspektivisch: unten dichter
    return `<line x1="0" y1="${y.toFixed(1)}" x2="400" y2="${y.toFixed(1)}" stroke="${akzent}" stroke-width="1" opacity="${(0.05 + 0.18 * t).toFixed(2)}"/>`;
  }).join("");
  return `
<defs>
  <linearGradient id="buWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e18"/><stop offset="1" stop-color="#101524"/></linearGradient>
  <linearGradient id="buFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a2b"/><stop offset="1" stop-color="#070a12"/></linearGradient>
  <radialGradient id="buHorizon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${akzent}" stop-opacity="0.5"/><stop offset="1" stop-color="${akzent}" stop-opacity="0"/></radialGradient>
  <radialGradient id="buVig" cx="0.5" cy="0.42" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
</defs>
<rect x="0" y="0" width="400" height="${hy}" fill="url(#buWall)"/>
<rect x="0" y="${hy}" width="400" height="${300 - hy}" fill="url(#buFloor)"/>
<ellipse class="bu-horizon" cx="${vpx}" cy="${hy}" rx="230" ry="46" fill="url(#buHorizon)"/>
${strahlen}${quer}
<rect x="0" y="0" width="400" height="300" fill="url(#buVig)"/>
`;
}
