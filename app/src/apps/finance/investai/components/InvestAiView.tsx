import { useState } from "react";
import type { InvestPosition, InvestWatchItem } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { RedButton, RedPanel } from "../../../../components/red-os/RedOsUi";
import {
  addAlarm, addPosition, addWatchItem, analysiereTitel, basisCheck, BRANCHEN, brancheLabel,
  entferneAlarm, entfernePosition, entferneWatchItem, kiVerfuegbar, KRYPTOS,
  kryptoKurse, leseInvest, markiereAlarmAusgeloest, portfolioHinweise, pruefeAlarme,
  RISIKO_STUFEN, speichereAnalyse, speichereProfil, sterne,
} from "../services/InvestService";
import { InvestProfilForm } from "./InvestProfilForm";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

/* 📈 RED Invest AI — Finance-Space: persönlicher Investment-Assistent.
 * Erststart = Profil-Onboarding; danach Watchlist mit KI-Analyse (im
 * Kontext von Profil/Regeln/Portfolio), Krypto-Live-Kursen (CoinGecko),
 * Preisalarmen und Portfolio-Diversifikations-Hinweisen.
 * Keine Anlageberatung — RED erklärt, der Nutzer entscheidet. */
export function InvestAiView({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const inv = leseInvest(db);
  const [profilBearbeiten, setProfilBearbeiten] = useState(false);
  const [neuSymbol, setNeuSymbol] = useState("");
  const [neuName, setNeuName] = useState("");
  const [neuTyp, setNeuTyp] = useState<InvestWatchItem["typ"]>("aktie");
  const [analysiere, setAnalysiere] = useState<string | null>(null);
  const [offen, setOffen] = useState<string | null>(null);
  const [kurse, setKurse] = useState<Map<string, { preis: number; aenderung24h: number }> | null>(null);
  const [kurseStatus, setKurseStatus] = useState<"" | "laedt" | "fehler">("");
  const [alarmSymbol, setAlarmSymbol] = useState("");
  const [alarmPreis, setAlarmPreis] = useState("");
  const [alarmRichtung, setAlarmRichtung] = useState<"unter" | "ueber">("unter");
  const [posForm, setPosForm] = useState<{
    symbol: string; name: string; typ: InvestPosition["typ"]; branche: string; wert: string;
  }>({ symbol: "", name: "", typ: "aktie", branche: "", wert: "" });

  if (!inv.profil.eingerichtet || profilBearbeiten) {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#34d399" />
        <section className="wow-hero wow-scene">
          <div className="wow-hero-copy">
            <p className="wow-hero-eyebrow">📈 RED INVEST AI</p>
            <h1>Dein Investment-Assistent</h1>
            <p>Er bewertet Ideen im Kontext DEINER Ziele und Regeln — statt allgemeiner Tipps. Keine Anlageberatung.</p>
          </div>
        </section>
        <InvestProfilForm
          start={inv.profil}
          onSpeichern={(p) => {
            update(speichereProfil(p));
            setProfilBearbeiten(false);
            showToast("✓ Investment-Profil gespeichert.");
          }}
        />
      </div>
    );
  }

  const risiko = RISIKO_STUFEN.find((r) => r.id === inv.profil.risiko);
  const hinweise = portfolioHinweise(inv);

  const watchHinzufuegen = () => {
    if (!neuSymbol.trim()) return;
    const cg = neuTyp === "krypto"
      ? KRYPTOS.find((k) => k.id === neuSymbol.trim().toLowerCase() || k.label.toLowerCase().includes(neuSymbol.trim().toLowerCase()))?.coingeckoId
        ?? neuSymbol.trim().toLowerCase()
      : undefined;
    update(addWatchItem(neuSymbol, neuName, neuTyp, cg));
    setNeuSymbol("");
    setNeuName("");
  };

  const analyse = async (item: InvestWatchItem) => {
    setAnalysiere(item.id);
    try {
      const ergebnis = kiVerfuegbar(db) ? await analysiereTitel(db, item) : basisCheck(inv, item);
      update(speichereAnalyse(item.id, ergebnis));
      setOffen(item.id);
      showToast(`🤖 ${item.symbol}: KI-Score ${ergebnis.score}/100`);
    } catch (e) {
      showToast(`⚠️ Analyse fehlgeschlagen: ${e instanceof Error ? e.message : "KI nicht erreichbar"}`);
    } finally {
      setAnalysiere(null);
    }
  };

  const kurseLaden = async () => {
    setKurseStatus("laedt");
    try {
      const ids = inv.watchlist.filter((w) => w.coingeckoId).map((w) => w.coingeckoId as string);
      const map = await kryptoKurse(ids, inv.profil.waehrung);
      const proSymbol = new Map<string, { preis: number; aenderung24h: number }>();
      const kursNachSymbol = new Map<string, number>();
      for (const w of inv.watchlist) {
        if (w.coingeckoId && map.has(w.coingeckoId)) {
          const k = map.get(w.coingeckoId)!;
          proSymbol.set(w.symbol, { preis: k.preis, aenderung24h: k.aenderung24h });
          kursNachSymbol.set(w.symbol, k.preis);
        }
      }
      setKurse(proSymbol);
      setKurseStatus("");
      for (const a of pruefeAlarme(inv, kursNachSymbol)) {
        update(markiereAlarmAusgeloest(a.id));
        showToast(`🔔 Preisalarm: ${a.symbol} ist ${a.richtung === "unter" ? "unter" : "über"} ${a.preis} ${a.waehrung}!`);
      }
    } catch {
      setKurseStatus("fehler");
    }
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#34d399" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">📈 RED INVEST AI</p>
          <h1>Dein Investment-Assistent</h1>
          <p>Analysen laufen über deinen KI-Anbieter und richten sich nach deinem Profil, deinen Regeln und deinem Portfolio. Keine Anlageberatung.</p>
          <div style={{ display: "flex", gap: 8, marginTop: 14, alignItems: "center", flexWrap: "wrap" }}>
            <span className="wow-chip active">{risiko?.ico} {risiko?.label} · {inv.profil.betrag} {inv.profil.waehrung} {inv.profil.rhythmus}</span>
            <button className="wow-btn" onClick={() => setProfilBearbeiten(true)}>👤 Profil bearbeiten</button>
          </div>
        </div>
      </section>

      {hinweise.length > 0 && (
        <RedPanel eyebrow="🧭 Portfolio-Kompass" title="Diversifikation nach deinen Regeln">
          {hinweise.map((h, i) => (
            <div key={i} className={`atlas-ceo-zeile${h.ton === "warnung" ? " invest-warnung" : ""}`}>
              <span aria-hidden="true">{h.ico}</span>
              <p>{h.text}</p>
            </div>
          ))}
        </RedPanel>
      )}

      <RedPanel eyebrow="👁 Watchlist" title={`${inv.watchlist.length} Titel unter Beobachtung`}>
        <div className="invest-watch-form">
          <input value={neuSymbol} onChange={(e) => setNeuSymbol(e.target.value)} placeholder="Symbol (NVDA, BTC …)" aria-label="Symbol" />
          <input value={neuName} onChange={(e) => setNeuName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && watchHinzufuegen()} placeholder="Name (optional)" aria-label="Name" />
          <select value={neuTyp} onChange={(e) => setNeuTyp(e.target.value as InvestWatchItem["typ"])} aria-label="Typ">
            <option value="aktie">Aktie</option>
            <option value="etf">ETF</option>
            <option value="krypto">Krypto</option>
          </select>
          <RedButton tone="primary" onClick={watchHinzufuegen}>+ Beobachten</RedButton>
        </div>

        {inv.watchlist.some((w) => w.coingeckoId) && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
            <RedButton onClick={kurseLaden} disabled={kurseStatus === "laedt"}>
              {kurseStatus === "laedt" ? "📡 Lädt…" : "📡 Krypto-Kurse laden (CoinGecko)"}
            </RedButton>
            {kurseStatus === "fehler" && <span className="red-muted">⚠️ Kurse gerade nicht erreichbar.</span>}
          </div>
        )}

        <div className="invest-watchliste">
          {inv.watchlist.map((w) => {
            const kurs = kurse?.get(w.symbol);
            const a = w.analyse;
            const auf = offen === w.id;
            return (
              <div key={w.id} className="invest-watch-karte">
                <button className="invest-watch-kopf" onClick={() => setOffen(auf ? null : w.id)}>
                  <span className="invest-watch-symbol">{w.symbol}</span>
                  <span className="invest-watch-name">{w.name}</span>
                  {kurs && (
                    <span className={`invest-kurs${kurs.aenderung24h < 0 ? " runter" : " rauf"}`}>
                      {kurs.preis.toLocaleString("de-CH", { maximumFractionDigits: 2 })} {inv.profil.waehrung}
                      <small> {kurs.aenderung24h >= 0 ? "▲" : "▼"} {Math.abs(kurs.aenderung24h).toFixed(1)} %</small>
                    </span>
                  )}
                  {a && <span className="invest-score" title={`KI-Score ${a.score}/100`}>{sterne(a.score)} {a.score}</span>}
                </button>
                <div className="invest-watch-aktionen">
                  <RedButton onClick={() => analyse(w)} disabled={analysiere === w.id}>
                    {analysiere === w.id ? "🤖 Analysiert…" : a ? "↻ Neu analysieren" : "🤖 KI-Analyse"}
                  </RedButton>
                  <button className="atlas-layer-chip" onClick={() => update(entferneWatchItem(w.id))}>✕ Entfernen</button>
                </div>
                {auf && a && (
                  <div className="invest-analyse">
                    <div className="invest-analyse-raster">
                      <div><small>KI Score</small><strong>{a.score}/100</strong></div>
                      <div><small>Risiko</small><strong>{a.risiko}</strong></div>
                      <div><small>Bewertung</small><strong>{a.bewertung}</strong></div>
                      <div><small>Langfristig</small><strong>{a.langfristig}</strong></div>
                      <div><small>Kurzfristig</small><strong>{a.kurzfristig}</strong></div>
                      <div><small>Empfehlung</small><strong>{a.empfehlung}</strong></div>
                    </div>
                    {a.gruende.length > 0 && (
                      <div className="invest-liste">
                        <small>Warum?</small>
                        <ul>{a.gruende.map((g, i) => <li key={i}>• {g}</li>)}</ul>
                      </div>
                    )}
                    {a.risiken.length > 0 && (
                      <div className="invest-liste">
                        <small>Risiken</small>
                        <ul>{a.risiken.map((g, i) => <li key={i}>• {g}</li>)}</ul>
                      </div>
                    )}
                    {a.regelKonflikte.length > 0 && (
                      <div className="invest-liste invest-warnung">
                        <small>⚠️ Konflikt mit deinen Regeln</small>
                        <ul>{a.regelKonflikte.map((g, i) => <li key={i}>• {g}</li>)}</ul>
                      </div>
                    )}
                    <p className="red-muted" style={{ fontSize: 11, margin: 0 }}>Analyse vom {a.datum} · KI kann sich irren — keine Anlageberatung.</p>
                  </div>
                )}
              </div>
            );
          })}
          {!inv.watchlist.length && <p className="red-muted">Noch leer — füge z. B. NVDA, AAPL oder BTC hinzu.</p>}
        </div>
      </RedPanel>

      <RedPanel eyebrow="🔔 Preisalarme" title="Benachrichtigung bei deinem Kurs">
        <div className="invest-watch-form">
          <input value={alarmSymbol} onChange={(e) => setAlarmSymbol(e.target.value)} placeholder="Symbol (BTC …)" aria-label="Alarm-Symbol" />
          <select value={alarmRichtung} onChange={(e) => setAlarmRichtung(e.target.value as "unter" | "ueber")} aria-label="Richtung">
            <option value="unter">fällt unter</option>
            <option value="ueber">steigt über</option>
          </select>
          <input type="number" inputMode="decimal" min="0" value={alarmPreis} onChange={(e) => setAlarmPreis(e.target.value)} placeholder={`Preis in ${inv.profil.waehrung}`} aria-label="Alarm-Preis" />
          <RedButton tone="primary" onClick={() => {
            const preis = parseFloat(alarmPreis.replace(",", "."));
            if (!alarmSymbol.trim() || !(preis > 0)) return;
            update(addAlarm(alarmSymbol, alarmRichtung, preis, inv.profil.waehrung));
            setAlarmSymbol(""); setAlarmPreis("");
          }}>+ Alarm</RedButton>
        </div>
        <div className="atlas-stack" style={{ gap: 6, marginTop: 10 }}>
          {inv.alarme.map((al) => (
            <div key={al.id} className="atlas-ceo-zeile">
              <span aria-hidden="true">{al.ausgeloest ? "✅" : "🔔"}</span>
              <p>
                <strong>{al.symbol}</strong> {al.richtung === "unter" ? "unter" : "über"} {al.preis} {al.waehrung}
                {al.ausgeloest ? ` — ausgelöst am ${al.ausgeloest}` : ""}
              </p>
              <button className="atlas-layer-chip" onClick={() => update(entferneAlarm(al.id))} aria-label="Entfernen" title="Entfernen">✕</button>
            </div>
          ))}
          {!inv.alarme.length && <p className="red-muted">Kein Alarm gesetzt. Krypto-Alarme werden beim Kurse-Laden geprüft.</p>}
        </div>
      </RedPanel>

      <RedPanel eyebrow="💼 Portfolio" title="Was du bereits besitzt">
        <div className="invest-watch-form">
          <input value={posForm.symbol} onChange={(e) => setPosForm({ ...posForm, symbol: e.target.value })} placeholder="Symbol" aria-label="Positions-Symbol" />
          <input value={posForm.name} onChange={(e) => setPosForm({ ...posForm, name: e.target.value })} placeholder="Name" aria-label="Positions-Name" />
          <select value={posForm.typ} onChange={(e) => setPosForm({ ...posForm, typ: e.target.value as typeof posForm.typ })} aria-label="Positions-Typ">
            <option value="aktie">Aktie</option><option value="etf">ETF</option><option value="krypto">Krypto</option><option value="gold">Gold</option><option value="cash">Cash</option>
          </select>
          <select value={posForm.branche} onChange={(e) => setPosForm({ ...posForm, branche: e.target.value })} aria-label="Branche">
            <option value="">Branche…</option>
            {BRANCHEN.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
          <input type="number" inputMode="decimal" min="0" value={posForm.wert} onChange={(e) => setPosForm({ ...posForm, wert: e.target.value })} placeholder={`Wert in ${inv.profil.waehrung}`} aria-label="Positions-Wert" />
          <RedButton tone="primary" onClick={() => {
            const wert = parseFloat(posForm.wert.replace(",", "."));
            if (!posForm.symbol.trim() || !(wert >= 0)) return;
            update(addPosition({ symbol: posForm.symbol, name: posForm.name.trim() || posForm.symbol.trim().toUpperCase(), typ: posForm.typ, branche: posForm.branche || undefined, wert }));
            setPosForm({ symbol: "", name: "", typ: "aktie", branche: "", wert: "" });
          }}>+ Position</RedButton>
        </div>
        <div className="atlas-stack" style={{ gap: 6, marginTop: 10 }}>
          {inv.positionen.map((po) => (
            <div key={po.id} className="atlas-ceo-zeile">
              <span aria-hidden="true">{po.typ === "krypto" ? "₿" : po.typ === "etf" ? "🧺" : po.typ === "gold" ? "🥇" : po.typ === "cash" ? "💵" : "📈"}</span>
              <p><strong>{po.name}</strong> ({po.symbol}{po.branche ? ` · ${brancheLabel(po.branche)}` : ""})</p>
              <span className="invest-klasse-wert">{po.wert.toLocaleString("de-CH")} {inv.profil.waehrung}</span>
              <button className="atlas-layer-chip" onClick={() => update(entfernePosition(po.id))} aria-label="Entfernen" title="Entfernen">✕</button>
            </div>
          ))}
          {!inv.positionen.length && <p className="red-muted">Trage deine Positionen ein — dann bewertet RED neue Ideen im Kontext deines Portfolios.</p>}
        </div>
      </RedPanel>
    </div>
  );
}
