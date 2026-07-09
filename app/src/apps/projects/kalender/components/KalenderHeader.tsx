import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { ladeIcsHerunter } from "../../../../utils/portabel";
import type { KalenderEvent } from "../../../../database/schema";
import type { Jahreszeit } from "../services/SeasonService";
import type { Mondphase } from "../services/SeasonService";

interface KalenderHeaderProps {
  jahreszeit: Jahreszeit;
  mond: Mondphase;
  kalender: KalenderEvent[];
  showToast: (msg: string) => void;
}

const JAHRESZEIT_EMOJI: Record<Jahreszeit, string> = {
  Frühling: "🌸",
  Sommer: "☀️",
  Herbst: "🍂",
  Winter: "❄️",
};

export function KalenderHeader({ jahreszeit, mond, kalender, showToast }: KalenderHeaderProps) {
  return (
    <>
      <AuroraBackground accent="#38bdf8" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Projects</p>
          <h1 style={{ margin: 0 }}>📅 Kalender</h1>
          <p style={{ fontSize: 12, opacity: 0.7, margin: "4px 0 0" }}>
            {JAHRESZEIT_EMOJI[jahreszeit]} {jahreszeit} · {mond.emoji} {mond.label}
          </p>
          <button
            aria-label="Als .ics exportieren"
            onClick={() => {
              if (!kalender.length) {
                showToast("Keine Termine zum Exportieren.");
                return;
              }
              ladeIcsHerunter("babat-red-kalender.ics", kalender);
              showToast(`${kalender.length} Termine als .ics exportiert 📅`);
            }}
            style={{ fontSize: 12 }}
          >
            ⬇️ .ics
          </button>
        </div>
      </section>
    </>
  );
}
