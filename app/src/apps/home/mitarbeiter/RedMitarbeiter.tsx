import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import { iso } from "../../../utils/date";
import type { TabId } from "../../../app/redOsSpaces";
import type { Entdeckung } from "../discover/services/entdeckungTypes";
import { sichtbareEntdeckungen } from "../discover/services/DiscoverService";
import { lese as leseCountdowns } from "../countdowns/services/CountdownService";
import { lese as leseArbeitszeit } from "../../projects/arbeitszeit/services/ArbeitszeitService";
import { lese as leseGeschenke } from "../geschenke/services/GeschenkService";
import { lese as leseWatchlist } from "../watchlist/services/WatchlistService";
import { feiertage } from "../feiertage/services/FeiertageService";
import {
  countdownSignale, arbeitszeitSignal, geschenkeSignal, watchlistSignal,
  feiertagSignal, sortiereLage, begruessung,
} from "./services/MitarbeiterService";

/* ============================================================
 * 🤝 RED Mitarbeiter (neuer Bereich, home-Domäne).
 * RED als mitdenkender Kollege: verbindet die BESTEHENDE Insight-
 * Engine (sichtbareEntdeckungen) mit Signalen aus den NEUEN Bereichen
 * (Countdowns, Arbeitszeit, Geschenke, Watchlist, Feiertage) zu einem
 * priorisierten Briefing mit Ein-Klick-Sprung. Rein abgeleitet, lokal.
 * ============================================================ */

const AKZENT = "#c9a76a";

export function RedMitarbeiter({ onNavigate }: { onNavigate?: (tab: TabId) => void }) {
  const [db] = useDB();
  const jetzt = new Date();
  const heute = iso(jetzt);
  const jahr = jetzt.getFullYear();

  // Bestehende Intelligenz + neue Bereichs-Signale zusammenführen (rein abgeleitet).
  const neu: Entdeckung[] = [...countdownSignale(leseCountdowns(), heute)];
  const az = arbeitszeitSignal(leseArbeitszeit(), 8.4); if (az) neu.push(az);
  const g = geschenkeSignal(leseGeschenke()); if (g) neu.push(g);
  const w = watchlistSignal(leseWatchlist()); if (w) neu.push(w);
  const f = feiertagSignal([...feiertage(jahr), ...feiertage(jahr + 1)], heute); if (f) neu.push(f);

  const lage = sortiereLage([...sichtbareEntdeckungen(db, heute), ...neu]);
  const dringend = lage.filter((e) => e.prio <= 2);
  const imBlick = lage.filter((e) => e.prio > 2);

  const springe = (tab: TabId) => { if (onNavigate) onNavigate(tab); else window.location.hash = tab; };

  const Zeile = (e: Entdeckung, i: number) => (
    <button key={`${e.zielTab}-${e.titel}-${i}`} onClick={() => springe(e.zielTab)} aria-label={`${e.titel} — öffnen`}
      className="wow-card" style={{ width: "100%", textAlign: "left", padding: 12, marginBottom: 8, cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start", border: "1px solid rgba(255,255,255,.08)" }}>
      <span style={{ fontSize: 22, lineHeight: 1.2 }} aria-hidden>{e.icon}</span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{ display: "block", fontWeight: 700 }}>{e.titel}</span>
        {e.detail && <span style={{ display: "block", fontSize: 12.5, opacity: 0.7 }}>{e.detail}</span>}
      </span>
      <span style={{ fontSize: 12, opacity: 0.4, alignSelf: "center" }}>›</span>
    </button>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 720, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🤝 RED Mitarbeiter</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Dein mitdenkender Kollege — RED schaut über alle Bereiche und sagt dir, worauf es heute ankommt.</div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 2 }}>{begruessung(jetzt.getHours())}</div>
          <div style={{ fontSize: 13, opacity: 0.75 }}>
            {lage.length === 0
              ? "Alles im grünen Bereich — nichts Dringendes. 👍"
              : `Ich habe ${lage.length} ${lage.length === 1 ? "Sache" : "Dinge"} für dich im Blick${dringend.length ? `, davon ${dringend.length} dringend` : ""}.`}
          </div>
        </div>

        <div role="status" aria-live="polite">
          {dringend.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.4, textTransform: "uppercase", opacity: 0.7, marginBottom: 8, color: "#b5675f" }}>⚡ Jetzt dran</div>
              {dringend.map(Zeile)}
            </div>
          )}
          {imBlick.length > 0 && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.4, textTransform: "uppercase", opacity: 0.7, marginBottom: 8 }}>👀 Im Blick</div>
              {imBlick.map(Zeile)}
            </div>
          )}
        </div>

        <div style={{ fontSize: 11, opacity: 0.5, marginTop: 14 }}>RED wertet nur deine lokalen Daten aus — Tagebuch, Tresor und Intima bleiben außen vor.</div>
      </div>
    </div>
  );
}
