import { useCallback, useEffect, useMemo, useState } from "react";
import { Laptop, Link2, Monitor, ShieldOff, Smartphone, Tablet, X } from "lucide-react";
import { DeviceRegistry, type GeraeteSicht } from "../../../kernel/devices/DeviceRegistry";
import { DevicePairing } from "../../../kernel/devices/DevicePairing";
import type { DeviceKind, DevicePairingRecord } from "../../../kernel/database/models/devices";
import { RedJarvisDevices } from "../../../app/shell/RedJarvisDevices";
import "./RedGeraete.css";

/* ============================================================
 * 🖥️ Device Center (Master-Auftrag §19)
 *
 * Die Gerätekontrolle wohnt in den EINSTELLUNGEN, nicht in JARVIS
 * (Nutzer-Entscheidung 2026-09-13). Hier stehen beide Hälften an
 * EINER Stelle:
 *
 *   · oben  — wer dazugehört: Liste, Kopplung, Widerruf, Zustand
 *   · unten — was geteilt wird: Dateien und Bildschirm, jedes Mal
 *             von Hand ausgewählt
 *
 * Die untere Hälfte ist die bestehende Freigabe-Fläche. Sie wurde
 * nicht neu gebaut und nicht verändert — sie ist hierher gezogen,
 * damit es für Geräte genau eine Tür gibt statt zwei.
 * ============================================================ */

const SYMBOL: Record<DeviceKind, typeof Laptop> = {
  laptop: Laptop,
  desktop: Monitor,
  telefon: Smartphone,
  tablet: Tablet,
  unbekannt: Monitor,
};

function zeitAbstand(iso: string | undefined): string {
  if (!iso) return "noch nie";
  const sekunden = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (sekunden < 60) return "gerade eben";
  if (sekunden < 3600) return `vor ${Math.round(sekunden / 60)} Min`;
  if (sekunden < 86_400) return `vor ${Math.round(sekunden / 3600)} Std`;
  return `vor ${Math.round(sekunden / 86_400)} Tagen`;
}

