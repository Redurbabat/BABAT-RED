import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseMusic } from "../services/MusicService";
import { baueDjMix } from "../services/DjService";
import { listeTitel } from "../services/LokalAudio";
import { spieleQueue } from "../services/PlayerEngine";

/* ============================================================
 * 🤖 Lokaler DJ (MEGA-500 K11) — baut einen ERKLÄRBAREN Mix aus der eigenen
 * Bibliothek: 👍 zuerst (vergessene Favoriten nach vorn), 👎 fliegt raus,
 * Rest gemischt (#256/#257/#262/#265/#270). Keine Cloud, keine KI-Pflicht.
 * ============================================================ */
export function DjPanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [db] = useDB();
  const [begruendung, setBegruendung] = useState<string[]>([]);

  const bauen = async () => {
    const titel = await listeTitel();
    if (titel.length < 2) { showToast("Mindestens 2 Titel in der Bibliothek nötig"); return; }
    const m = leseMusic(db);
    const erg = baueDjMix(
      titel.map((t) => ({ id: t.id, titel: t.name })),
      m.daumen ?? {},
      (m.hoerVerlauf ?? []).map((v) => ({ titel: v.titel, zeit: v.zeit })),
    );
    if (!erg.mix.length) { showToast("Alles mit 👎 markiert — nichts übrig 😅"); return; }
    spieleQueue(erg.mix.map((t) => ({ id: t.id, titel: t.titel })));
    setBegruendung(erg.begruendung);
    showToast(`🤖 DJ-Mix: ${erg.mix.length} Titel`);
  };

  return (
    <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="dj-panel">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <b style={{ fontSize: 12.5 }}>🤖 Lokaler DJ</b>
        <span style={{ fontSize: 10.5, opacity: 0.55 }}>erklärbare Regeln statt Blackbox — 👍/👎 am Player füttern ihn</span>
        <button className="wow-btn" style={{ fontSize: 11, marginLeft: "auto" }} data-e2e="dj-bauen" onClick={() => void bauen()}>
          ▶ DJ-Mix bauen
        </button>
      </div>
      {begruendung.length > 0 && (
        <div style={{ fontSize: 10.5, opacity: 0.75, marginTop: 6 }} data-e2e="dj-begruendung">
          <b style={{ color: akzent }}>Warum so:</b> {begruendung.join(" · ")}
        </div>
      )}
    </div>
  );
}
