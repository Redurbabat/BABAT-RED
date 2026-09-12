import { useEffect, useMemo, useRef, useState } from "react";
import { glaettung, hash } from "../../../utils/canvas";
import { iso } from "../../../utils/date";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import type { useToast } from "../../../hooks/useToast";
import type { TabId } from "../../../app/redOsSpaces";
import { computeHome } from "../../home/home/services/HomeService";
import { istEingesammelt, sammleEin } from "../../home/missionen/MissionService";
import type { Mission } from "../../home/missionen/MissionService";
import { adaptiveCanvasDprForBrowser } from "../../../settings/adaptiveExperience";
import {
  baueRealm, baueSprechblasen, leseRealmZustand, markiereBesucht, realmFortschritt, REALM_SKINS, setzeAvatar, setzeSkin,
} from "./RealmService";
import type { RealmBewohner, RealmGebaeude, RealmSkin } from "./RealmService";

/* ============================================================
 * 🏙 RED REALM — Realm Mode v1 (R0).
 * Dein OS als begehbare Welt: Distrikte = Spaces, Gebäude wachsen mit
 * echten Daten, Quests = echte Missionen, Bewohner = deine Agenten.
 * Canvas 2D (2.5D), zeitbasierte Bewegung, deterministisches Layout.
 * Realm ist eine ANSICHT — jede Aktion wirkt aufs echte System.
 * ============================================================ */


type Palette = {
  boden: string; strasse: string; himmelTag: string; himmelNacht: string;
  plateau: string; fenster: string; text: string;
};
const PALETTEN: Record<RealmSkin, Palette> = {
  city: { boden: "#101726", strasse: "#1d2739", himmelTag: "#16213a", himmelNacht: "#0a0f1e", plateau: "#182238", fenster: "#ffd97a", text: "#e6eaf5" },
  cyberpunk: { boden: "#12081f", strasse: "#241040", himmelTag: "#1a0b2e", himmelNacht: "#0d0518", plateau: "#1c0f33", fenster: "#22d3ee", text: "#f0e6ff" },
  minimal: { boden: "#171921", strasse: "#20232e", himmelTag: "#1b1e28", himmelNacht: "#12141c", plateau: "#1e222e", fenster: "#cbd5e1", text: "#e6eaf5" },
  nacht: { boden: "#0a0d18", strasse: "#131a2b", himmelTag: "#0c1122", himmelNacht: "#070a14", plateau: "#101728", fenster: "#fbbf24", text: "#dfe6f5" },
};

interface RedRealmProps {
  showToast: ReturnType<typeof useToast>["showToast"];
  onNavigate: (tab: TabId) => void;
}

