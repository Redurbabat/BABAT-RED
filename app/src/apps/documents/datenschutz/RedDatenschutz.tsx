import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Toggle } from "../../../components/wow/WowBits";
import { leseConsent, setzeConsent, DATENKLASSEN, type ConsentStand, type Schutzklasse } from "./services/ConsentService";
import { DATENQUELLEN } from "../../../data/datenquellen";
import { DatenKontrolle } from "../datenkontrolle/DatenKontrolle";
import "./RedDatenschutz.css";

/* ============================================================
 * 🔐 RED Datenschutz-Center — „Consent by default" (aus RED-Max-PDF).
 * Zeigt je Datenklasse die Schutzstufe und steuert externen KI-Zugriff.
 * Tresor/Tagebuch/Intima bleiben immer privat (kein Schalter).
 * ============================================================ */

const AKZENT = "#34d399";

const KLASSE_LABEL: Record<Schutzklasse, string> = { privat: "KI-Zugriff gesperrt", optin: "Freigabe steuerbar", lokal: "lokal" };

export function RedDatenschutz({ showToast }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const c = useMemo(() => leseConsent(db), [db]);

  const schalter: { key: keyof ConsentStand; label: string; hinweis: string }[] = [
    { key: "aiExtern", label: "Externe KI erlauben", hinweis: "Master-Schalter für den eingebauten Cloud-KI-Adapter. Bisherige Voreinstellung: an. Andere Übertragungen, z. B. PDF-Sidecars, werden separat gesteuert." },
    { key: "health", label: "Gesundheitsdaten an KI freigeben", hinweis: "Sensible Daten. Standard: aus; für externe KI gilt zusätzlich der Master-Schalter." },
    { key: "finanzen", label: "Finanzdaten für KI-Funktionen freigeben", hinweis: "Aus Rückwärtskompatibilität standardmässig an (CEO-Briefing). Abschaltbar; für externe KI gilt zusätzlich der Master-Schalter." },
    { key: "analytics", label: "Anonyme Nutzungsstatistik", hinweis: "Bisherige Voreinstellung: aus. Dieser Schalter ist nicht die Steuerung für Cloud-Backups oder Sidecars." },
  ];

  return (
    <div className="red-privacy">
      <AuroraBackground accent={AKZENT} />
      <div className="red-privacy-content">
        <div className="red-privacy-intro">
          <h1>🔐 RED Datenschutz</h1>
          <p className="red-privacy-description">Hier steuerst du Einwilligungen für KI-Funktionen. Backups, lokale Exporte und verbundene Sidecars haben eigene Datenwege.</p>
        </div>

        {/* Unterschiedliche Datenwege haben unterschiedliche Freigaben. */}
        <section className="wow-card red-privacy-panel" aria-labelledby="red-privacy-dataflows-title">
          <h2 id="red-privacy-dataflows-title" className="red-privacy-panel-title">Was kann Daten übertragen?</h2>
          <ul className="red-privacy-dataflows">
            <li><strong>Komplett-Backup (JSON)</strong> Du kannst eine lokale Datei herunterladen. Sie kann persönliche Daten enthalten und muss von dir sicher aufbewahrt werden.</li>
            <li><strong>Cloud-Backup</strong> Falls eingerichtet, werden Sicherungsdaten an den konfigurierten Cloud-Dienst übertragen. Das ist unabhängig vom KI-Schalter.</li>
            <li><strong>Cloud-KI</strong> Bei Verwendung eines externen KI-Anbieters werden Anfragen an diesen Anbieter gesendet. Der KI-Master-Schalter steuert den eingebauten Cloud-KI-Adapter.</li>
            <li><strong>PDF- und andere Sidecars</strong> Beim Ausführen werden ausgewählte Daten an die jeweilige konfigurierte Dienstadresse gesendet. Diese kann auch ausserhalb deines Geräts liegen.</li>
          </ul>
          <p className="red-privacy-note">Tresor, Tagebuch und RED Intima sind für die automatische KI-Freigabe gesperrt. Ein manueller Datenexport oder selbst eingefügter Inhalt ist davon getrennt.</p>
        </section>

        {/* Consent-Schalter */}
        <section className="wow-card red-privacy-panel" aria-labelledby="red-privacy-consent-title">
          <h2 id="red-privacy-consent-title" className="red-privacy-panel-title">Einwilligungen</h2>
          <div className="red-privacy-consent-list">
            {schalter.map((s) => (
              <div key={s.key} className="red-privacy-consent-row">
                <div className="red-privacy-consent-copy">
                  <strong>{s.label}</strong>
                  <p>{s.hinweis}</p>
                </div>
                <Toggle label={s.label} on={c[s.key]} onChange={(v) => { update(setzeConsent(s.key, v)); showToast(v ? "Erlaubt" : "Deaktiviert"); }} />
              </div>
            ))}
          </div>
        </section>

        {/* Schutzklassen-Übersicht */}
        <section className="wow-card red-privacy-panel" aria-labelledby="red-privacy-classes-title">
          <h2 id="red-privacy-classes-title" className="red-privacy-panel-title">Datenklassen und Schutzstufen</h2>
          <div className="red-privacy-class-list">
            {DATENKLASSEN.map((d) => (
              <div key={d.id} className="red-privacy-class-row">
                <span className="red-privacy-class-icon" aria-hidden="true">{d.icon}</span>
                <div className="red-privacy-class-copy">
                  <strong>{d.name}</strong>
                  <p>{d.hinweis}</p>
                </div>
                <span className="red-privacy-class-label">{KLASSE_LABEL[d.klasse]}</span>
              </div>
            ))}
          </div>
          <p className="red-privacy-note">Für Gesundheitsdaten ist die KI-Freigabe standardmässig aus. Andere Freigaben können aus Gründen der Rückwärtskompatibilität bereits aktiv sein.</p>
        </section>

        {/* Datenquellen & Lizenzen (ARCH-license-registry) */}
        <section className="wow-card red-privacy-panel" aria-labelledby="red-privacy-sources-title">
          <h2 id="red-privacy-sources-title" className="red-privacy-panel-title">Datenquellen und Lizenzen</h2>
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
        </section>

        {/* 💾 Volle Datenkontrolle — Export/Import */}
        <DatenKontrolle showToast={showToast} />
      </div>
    </div>
  );
}
