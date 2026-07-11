/* ============================================================
 * 📊 Monats-Wrapped (MEGA-500 K13 #314/#316/#317) — REIN abgeleitet aus
 * redOs.music (fokusMinuten/klangNutzung/hoerVerlauf). Kein neuer Speicher,
 * alles lokal (#324). Reine Funktionen, unit-testbar.
 * ============================================================ */
import type { MusicState } from "../../../../database/schema";

export interface Wrapped {
  monatLabel: string; // z. B. „Juli 2026"
  minuten: number;
  aktiveTage: number;
  vormonatMinuten: number; // #317: Vergleich
  topKlang: string | null; // Klang-Id
  topTitel: string | null;
  quellen: { klangwelten: number; lokal: number; youtube: number };
}

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function monatsMinuten(fokusMinuten: Record<string, number>, jahr: number, monat0: number): { minuten: number; tage: number } {
  const praefix = `${jahr}-${String(monat0 + 1).padStart(2, "0")}-`;
  let minuten = 0, tage = 0;
  for (const [datum, min] of Object.entries(fokusMinuten)) {
    if (!datum.startsWith(praefix)) continue;
    minuten += min;
    if (min > 0) tage++;
  }
  return { minuten, tage };
}

/** Wrapped für den Monat von `heute` (Datum wird hereingereicht — testbar). */
export function baueWrapped(m: MusicState, heute: Date): Wrapped {
  const jahr = heute.getFullYear();
  const monat0 = heute.getMonth();
  const dieser = monatsMinuten(m.fokusMinuten ?? {}, jahr, monat0);
  const vor = monatsMinuten(m.fokusMinuten ?? {}, monat0 === 0 ? jahr - 1 : jahr, monat0 === 0 ? 11 : monat0 - 1);

  const topKlang = Object.entries(m.klangNutzung ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const titelZaehler = new Map<string, number>();
  (m.hoerVerlauf ?? []).forEach((v) => titelZaehler.set(v.titel, (titelZaehler.get(v.titel) ?? 0) + 1));
  const topTitel = [...titelZaehler.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const v = m.hoerVerlauf ?? [];
  return {
    monatLabel: `${MONATE[monat0]} ${jahr}`,
    minuten: dieser.minuten,
    aktiveTage: dieser.tage,
    vormonatMinuten: vor.minuten,
    topKlang,
    topTitel,
    quellen: {
      klangwelten: Object.values(m.klangNutzung ?? {}).reduce((s, n) => s + n, 0),
      lokal: v.filter((x) => x.quelle === "lokal").length,
      youtube: v.filter((x) => x.quelle === "youtube").length,
    },
  };
}

/** #316: Wrapped als teilbares PNG (Canvas → Blob). Kein Upload — nur Download. */
export function zeichneWrappedBild(w: Wrapped, akzent: string, klangName: string | null): Promise<Blob | null> {
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 1000;
  const g = c.getContext("2d");
  if (!g) return Promise.resolve(null);
  // Hintergrund mit sanftem Verlauf
  const grad = g.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, "#0a0c14");
  grad.addColorStop(1, "#131022");
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = akzent;
  g.globalAlpha = 0.12;
  g.beginPath(); g.arc(660, 160, 220, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(120, 880, 180, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;

  g.textAlign = "left";
  g.fillStyle = "rgba(255,255,255,.92)";
  g.font = "700 44px system-ui, sans-serif";
  g.fillText("🎵 RED Musik Wrapped", 60, 110);
  g.fillStyle = akzent;
  g.font = "600 30px system-ui, sans-serif";
  g.fillText(w.monatLabel, 60, 160);

  const zeile = (y: number, label: string, wert: string) => {
    g.fillStyle = "rgba(255,255,255,.55)";
    g.font = "500 24px system-ui, sans-serif";
    g.fillText(label, 60, y);
    g.fillStyle = "rgba(255,255,255,.95)";
    g.font = "700 40px system-ui, sans-serif";
    g.fillText(wert.slice(0, 34), 60, y + 48);
  };
  zeile(260, "Minuten Musik & Fokus", `${w.minuten} Min`);
  zeile(390, "Aktive Tage", `${w.aktiveTage}`);
  zeile(520, "Lieblings-Klangwelt", klangName ?? "—");
  zeile(650, "Top-Titel", w.topTitel ?? "—");
  zeile(780, "Quellen (Starts)", `🎧 ${w.quellen.klangwelten} · 📚 ${w.quellen.lokal} · ▶ ${w.quellen.youtube}`);

  const diff = w.minuten - w.vormonatMinuten;
  g.fillStyle = akzent;
  g.font = "600 26px system-ui, sans-serif";
  g.fillText(diff >= 0 ? `▲ ${diff} Min mehr als im Vormonat` : `▼ ${-diff} Min weniger als im Vormonat`, 60, 900);

  g.fillStyle = "rgba(255,255,255,.35)";
  g.font = "500 20px system-ui, sans-serif";
  g.fillText("BABAT RED — alles lokal, keine Telemetrie", 60, 956);

  return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
}