export function RedGeraete() {
  const registry = useMemo(() => new DeviceRegistry(), []);
  const kopplung = useMemo(() => new DevicePairing(), []);
  const [geraete, setGeraete] = useState<GeraeteSicht[]>([]);
  const [offen, setOffen] = useState<DevicePairingRecord | null>(null);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState<string | null>(null);
  const [beschaeftigt, setBeschaeftigt] = useState(false);
  const [name, setName] = useState("");
  const [benennen, setBenennen] = useState(false);
  const dieses = geraete.find((geraet) => geraet.trustState === "dieses");

  const aktion = async (arbeit: () => Promise<void>) => {
    if (beschaeftigt) return;
    setBeschaeftigt(true); setFehler(null);
    try { await arbeit(); }
    catch { setFehler("Die Änderung konnte nicht gespeichert werden. Bitte erneut versuchen. Bestehende Daten bleiben erhalten."); }
    finally { setBeschaeftigt(false); }
  };

  const lade = useCallback(async () => {
    try {
      setGeraete(await registry.alle());
      setOffen((await kopplung.offene()) ?? null);
      setFehler(null);
    } catch {
      setFehler("Die Geräteliste konnte nicht gelesen werden. Die Daten sind nicht verloren — lade die Seite neu.");
    } finally {
      setLaedt(false);
    }
  }, [registry, kopplung]);

  useEffect(() => { void lade(); }, [lade]);

  const starteKopplung = async () => {
    await kopplung.starte();
    await lade();
  };

  const brichAb = async () => {
    if (offen) await kopplung.brich_ab(offen.id);
    await lade();
  };

  const erlaube = async () => {
    if (!offen) return;
    await kopplung.bestaetige(offen.id, ["system.info"]);
    await lade();
  };

  const widerrufe = async (id: string, name: string) => {
    if (!window.confirm(`Gespeicherte Berechtigungen von „${name}" widerrufen? Das Gerät bleibt in der Liste. Eine direkte Browsersitzung musst du zusätzlich über „Trennen“ beenden.`)) return;
    await registry.widerrufen(id);
    await lade();
  };

  return (
    <div className="red-geraete" style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
      <header className="red-geraete-kopf">
        <h1>Deine Geräte</h1>
        <p>
          Deine eigenen Geräte, ihre Dateien und ihre Freigaben an einem Ort.
        </p>
      </header>

      {fehler && <p className="red-geraete-fehler" role="alert">{fehler}</p>}

      <button type="button" className="red-geraete-start" disabled={laedt || !dieses} onClick={() => {
        const knopf = document.getElementById("red-device-connect");
        knopf?.click(); knopf?.scrollIntoView({ block: "center", behavior: "instant" }); knopf?.focus();
      }}><Link2 size={16} aria-hidden="true" /> Gerät verbinden</button>

      <details className="red-geraete-erweitert">
      <summary>Erweiterte Kopplung · noch ohne Online-Vermittlung</summary>
      <p className="red-geraete-hinweis">Die sechsstellige Kopplung ist vorbereitet, verbindet aber noch keine getrennten Geräte. Für Dateien und Bildschirm verwende „Gerät verbinden“.</p>

      {offen ? (
        <section className="red-geraete-kopplung" aria-label="Laufende Kopplung">
          {offen.angemeldeterName ? (
            <>
              <p className="red-geraete-kicker">Möchte sich verbinden</p>
              <strong>{offen.angemeldeterName}</strong>
              <small>{offen.angemeldetesOs}</small>
              <p className="red-geraete-hinweis">
                Erlaube nur, was du selbst gestartet hast. Der Name oben ist das, was das
                andere Gerät über sich sagt — geprüft ist er damit nicht.
              </p>
              <div className="red-geraete-wahl">
                <button type="button" disabled={beschaeftigt} className="red-geraete-ja" onClick={() => void aktion(erlaube)}>Gerät erlauben</button>
                <button type="button" disabled={beschaeftigt} onClick={() => void aktion(brichAb)}>Abbrechen</button>
              </div>
            </>
          ) : (
            <>
              <p className="red-geraete-kicker">Kopplungscode — noch ohne Gegenstelle</p>
              <strong className="red-geraete-code">{offen.code.slice(0, 3)} {offen.code.slice(3)}</strong>
              <small>Gültig für fünf Minuten</small>
              {/* Ehrlich bleiben: Eine kurze Zahl kann nur ein Vermittler zwischen zwei
                * Geräten prüfen. RED hat bewusst keinen Server dafür, also gibt es heute
                * keine Stelle, an der dieser Code eingetippt wird. Der Weg, der wirklich
                * trägt, steht unten — direkt von Browser zu Browser. */}
              <p className="red-geraete-hinweis">
                Für diesen Code gibt es noch keine Eingabestelle: Eine sechsstellige Zahl
                lässt sich nur über einen Vermittler prüfen, und RED hat bewusst keinen
                Server dazwischen. <strong>Zum Verbinden nimm unten „Freigaben → Gerät
                verbinden“</strong> — das läuft direkt von Browser zu Browser.
              </p>
              <div className="red-geraete-wahl">
                <button type="button" onClick={() => { document.querySelector(".red-geraete-freigaben")?.scrollIntoView({ behavior: "instant", block: "start" }); }}>
                  Zu „Freigaben“ springen
                </button>
                <button type="button" disabled={beschaeftigt} onClick={() => void aktion(brichAb)}><X size={15} /> Abbrechen</button>
              </div>
            </>
          )}
        </section>
      ) : (
        <button type="button" disabled={beschaeftigt} className="red-geraete-start" onClick={() => void aktion(starteKopplung)}>
          <Link2 size={16} /> Vorbereitungscode erzeugen
        </button>
      )}
      </details>

      {laedt ? (
        <p className="red-geraete-leer">Geräte werden gelesen …</p>
      ) : (
        <ul className="red-geraete-liste">
          {geraete.map((geraet) => {
            const Symbol = SYMBOL[geraet.kind];
            return (
              <li key={geraet.id} data-presenz={geraet.presenz} data-vertrauen={geraet.trustState}>
                <span className="red-geraete-punkt" aria-hidden="true" />
                <Symbol size={18} aria-hidden="true" />
                <span className="red-geraete-text">
                  <strong>{geraet.name}</strong>
                  <small>
                    {geraet.os}
                    {geraet.trustState === "dieses" && " · Dieses Gerät"}
                    {geraet.trustState === "gekoppelt" && ` · ${geraet.presenz === "online" ? "Online" : `Zuletzt ${zeitAbstand(geraet.lastSeenAt)}`}`}
                    {geraet.trustState === "widerrufen" && " · Zugriff widerrufen"}
                  </small>
                </span>
                {geraet.trustState === "dieses" && <button type="button" onClick={() => { setName(geraet.name); setBenennen(true); }}>Umbenennen</button>}
                {geraet.trustState === "gekoppelt" && (
                  <button type="button" disabled={beschaeftigt} onClick={() => void aktion(() => widerrufe(geraet.id, geraet.name))} title="Zugriff widerrufen">
                    <ShieldOff size={15} /> Widerrufen
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {benennen && dieses && <form className="red-geraete-name" onSubmit={(event) => {
        event.preventDefault(); void aktion(async () => { await registry.umbenennen(dieses.id, name); await lade(); setBenennen(false); });
      }}>
        <label>Gerätename<input autoFocus value={name} maxLength={48} onChange={(event) => setName(event.target.value)} /></label>
        <button type="submit" disabled={beschaeftigt || !name.trim()}>Namen speichern</button>
        <button type="button" onClick={() => setBenennen(false)}>Abbrechen</button>
      </form>}

      <p className="red-geraete-fuss">
        Gespeicherte Geräte sind keine aktiven Verbindungen. Direkte Browsersitzungen
        und ihre Freigaben verwaltest du darunter – ohne automatische Wiederverbindung.
      </p>

      {/* Die zweite Hälfte: was tatsächlich geteilt wird. Unverändert
        * übernommen — nur der Ort ist jetzt hier statt in JARVIS. */}
      <section className="red-geraete-freigaben" aria-label="Freigaben">
        <h2>Freigaben</h2>
        <p>
          Entscheide für jede Verbindung, was das andere Gerät sehen darf.
        </p>
        {dieses ? <RedJarvisDevices eingebettet beschreibung={{ name: dieses.name, kind: dieses.kind === "telefon" ? "phone" : dieses.kind === "tablet" ? "tablet" : "laptop" }} />
          : !laedt && <button type="button" className="red-geraete-start" onClick={() => void lade()}>Geräteliste erneut laden</button>}
      </section>
    </div>
  );
}

export default RedGeraete;