export function RedRealm({ showToast, onNavigate }: RedRealmProps) {
  const [db, update] = useDB();
  const reduce = useReducedMotion();
  const welt = useMemo(() => baueRealm(db), [db]);
  // 🗨 500er #236: echte, abgeleitete NPC-Sprechblasen (via Ref im Zeichen-Loop gelesen)
  const sprechblasen = useMemo(() => baueSprechblasen(db), [db]);
  const blasenRef = useRef(sprechblasen);
  blasenRef.current = sprechblasen;
  const zustand = leseRealmZustand(db);
  const [skin, setSkinState] = useState<RealmSkin>(zustand.skin);
  const skinRef = useRef(skin);
  skinRef.current = skin;
  // 500er #235: Tag/Nacht manuell übersteuern (auto = nach Uhrzeit), gemerkt
  const [zeitModus, setZeitModus] = useState<"auto" | "tag" | "nacht">(() => {
    try { const v = localStorage.getItem("redOs.realmZeit"); return v === "tag" || v === "nacht" ? v : "auto"; } catch { return "auto"; }
  });
  const zeitRef = useRef(zeitModus);
  zeitRef.current = zeitModus;
  const zeitWechseln = (v: "auto" | "tag" | "nacht") => {
    setZeitModus(v);
    try { localStorage.setItem("redOs.realmZeit", v); } catch { /* Session-only */ }
  };
  // 500er #234: Minikarte-Ecke (Distrikte + Avatar), abschaltbar, gemerkt
  const [minimapAn, setMinimapAn] = useState<boolean>(() => {
    try { return localStorage.getItem("redOs.realmMinimap") !== "0"; } catch { return true; }
  });
  const minimapRef = useRef(minimapAn);
  minimapRef.current = minimapAn;
  const minimapWechseln = () => setMinimapAn((v) => {
    try { localStorage.setItem("redOs.realmMinimap", v ? "0" : "1"); } catch { /* Session-only */ }
    return !v;
  });
  const [nahe, setNahe] = useState<RealmGebaeude | null>(null);
  const [offen, setOffen] = useState<RealmGebaeude | null>(null);
  const [npc, setNpc] = useState<RealmBewohner | null>(null);
  const [questsOffen, setQuestsOffen] = useState(false);
  const offenRef = useRef(false);
  offenRef.current = !!offen || questsOffen || !!npc;
  const steuerRef = useRef<{ betreten: () => void } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  // Avatar-Position überlebt Effekt-Neustarts (DB-Updates bauen die Welt neu);
  // in die DB geschrieben wird nur gedrosselt + beim Verlassen des Bereichs.
  const avRef = useRef<{ x: number; y: number } | null>(null);
  const updateRef = useRef(update);
  updateRef.current = update;

  useEffect(() => () => {
    if (avRef.current) updateRef.current(setzeAvatar(avRef.current.x, avRef.current.y));
  }, []);

  const skinWechseln = (s: RealmSkin) => {
    setSkinState(s);
    update(setzeSkin(s));
  };

  const betreten = (g: RealmGebaeude) => {
    update(markiereBesucht(g.id));
    setOffen(g);
    setNpc(null);
    setQuestsOffen(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const dpr = adaptiveCanvasDprForBrowser(2);
      w = wrap.clientWidth;
      h = Math.max(420, Math.min(680, window.innerHeight - 240));
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Avatar: laufende Session (Ref) > gespeicherte Position > Start am Plaza
    const z = leseRealmZustand(db);
    const av = avRef.current ?? {
      x: z.avatarX || welt.start.x,
      y: z.avatarY || welt.start.y,
    };
    avRef.current = av;
    let ziel: { x: number; y: number; gebaeudeId?: string } | null = null;
    const tasten = new Set<string>();
    let letztesT = 0;
    let gespeichertX = av.x, gespeichertY = av.y;
    let naheId: string | null = null;

    const cam = { x: av.x - 400, y: av.y - 300 };

    const naechstesGebaeude = () => {
      let best: RealmGebaeude | null = null, bestD = 110 * 110;
      for (const g of welt.gebaeude) {
        const d = (g.x - av.x) ** 2 + (g.y - av.y) ** 2;
        if (d < bestD) { bestD = d; best = g; }
      }
      return best;
    };

    steuerRef.current = {
      betreten: () => {
        const g = naechstesGebaeude();
        if (g) betreten(g);
      },
    };

    /* ---------- Zeichnen ---------- */
    const zeichneGebaeude = (g: RealmGebaeude, t: number, pal: Palette, nachtAnteil: number) => {
      const sx = g.x - cam.x, sy = g.y - cam.y;
      const b = g.breite, hoehe = g.hoehe;
      // Schatten
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(sx, sy + 8, b * 0.62, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      // Front
      const front = ctx.createLinearGradient(sx, sy - hoehe, sx, sy);
      front.addColorStop(0, g.farbe + "55");
      front.addColorStop(1, g.farbe + "22");
      ctx.fillStyle = front;
      ctx.fillRect(sx - b / 2, sy - hoehe, b, hoehe);
      ctx.strokeStyle = g.farbe + "aa";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx - b / 2, sy - hoehe, b, hoehe);
      // Dach (Parallelogramm für 2.5D-Tiefe)
      ctx.fillStyle = g.farbe + "77";
      ctx.beginPath();
      ctx.moveTo(sx - b / 2, sy - hoehe);
      ctx.lineTo(sx - b / 2 + 14, sy - hoehe - 12);
      ctx.lineTo(sx + b / 2 + 14, sy - hoehe - 12);
      ctx.lineTo(sx + b / 2, sy - hoehe);
      ctx.closePath();
      ctx.fill();
      // Fenster (leuchten nachts; deterministisch, „bewohnt“ flackert leicht)
      const reihen = Math.max(2, Math.floor(hoehe / 26));
      const spalten = Math.max(2, Math.floor(b / 26));
      for (let ry = 0; ry < reihen; ry++) {
        for (let cx2 = 0; cx2 < spalten; cx2++) {
          const seed = hash(g.id + ry + ":" + cx2);
          const an = nachtAnteil > 0.4 ? seed > 0.35 : seed > 0.82;
          const flacker = reduce ? 1 : 0.85 + 0.15 * Math.sin(t * 0.002 + seed * 20);
          ctx.fillStyle = an ? pal.fenster : "rgba(255,255,255,0.06)";
          ctx.globalAlpha = an ? 0.5 * flacker + nachtAnteil * 0.4 : 0.5;
          ctx.fillRect(sx - b / 2 + 8 + cx2 * ((b - 16) / spalten), sy - hoehe + 8 + ry * ((hoehe - 14) / reihen), 8, 10);
        }
      }
      ctx.globalAlpha = 1;
      // Beschriftung
      ctx.textAlign = "center";
      ctx.font = "18px system-ui";
      ctx.fillText(g.ico, sx, sy - hoehe - 20);
      ctx.fillStyle = pal.text;
      ctx.font = "600 11px ui-monospace, monospace";
      ctx.fillText(g.name, sx, sy + 24);
      // „Neu“-Marker für nie besuchte Gebäude
      if (!z.besucht.includes(g.id) && g.id !== "ceo:turm") {
        ctx.fillStyle = "#fbbf24";
        ctx.font = "700 10px ui-monospace, monospace";
        ctx.fillText("● NEU", sx, sy - hoehe - 34);
      }
    };

    // 🗨 500er #236: dezente Sprechblase über einem Bewohner (Gold-Graphit-Chrome).
    const zeichneBlase = (cx: number, spitzeY: number, text: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "600 10px ui-monospace, monospace";
      ctx.textAlign = "center";
      const tw = Math.min(196, ctx.measureText(text).width);
      const bw = tw + 16, bh = 20;
      const bx = cx - bw / 2, by = spitzeY - bh - 6;
      // Panel: Graphit-Grund + Gold-Kontur (#e0404d)
      ctx.fillStyle = "rgba(9,11,14,0.92)";
      ctx.strokeStyle = "rgba(224,64,77,0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 7);
      ctx.fill();
      ctx.stroke();
      // Zeiger nach unten zur Figur (bleibt im Graphit-Ton)
      ctx.beginPath();
      ctx.moveTo(cx - 5, by + bh);
      ctx.lineTo(cx + 5, by + bh);
      ctx.lineTo(cx, by + bh + 6);
      ctx.closePath();
      ctx.fill();
      // Text: Champagner-Gold (#f2a7ab)
      ctx.fillStyle = "#f2a7ab";
      ctx.fillText(text, cx, by + 14, tw);
      ctx.restore();
    };

    const zeichne = (t: number) => {
      const pal = PALETTEN[skinRef.current];
      const stunde = new Date().getHours();
      // #235: manueller Modus gewinnt vor Uhrzeit; Skin „nacht" bleibt immer Nacht
      const nachtAnteil = skinRef.current === "nacht" ? 1
        : zeitRef.current === "nacht" ? 1
        : zeitRef.current === "tag" ? 0
        : stunde >= 21 || stunde < 6 ? 1 : stunde >= 18 || stunde < 8 ? 0.5 : 0;
      // Boden
      ctx.fillStyle = pal.boden;
      ctx.fillRect(0, 0, w, h);
      // Sterne bei Nacht
      if (nachtAnteil > 0.4) {
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        for (let i = 0; i < 40; i++) {
          ctx.globalAlpha = 0.2 + hash("stern" + i) * 0.5;
          ctx.fillRect((hash("sx" + i) * w), hash("sy" + i) * h * 0.3, 1.5, 1.5);
        }
        ctx.globalAlpha = 1;
      }
      // Straßen: von jedem Distrikt zum RED Plaza
      const plaza = welt.distrikte.find((d) => d.id === "ceo")!;
      ctx.strokeStyle = pal.strasse;
      ctx.lineWidth = 26;
      ctx.lineCap = "round";
      for (const d of welt.distrikte) {
        if (d.id === "ceo") continue;
        ctx.beginPath();
        ctx.moveTo(d.x - cam.x, d.y - cam.y);
        ctx.lineTo(plaza.x - cam.x, plaza.y - cam.y);
        ctx.stroke();
      }
      // Autos: Licht-Punkte pendeln auf den Straßen (Leben!)
      if (!reduce) {
        for (const d of welt.distrikte) {
          if (d.id === "ceo") continue;
          const u0 = (t * 0.00005 + hash(d.id)) % 1;
          const u = u0 < 0.5 ? u0 * 2 : (1 - u0) * 2;
          const x = d.x + (plaza.x - d.x) * u - cam.x;
          const y = d.y + (plaza.y - d.y) * u - cam.y;
          ctx.fillStyle = pal.fenster;
          ctx.shadowColor = pal.fenster;
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      // Distrikt-Plateaus + Namen
      for (const d of welt.distrikte) {
        const sx = d.x - cam.x, sy = d.y - cam.y;
        ctx.fillStyle = pal.plateau;
        ctx.strokeStyle = d.farbe + "44";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(sx - d.breite / 2, sy - d.tiefe / 2, d.breite, d.tiefe, 26);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillStyle = d.farbe;
        ctx.font = "700 12px ui-monospace, monospace";
        ctx.globalAlpha = 0.9;
        ctx.fillText(`${d.ico} ${d.name.toUpperCase()}`, sx, sy - d.tiefe / 2 + 20);
        ctx.globalAlpha = 1;
      }
      // Gebäude + Bewohner + Avatar in Mal-Reihenfolge (hinten → vorn)
      type Malbar = { y: number; malen: () => void };
      const dinge: Malbar[] = [];
      for (const g of welt.gebaeude) dinge.push({ y: g.y, malen: () => zeichneGebaeude(g, t, pal, nachtAnteil) });
      for (const b of welt.bewohner) {
        dinge.push({
          y: b.y,
          malen: () => {
            const sx = b.x - cam.x, sy = b.y - cam.y;
            const wippe = reduce ? 0 : Math.sin(t * 0.003 + hash(b.agentId) * 9) * 2;
            ctx.fillStyle = "rgba(0,0,0,0.3)";
            ctx.beginPath();
            ctx.ellipse(sx, sy + 3, 9, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "20px system-ui";
            ctx.textAlign = "center";
            ctx.fillText(b.emoji, sx, sy - 6 + wippe);
            ctx.fillStyle = b.farbe;
            ctx.font = "600 9px ui-monospace, monospace";
            ctx.fillText(b.name, sx, sy + 14);
          },
        });
      }
      dinge.push({
        y: av.y,
        malen: () => {
          const sx = av.x - cam.x, sy = av.y - cam.y;
          ctx.fillStyle = "rgba(0,0,0,0.35)";
          ctx.beginPath();
          ctx.ellipse(sx, sy + 4, 10, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          const puls = reduce ? 0 : Math.sin(t * 0.004) * 1.5;
          ctx.font = "24px system-ui";
          ctx.textAlign = "center";
          ctx.fillText("🧑‍🚀", sx, sy - 4 + puls);
          ctx.fillStyle = "#e8b339";
          ctx.font = "700 9px ui-monospace, monospace";
          ctx.fillText("DU", sx, sy + 16);
        },
      });
      dinge.sort((a, b) => a.y - b.y).forEach((x) => x.malen());
      // 🗨 500er #236: NPC-Sprechblasen aus echten Daten — nur Bewohner in
      // Reichweite des Avatars „sprechen" (nahe & dezent, ohne die Welt zu
      // überladen). Blasen liegen über allen Figuren/Gebäuden → gut lesbar.
      const R_BLASE = 340;
      for (const b of welt.bewohner) {
        const txt = blasenRef.current[b.agentId];
        if (!txt) continue;
        const dist = Math.hypot(b.x - av.x, b.y - av.y);
        if (dist > R_BLASE) continue;
        const alpha = Math.max(0.3, Math.min(0.9, 1 - dist / R_BLASE));
        zeichneBlase(b.x - cam.x, b.y - cam.y - 28, txt, alpha);
      }
      // Laufziel-Marker
      if (ziel) {
        ctx.strokeStyle = "#e8b339";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ziel.x - cam.x, ziel.y - cam.y, 8 + (reduce ? 0 : Math.sin(t * 0.008) * 3), 0, Math.PI * 2);
        ctx.stroke();
      }
      // 🗺 500er #234: Minikarte-Ecke — Distrikte + Avatar + Sichtfeld kompakt
      // (unten links). UI-Chrome Graphit/Gold; Distrikt-Punkte behalten ihre
      // Welt-Farben. Auf sehr schmalen Screens ausgeblendet.
      if (minimapRef.current && w > 440) {
        const mmW = Math.min(150, w * 0.3);
        const mmH = mmW * (welt.hoehe / welt.breite);
        const pad = 12;
        const ox = pad, oy = h - mmH - pad;
        const sX = mmW / welt.breite, sY = mmH / welt.hoehe;
        ctx.save();
        // Panel: Graphit-Grund + Gold-Kontur
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = "rgba(9,11,14,0.9)";
        ctx.strokeStyle = "rgba(224,64,77,0.5)"; // Gold #e0404d
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(ox, oy, mmW, mmH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = 1;
        // Distrikt-Punkte (Welt-Farben bleiben bunt)
        for (const d of welt.distrikte) {
          ctx.fillStyle = d.farbe;
          ctx.globalAlpha = d.id === "ceo" ? 1 : 0.85;
          ctx.beginPath();
          ctx.arc(ox + d.x * sX, oy + d.y * sY, d.id === "ceo" ? 3.4 : 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        // Sichtfeld (aktueller Kamera-Ausschnitt) — Stahlblau
        ctx.strokeStyle = "rgba(143,165,174,0.6)"; // #8fa5ae
        ctx.lineWidth = 1;
        ctx.strokeRect(ox + cam.x * sX, oy + cam.y * sY, w * sX, h * sY);
        // Avatar (Gold, dunkel umrandet)
        ctx.fillStyle = "#e8b339";
        ctx.beginPath();
        ctx.arc(ox + av.x * sX, oy + av.y * sY, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(9,11,14,0.9)";
        ctx.stroke();
        // Label
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = "#e0404d";
        ctx.font = "8px ui-monospace, monospace";
        ctx.textAlign = "left";
        ctx.fillText("MINIKARTE", ox + 6, oy + 11);
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      // Debug-/Test-Handle
      (window as unknown as { __redRealm?: unknown }).__redRealm = {
        avatar: { x: Math.round(av.x), y: Math.round(av.y) },
        distrikte: welt.distrikte.map((d) => d.id),
        gebaeude: welt.gebaeude.map((g) => ({ id: g.id, name: g.name, x: g.x, y: g.y, sx: g.x - cam.x, sy: g.y - cam.y })),
        quests: welt.quests.length,
        naheId,
        skin: skinRef.current,
      };
    };

    /* ---------- Loop: zeitbasierte Bewegung + Kamera ---------- */
    let raf = 0;
    const loop = (t: number) => {
      const dt = letztesT ? Math.min(100, t - letztesT) : 16;
      letztesT = t;
      const tempo = 0.28 * dt; // px pro ms — fps-unabhängig
      if (!offenRef.current) {
        let vx = 0, vy = 0;
        if (tasten.has("ArrowLeft") || tasten.has("a")) vx -= 1;
        if (tasten.has("ArrowRight") || tasten.has("d")) vx += 1;
        if (tasten.has("ArrowUp") || tasten.has("w")) vy -= 1;
        if (tasten.has("ArrowDown") || tasten.has("s")) vy += 1;
        if (vx || vy) {
          const n = Math.hypot(vx, vy);
          av.x += (vx / n) * tempo;
          av.y += (vy / n) * tempo;
          ziel = null;
        } else if (ziel) {
          const dx = ziel.x - av.x, dy = ziel.y - av.y;
          const d = Math.hypot(dx, dy);
          if (d < 8) {
            const gId = ziel.gebaeudeId;
            ziel = null;
            if (gId) {
              const g = welt.gebaeude.find((x) => x.id === gId);
              if (g) betreten(g);
            }
          } else {
            av.x += (dx / d) * Math.min(tempo, d);
            av.y += (dy / d) * Math.min(tempo, d);
          }
        }
        av.x = Math.max(40, Math.min(welt.breite - 40, av.x));
        av.y = Math.max(40, Math.min(welt.hoehe - 40, av.y));
      }
      // Kamera folgt weich (zeitbasiert); #459: unter reduced-motion ohne
      // Schwenk-Drift — sie springt direkt ans Ziel (Bewegung nur bei Eingabe).
      const glatt = reduce ? 1 : glaettung(dt, 0.9);
      cam.x += (av.x - w / 2 - cam.x) * glatt;
      cam.y += (av.y - h / 2 - cam.y) * glatt;
      cam.x = Math.max(0, Math.min(welt.breite - w, cam.x));
      cam.y = Math.max(0, Math.min(welt.hoehe - h, cam.y));
      // Nähe-Prompt
      const g = naechstesGebaeude();
      if ((g?.id ?? null) !== naheId) {
        naheId = g?.id ?? null;
        setNahe(g);
      }
      zeichne(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    /* ---------- Eingaben ---------- */
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "a", "d", "w", "s"].includes(e.key)) {
        tasten.add(e.key);
        e.preventDefault();
      }
      if (e.key === "Enter" && !offenRef.current) {
        const g = naechstesGebaeude();
        if (g) betreten(g);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => tasten.delete(e.key);
    const onClick = (e: MouseEvent) => {
      if (offenRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const wx = e.clientX - rect.left + cam.x;
      const wy = e.clientY - rect.top + cam.y;
      // Klick auf Gebäude? → hinlaufen und automatisch betreten
      let getroffen: RealmGebaeude | null = null;
      for (const g of welt.gebaeude) {
        if (Math.abs(wx - g.x) < g.breite / 2 + 14 && wy > g.y - g.hoehe - 26 && wy < g.y + 20) getroffen = g;
      }
      // Klick auf Bewohner?
      for (const b of welt.bewohner) {
        if (Math.hypot(wx - b.x, wy - b.y) < 22) {
          setNpc(b);
          return;
        }
      }
      if (getroffen) ziel = { x: getroffen.x, y: getroffen.y + 40, gebaeudeId: getroffen.id };
      else ziel = { x: wx, y: wy };
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("click", onClick);

    // Position periodisch + beim Verlassen sichern
    const sicherung = window.setInterval(() => {
      if (Math.abs(av.x - gespeichertX) + Math.abs(av.y - gespeichertY) > 20) {
        gespeichertX = av.x;
        gespeichertY = av.y;
        update(setzeAvatar(av.x, av.y));
      }
    }, 4000);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("click", onClick);
      window.clearInterval(sicherung);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [welt, reduce]);

  /* ---------- CEO-Daten (für den Turm) ---------- */
  const home = offen?.id === "ceo:turm" ? computeHome(db) : null;
  const heute = iso(new Date());
  const offeneQuests = welt.quests.filter((q) => !istEingesammelt(db, heute, q.id));

  const questEinsammeln = (m: Mission) => {
    update(sammleEin(m));
    showToast(`🏆 Quest „${m.titel}" abgeschlossen: +${m.xp} XP!`);
  };

  return (
    <div className="wow-view">
      <section className="wow-hero wow-scene" style={{ marginBottom: 12 }}>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "var(--red-gold-ink)" }}>🏙 RED REALM · DEIN OS ALS WELT</p>
          <h1 style={{ margin: 0 }}>Betritt dein System</h1>
          <p style={{ margin: "6px 0 0" }}>
            {welt.distrikte.length} Distrikte · {welt.gebaeude.length} Gebäude aus deinen echten Daten ·
            {" "}{welt.bewohner.length} Bewohner · {offeneQuests.filter((q) => q.erfuellt).length} Quests bereit.
            Laufen: Pfeile/WASD oder tippen — ⏎ betritt das nächste Gebäude.
          </p>
          {/* 🧭 Erkundungs-Fortschritt (Denkfabrik): wie viel der Welt du schon besucht hast. */}
          {(() => {
            const f = realmFortschritt(db);
            return f.gesamt ? (
              <p style={{ margin: "6px 0 0", fontSize: 12.5, opacity: 0.72 }} data-e2e="realm-fortschritt">
                🧭 {f.besucht}/{f.gesamt} Gebäude erkundet ({f.prozent} %)
              </p>
            ) : null;
          })()}
        </div>
      </section>

      <div ref={wrapRef} style={{ position: "relative", borderRadius: 16, overflow: "hidden" }}>
        <canvas ref={canvasRef} data-realm="1" role="img" aria-label="RED Realm — begehbare Welt deines Betriebssystems. Bewegung mit WASD oder Pfeiltasten."
          style={{ width: "100%", display: "block", touchAction: "none" }} />

        {/* HUD oben: Skins + Quests */}
        <div style={{ position: "absolute", top: 10, left: 12, right: 12, zIndex: 3, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {REALM_SKINS.map((s) => (
            <button key={s.id} className="wow-chip" aria-pressed={skin === s.id}
              onClick={() => skinWechseln(s.id)}
              style={{ fontSize: 12, ...(skin === s.id ? { outline: "2px solid #e8b339" } : {}) }}>
              {s.ico} {s.label}
            </button>
          ))}
          {/* 500er #235: Tag/Nacht-Umschalter */}
          {([["auto", "🕐"], ["tag", "☀️"], ["nacht", "🌙"]] as const).map(([m, ico]) => (
            <button key={m} className="wow-chip" aria-pressed={zeitModus === m} data-e2e={`realm-zeit-${m}`}
              title={m === "auto" ? "Tag/Nacht folgt der Uhrzeit" : `Immer ${m === "tag" ? "Tag" : "Nacht"}`}
              aria-label={m === "auto" ? "Tag/Nacht folgt der Uhrzeit" : `Immer ${m === "tag" ? "Tag" : "Nacht"}`}
              onClick={() => zeitWechseln(m)}
              style={{ fontSize: 12, ...(zeitModus === m ? { outline: "2px solid #e8b339" } : {}) }}>
              {ico}
            </button>
          ))}
          {/* 500er #234: Minikarte an/aus */}
          <button className="wow-chip" aria-pressed={minimapAn} data-e2e="realm-minimap"
            title="Minikarte (Distrikte + deine Position) ein-/ausblenden"
            aria-label="Minikarte ein- oder ausblenden"
            onClick={minimapWechseln}
            style={{ fontSize: 12, ...(minimapAn ? { outline: "2px solid #e8b339" } : {}) }}>
            🗺
          </button>
          <span style={{ flex: 1 }} />
          {/* neu #30: Uhrzeit-Anzeige (Tag/Nacht-Kontext) */}
          {(() => {
            const st = new Date().getHours();
            const phase = zeitModus === "nacht" || skin === "nacht" ? "🌙 Nacht"
              : zeitModus === "tag" ? "☀️ Tag"
              : st >= 21 || st < 6 ? "🌙 Nacht" : st >= 18 || st < 8 ? "🌆 Dämmerung" : "☀️ Tag";
            return (
              <span className="wow-chip" data-e2e="realm-uhr" style={{ fontSize: 12, cursor: "default", opacity: 0.85 }}>
                {phase} · {String(st).padStart(2, "0")}:{String(new Date().getMinutes()).padStart(2, "0")}
              </span>
            );
          })()}
          <button className="wow-chip" aria-pressed={questsOffen}
            onClick={() => { setQuestsOffen((v) => !v); setOffen(null); setNpc(null); }}
            style={{ fontSize: 12, fontWeight: 600 }}>
            ⚔️ Quests ({welt.quests.filter((q) => q.erfuellt && !istEingesammelt(db, heute, q.id)).length} bereit)
          </button>
        </div>

        {/* Nähe-Prompt */}
        {nahe && !offen && !questsOffen && !npc && (
          <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", zIndex: 3 }}>
            <button className="wow-card" onClick={() => steuerRef.current?.betreten()}
              style={{ padding: "10px 18px", cursor: "pointer", fontWeight: 600 }}>
              ⏎ {nahe.ico} {nahe.name} betreten
            </button>
          </div>
        )}

        {/* Innenraum-Panel */}
        {offen && (
          <div className="wow-card" style={{ position: "absolute", top: 54, right: 12, zIndex: 4, width: 320, maxHeight: "75%", overflowY: "auto", padding: 16 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <h3 style={{ margin: 0, flex: 1 }}>{offen.ico} {offen.name}</h3>
              <button onClick={() => setOffen(null)} style={{ fontSize: 12 }} aria-label="Schließen" title="Schließen">✕</button>
            </div>
            <p style={{ fontSize: 12.5, opacity: 0.75, margin: "6px 0 10px" }}>{offen.beschreibung}</p>
            {offen.id === "ceo:turm" && home ? (
              <div style={{ display: "grid", gap: 6 }}>
                <div style={{ fontSize: 11, letterSpacing: "0.1em", opacity: 0.6 }}>👑 DER CEO SAGT — HEUTE ZÄHLT:</div>
                {home.hausaufgaben.slice(0, 3).map((x) => (
                  <div key={x.id} style={{ fontSize: 13 }}>📚 {x.titel} ({x.fachName}){x.ueberfaellig ? " ⚠️ überfällig" : ""}</div>
                ))}
                {offeneQuests.slice(0, 3).map((q) => (
                  <div key={q.id} style={{ fontSize: 13 }}>{q.ico} {q.titel} {q.erfuellt ? "✅" : `(${q.fortschritt}/${q.ziel})`}</div>
                ))}
                {home.hausaufgaben.length === 0 && offeneQuests.length === 0 && (
                  <div style={{ fontSize: 13 }}>✨ Alles im grünen Bereich — bau an deiner Welt weiter.</div>
                )}
                <button onClick={() => onNavigate("council")} style={{ marginTop: 8, fontWeight: 600 }}>👑 Zur Kommandozentrale</button>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 4 }}>
                {offen.inhalte.map((i, idx) => (
                  <button key={idx} onClick={() => onNavigate(i.tab)}
                    style={{ textAlign: "left", fontSize: 13, padding: "7px 10px" }}>
                    {i.titel}{i.sub ? <span style={{ opacity: 0.55 }}> · {i.sub}</span> : null}
                  </button>
                ))}
                <button onClick={() => onNavigate(offen.tab)} style={{ marginTop: 8, fontWeight: 600 }}>
                  → Bereich öffnen
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quest-Log */}
        {questsOffen && (
          <div className="wow-card" style={{ position: "absolute", top: 54, right: 12, zIndex: 4, width: 320, maxHeight: "75%", overflowY: "auto", padding: 16 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <h3 style={{ margin: 0, flex: 1 }}>⚔️ Quest-Log</h3>
              <button onClick={() => setQuestsOffen(false)} style={{ fontSize: 12 }} aria-label="Schließen" title="Schließen">✕</button>
            </div>
            <p style={{ fontSize: 11.5, opacity: 0.6, margin: "4px 0 10px" }}>Echte Tages-Missionen — Einsammeln gibt echtes XP.</p>
            <div style={{ display: "grid", gap: 8 }}>
              {welt.quests.map((q) => {
                const geholt = istEingesammelt(db, heute, q.id);
                return (
                  <div key={q.id} style={{ padding: 10, borderRadius: 10, background: "var(--panel-2)" }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{q.ico} {q.titel}</div>
                    <div style={{ fontSize: 11.5, opacity: 0.65 }}>{q.detail}</div>
                    {geholt ? (
                      <div style={{ fontSize: 11.5, color: "var(--red-ink-gut)", marginTop: 4 }}>✅ abgeschlossen (+{q.xp} XP)</div>
                    ) : q.erfuellt ? (
                      <button onClick={() => questEinsammeln(q)} style={{ marginTop: 6, fontSize: 12, fontWeight: 600, borderColor: "#e8b339" }}>
                        🏆 Einsammeln (+{q.xp} XP)
                      </button>
                    ) : (
                      <div style={{ fontSize: 11.5, opacity: 0.5, marginTop: 4 }}>{q.fortschritt}/{q.ziel}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bewohner-Panel */}
        {npc && (
          <div className="wow-card" style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", zIndex: 4, width: 300, padding: 14 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ fontSize: 26 }}>{npc.emoji}</span>
              <div style={{ flex: 1 }}>
                <strong style={{ color: npc.farbe }}>{npc.name}</strong>
                <div style={{ fontSize: 11.5, opacity: 0.7 }}>{npc.rolle.slice(0, 80)}…</div>
              </div>
              <button onClick={() => setNpc(null)} style={{ fontSize: 12 }} aria-label="Schließen" title="Schließen">✕</button>
            </div>
            <button onClick={() => onNavigate(npc.agentId === "reber" ? "lexis" : "redai")}
              style={{ marginTop: 10, width: "100%", fontWeight: 600 }}>
              💬 Mit {npc.name} sprechen
            </button>
          </div>
        )}
      </div>

      <p style={{ fontSize: 12, opacity: 0.55, marginTop: 10 }}>
        🏙 Realm ist eine Ansicht deines Systems: Gebäude wachsen mit deinen Daten, Quests sind
        echte Missionen, Bewohner sind deine Agenten. Klassische Ansicht? Einfach die Sidebar nutzen —
        gleiche Daten, zwei Welten. Roadmap: docs/RED_REALM.md.
      </p>
    </div>
  );
}
