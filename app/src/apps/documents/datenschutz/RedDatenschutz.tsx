import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Toggle } from "../../../components/wow/WowBits";
import { leseConsent, setzeConsent, DATENKLASSEN, type ConsentStand, type Schutzklasse } from "./services/ConsentService";
import { DATENQUELLEN } from "../../../data/datenquellen";
import { DatenKontrolle } from "../datenkontrolle/DatenKontrolle";

/* ============================================================
 * 🔐 RED Datenschutz-Center — „Consent by default" (aus RED-Max-PDF).
 * Zeigt je Datenklasse die Schutzstufe und steuert externen KI-Zugriff.
 * Tresor/Tagebuch/Intima bleiben immer privat (kein Schalter).
 * ============================================================ */

const AKZENT = "#34d399";

const KLASSE_LABEL: Record<Schutzklasse, string> = { privat: "privat · KI-tabu", optin: "Opt-in nötig", lokal: "lokal" };
const KLASSE_FARBE: Record<Schutzklasse, string> = { privat: "#ff9b92", optin: "#f2c866", lokal: "#74d58b" };

export function RedDatenschutz({ showToast }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const c = useMemo(() => leseConsent(db), [db]);

  const schalter: { key: keyof ConsentStand; label: string; hinweis: string }[] = [
    { key: "aiExtern", label: "Externe KI erlauben", hinweis: "Master-Schalter: Ist er aus, verlässt gar nichts das Gerät für eine externe KI." },
    { key: "health", label: "Gesundheit an KI (Opt-in)", hinweis: "Besondere Kategorie (FADP/Art. 9). Standard: aus." },
    { key: "finanzen", label: "Finanzen an KI (Opt-in)", hinweis: "Sensibel. Standard: an — jederzeit abschaltbar." },
    { key: "analytics", label: "Anonyme Nutzungsstatistik", hinweis: "Standard: aus. Keine Weitergabe, keine Werbung." },
  ];

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔐 RED Datenschutz</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Consent by default — du entscheidest, was das Gerät je verlässt. FADP/GDPR-orientiert.
          </div>
        </div>

        {/* Was verlässt je das Gerät? */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>🛡 Was verlässt je das Gerät?</div>
          <div style={{ fontSize: 13.5, opacity: 0.8, lineHeight: 1.6 }}>
            <strong>Nur</strong> beim Cloud-Backup — und dann ausschließlich als <strong>Ende-zu-Ende-Chiffrat</strong>
            (die Cloud sieht nur Datensalat). <strong>Passwort-Tresor, Tagebuch und RED Intima gehen NIE</strong> an
            eine KI und nie in den Klartext-/KI-Export. Krypto (PBKDF2 · AES-GCM) wird nie abgeschwächt.
          </div>
        </div>

        {/* Consent-Schalter */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>⚙️ Einwilligungen</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {schalter.map((s) => (
              <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{s.label}</div>
                  <div style={{ fontSize: 11.5, opacity: 0.6 }}>{s.hinweis}</div>
                </div>
                <Toggle label={s.label} on={c[s.key]} onChange={(v) => { update(setzeConsent(s.key, v)); showToast(v ? "Erlaubt" : "Deaktiviert"); }} />
              </div>
            ))}
          </div>
        </div>

        {/* Schutzklassen-Übersicht */}
        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>🗂 Datenklassen & Schutzstufe</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {DATENKLASSEN.map((d) => (
              <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid var(--border-c)", paddingBottom: 8 }}>
                <span style={{ fontSize: 18, width: 26, textAlign: "center" }}>{d.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{d.name}</div>
                  <div style={{ fontSize: 11.5, opacity: 0.6 }}>{d.hinweis}</div>
                </div>
                <span className="wow-chip" style={{ fontSize: 10.5, color: KLASSE_FARBE[d.klasse], borderColor: KLASSE_FARBE[d.klasse], whiteSpace: "nowrap" }}>
                  {KLASSE_LABEL[d.klasse]}
                </span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, marginTop: 10 }}>
            Gesundheit & Intima sind besondere Kategorien (FADP/GDPR Art. 9) und genießen die höchste Schutzklasse.
          </div>
        </div>

        {/* Datenquellen & Lizenzen (ARCH-license-registry) */}
        <div className="wow-card" style={{ padding: 16, marginTop: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>📜 Datenquellen & Lizenzen</div>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 10 }}>
            Offene Fremddaten, die BABAT RED nutzt — mit Lizenz und Namensnennung.
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {DATENQUELLEN.map((q) => (
              <div key={q.name} style={{ borderBottom: "1px solid var(--border-c)", paddingBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>{q.name}</span>
                  <span className="wow-chip" style={{ fontSize: 10 }}>{q.lizenz}</span>
                </div>
                <div style={{ fontSize: 11.5, opacity: 0.65, marginTop: 2 }}>
                  {q.attribution} · verwendet in {q.verwendetIn}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 💾 Volle Datenkontrolle — Export/Import */}
        <DatenKontrolle showToast={showToast} />
      </div>
    </div>
  );
}
