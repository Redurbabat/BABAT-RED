import { useEffect, useMemo, useRef, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDB } from "../../../../hooks/useDB";
import { iso, fmtDate } from "../../../../utils/date";
import { routeForTab, writeRoute } from "../../../../app/redOsRouter";
import { CHART_AKZENTE, chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";
import { leseFitness } from "../services/FitnessState";
import { fitnessViewPfad } from "../fitnessNavigation";
import { gewichtEintragen, gewichtLoeschen, gewichtVerlauf } from "../services/FitnessGesundheitAdapter";
import {
  gewichtFenster, gewichtKennzahlen, makroErreichung, trainingsWochen,
  MASS_TYPEN, massEinheit, masseEintragen, masseEntfernen, masseStand,
  setzeCheckin, checkinFuer, checkinTrend,
} from "../services/FitnessFortschrittService";
import {
  fotoSpeichern, fotoMetaHinzufuegen, fotoMetaEntfernen, deleteFoto, getFoto,
  fotosSortiert, speicherStand, type SpeicherStand,
} from "../services/FitnessFotoService";
import type { FitnessViewProps } from "./FitnessViewProps";

/* Screenreader-fähiger Chart-Rahmen (design-a11y-Audit): der Rahmen trägt
 * role="img" + sprechende Zusammenfassung, das Recharts-Innere ist für SR
 * unsichtbar. Wiederverwendbares Muster für alle Recharts-Views. */
function ChartFigur({ label, summary, height = 170, children }: {
  label: string; summary: string; height?: number; children: React.ReactElement;
}) {
  return (
    <figure role="img" aria-label={`${label}. ${summary}`} style={{ margin: "8px 0 0" }}>
      <div style={{ width: "100%", height }} aria-hidden="true">
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
    </figure>
  );
}

const zahl = (n: number | null, einheit: string) => (n === null ? "–" : `${n} ${einheit}`);
const vorzeichen = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export default function FitnessFortschrittView({ showToast, onNavigate }: FitnessViewProps) {
  const [db, update] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const [kg, setKg] = useState("");
  const [massTyp, setMassTyp] = useState(MASS_TYPEN[0].typ);
  const [massWert, setMassWert] = useState("");

  const kenn = useMemo(() => gewichtKennzahlen(db), [db]);
  const gewicht30 = useMemo(
    () => gewichtFenster(db, 30).map((p) => ({ datum: fmtDate(p.datum), kg: p.kg })),
    [db],
  );
  const kcal = useMemo(() => makroErreichung(fitness, 7), [fitness]);
  const kcalDaten = useMemo(
    () => kcal.tage.map((t) => ({ datum: fmtDate(t.datum), kcal: t.kcal })),
    [kcal],
  );
  const wochen = useMemo(() => trainingsWochen(db, 4), [db]);
  const hatTraining = wochen.some((w) => w.volumenKg > 0 || w.einheiten > 0);
  const masse = useMemo(() => masseStand(fitness), [fitness]);
  const checkin = checkinFuer(fitness, iso(new Date()));
  const trend = useMemo(() => checkinTrend(fitness, 7), [fitness]);
  const fotos = useMemo(() => fotosSortiert(fitness), [fitness]);
  const fotoInput = useRef<HTMLInputElement>(null);
  const [fotoUrls, setFotoUrls] = useState<Record<string, string>>({});
  const [speicher, setSpeicher] = useState<SpeicherStand | null>(null);

  // Blobs der sichtbaren Fotos laden → Object-URLs (Revoke beim Unmount/Wechsel).
  useEffect(() => {
    let aktiv = true;
    const urls: Record<string, string> = {};
    void (async () => {
      for (const meta of fotos.slice(0, 24)) {
        try {
          const blob = await getFoto(meta.blobRef);
          if (blob && aktiv) urls[meta.blobRef] = URL.createObjectURL(blob);
        } catch { /* IDB nicht verfügbar → Platzhalter */ }
      }
      if (aktiv) setFotoUrls(urls);
    })();
    void speicherStand().then((st) => { if (aktiv) setSpeicher(st); });
    return () => {
      aktiv = false;
      for (const u of Object.values(urls)) URL.revokeObjectURL(u);
    };
  }, [fotos]);

  const fotoHochladen = async (file: File | undefined) => {
    if (!file) return;
    try {
      const blobRef = await fotoSpeichern(file);
      update(fotoMetaHinzufuegen(blobRef));
      showToast("Foto gespeichert 📸 (bleibt nur auf diesem Gerät)");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Foto konnte nicht gespeichert werden");
    }
  };

  const fotoLoeschen = async (id: string, blobRef: string) => {
    if (!window.confirm("Dieses Fortschritts-Foto endgültig löschen?")) return;
    update(fotoMetaEntfernen(id));
    try { await deleteFoto(blobRef); } catch { /* Meta ist weg, Blob-Reste unkritisch */ }
    showToast("Foto gelöscht");
  };

  const gewichtSpeichern = () => {
    const wert = Number(kg.replace(",", "."));
    if (!Number.isFinite(wert) || wert <= 0) { showToast("Bitte ein gültiges Gewicht eingeben"); return; }
    update(gewichtEintragen(Math.round(wert * 10) / 10, iso(new Date())));
    setKg("");
    showToast("Gewicht gespeichert ⚖️");
  };

  const massSpeichern = () => {
    const wert = Number(massWert.replace(",", "."));
    if (!Number.isFinite(wert) || wert <= 0) { showToast("Bitte einen gültigen Wert eingeben"); return; }
    update(masseEintragen(massTyp, Math.round(wert * 10) / 10));
    setMassWert("");
    showToast("Maß gespeichert 📏");
  };

  // Nur für den SR-Umriss: die View heißt „Fortschritt", die 4 Karten sind h3-Geschwister.
  const verborgen: React.CSSProperties = {
    position: "absolute", width: 1, height: 1, padding: 0, margin: -1,
    overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0,
  };

  return (
    <div className="red-fitness-view-grid">
      <h2 id="fitness-view-heading" style={verborgen}>Fortschritt</h2>
      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Fortschritt</p>
            <h3 style={{ margin: 0 }}>Gewicht</h3>
          </div>
          {kenn.aktuell !== null && (
            <span style={{ fontSize: 18, fontWeight: 800, whiteSpace: "nowrap" }}>{kenn.aktuell} kg</span>
          )}
        </header>
        <p className="red-fitness-note">
          Ø 7 Tage: <strong>{zahl(kenn.schnitt7, "kg")}</strong> · Ø 30 Tage: <strong>{zahl(kenn.schnitt30, "kg")}</strong>
          {kenn.delta30 !== null && <> · 30-Tage-Trend: <strong>{vorzeichen(kenn.delta30)} kg</strong></>}
          {kenn.ziel !== null && <> · Ziel: <strong>{kenn.ziel} kg</strong></>}
        </p>
        <div className="red-fitness-actions" style={{ marginTop: 6 }}>
          <input
            type="text" inputMode="decimal" placeholder="Gewicht in kg"
            aria-label="Gewicht in Kilogramm" value={kg}
            onChange={(e) => setKg(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") gewichtSpeichern(); }}
            style={{ width: 130 }}
          />
          <button className="wow-btn" onClick={gewichtSpeichern}>⚖️ Eintragen</button>
          {kenn.aktuell !== null && (
            <button
              className="wow-btn" style={{ fontSize: 12 }}
              onClick={() => {
                const alle = gewichtVerlauf(db);
                const letzter = alle[alle.length - 1];
                if (!letzter) return;
                update(gewichtLoeschen(letzter.id));
                showToast(`Eintrag ${letzter.kg} kg (${fmtDate(letzter.date)}) entfernt`);
              }}
              aria-label="Letzten Gewichts-Eintrag entfernen" title="Letzten Eintrag entfernen (Vertipper korrigieren)"
            >
              🗑 Letzten Eintrag
            </button>
          )}
          <button className="wow-btn" style={{ fontSize: 12 }} onClick={() => onNavigate("koerper")}>
            Alle Einträge (Gesundheit) →
          </button>
        </div>
        {gewicht30.length >= 2 ? (
          <ChartFigur
            label="Gewichtsverlauf der letzten 30 Tage"
            summary={`${gewicht30.length} Einträge, aktuell ${kenn.aktuell} kg${kenn.delta30 !== null ? `, Trend ${vorzeichen(kenn.delta30)} kg` : ""}`}
          >
            <LineChart data={gewicht30} margin={{ top: 6, right: 8, bottom: 0, left: -14 }}>
              <CartesianGrid {...chartGitter} />
              <XAxis dataKey="datum" {...chartAchse} />
              <YAxis {...chartAchse} domain={["auto", "auto"]} unit=" kg" />
              <Tooltip {...chartTooltip} formatter={(v) => [`${v} kg`, "Gewicht"]} />
              {kenn.ziel !== null && <ReferenceLine y={kenn.ziel} stroke={CHART_AKZENTE.learning} strokeDasharray="4 4" ifOverflow="extendDomain" />}
              <Line type="monotone" dataKey="kg" stroke={CHART_AKZENTE.health} strokeWidth={2}
                dot={{ r: 3, fill: CHART_AKZENTE.health, strokeWidth: 0 }} activeDot={{ r: 5 }} isAnimationActive={false} />
            </LineChart>
          </ChartFigur>
        ) : (
          <p className="red-fitness-note" style={{ marginTop: 8 }}>
            Ab 2 Einträgen in 30 Tagen erscheint hier dein Verlauf.
          </p>
        )}
      </article>

      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Ernährung</p>
            <h3 style={{ margin: 0 }}>Kalorien-Erreichung (7 Tage)</h3>
          </div>
          {kcal.quoteProzent !== null && (
            <span style={{ fontSize: 15, fontWeight: 800, whiteSpace: "nowrap" }}>{kcal.quoteProzent} %</span>
          )}
        </header>
        {kcal.geloggteTage > 0 ? (
          <>
            <p className="red-fitness-note">
              {kcal.geloggteTage} von 7 Tagen geloggt · Ziel {kcal.zielKcal} kcal/Tag.
            </p>
            <ChartFigur
              label="Verzehrte Kalorien der letzten 7 Tage"
              summary={`${kcal.geloggteTage} Tage geloggt, Ziel ${kcal.zielKcal} Kalorien, Erreichung ${kcal.quoteProzent ?? 0} Prozent`}
            >
              <BarChart data={kcalDaten} margin={{ top: 6, right: 8, bottom: 0, left: -8 }}>
                <CartesianGrid {...chartGitter} />
                <XAxis dataKey="datum" {...chartAchse} />
                <YAxis {...chartAchse} />
                <Tooltip {...chartTooltip} formatter={(v) => [`${v} kcal`, "verzehrt"]} />
                {kcal.zielKcal > 0 && <ReferenceLine y={kcal.zielKcal} stroke={CHART_AKZENTE.learning} strokeDasharray="4 4" ifOverflow="extendDomain" />}
                <Bar dataKey="kcal" fill={CHART_AKZENTE.health} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ChartFigur>
          </>
        ) : (
          <p className="red-fitness-note">
            Noch keine Mahlzeiten geloggt — hake sie in der{" "}
            <button
              className="wow-btn" style={{ fontSize: 12, padding: "2px 10px" }}
              onClick={() => writeRoute(routeForTab("fitness", fitnessViewPfad("heute")))}
            >
              Heute-Ansicht
            </button>{" "}
            ab, dann siehst du hier deine Erreichung.
          </p>
        )}
      </article>

      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Training</p>
            <h3 style={{ margin: 0 }}>Volumen (4 Wochen)</h3>
          </div>
        </header>
        {hatTraining ? (
          <ChartFigur
            label="Trainingsvolumen der letzten 4 Wochen"
            summary={wochen.map((w) => `${w.label} ${w.volumenKg} Kilogramm in ${w.einheiten} Einheiten`).join(", ")}
          >
            <BarChart data={wochen} margin={{ top: 6, right: 8, bottom: 0, left: -8 }}>
              <CartesianGrid {...chartGitter} />
              <XAxis dataKey="label" {...chartAchse} />
              <YAxis {...chartAchse} />
              <Tooltip {...chartTooltip} formatter={(v, name) => [name === "volumenKg" ? `${v} kg` : v, name === "volumenKg" ? "Volumen" : "Einheiten"]} />
              <Bar dataKey="volumenKg" fill={CHART_AKZENTE.health} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ChartFigur>
        ) : (
          <p className="red-fitness-note">
            Noch keine Trainings-Logs — starte im{" "}
            <button className="wow-btn" style={{ fontSize: 12, padding: "2px 10px" }} onClick={() => onNavigate("gym")}>Gym</button>.
          </p>
        )}
      </article>

      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Check-in</p>
            <h3 style={{ margin: 0 }}>Wie geht es dir heute?</h3>
          </div>
          {checkin && <span style={{ fontSize: 13, whiteSpace: "nowrap" }}>✔ erfasst</span>}
        </header>
        {([["Stimmung", "stimmung"], ["Energie", "energie"]] as const).map(([label, feld]) => (
          <div key={feld} style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 6 }}>
            <span style={{ fontSize: 12.5, opacity: 0.75, width: 72 }}>{label}</span>
            {[1, 2, 3, 4, 5].map((n) => {
              const aktiv = (feld === "stimmung" ? checkin?.stimmung : checkin?.energie) === n;
              return (
                <button
                  key={n}
                  onClick={() => {
                    const st = feld === "stimmung" ? n : checkin?.stimmung ?? 3;
                    const en = feld === "energie" ? n : checkin?.energie ?? 3;
                    update(setzeCheckin(st, en));
                  }}
                  aria-pressed={aktiv}
                  aria-label={`${label} ${n} von 5`}
                  style={{ fontSize: 16, padding: "4px 9px", borderRadius: 10, outline: aktiv ? "1px solid #dd7f6e" : "none", background: aktiv ? "rgba(221,127,110,0.16)" : "transparent" }}
                >
                  {feld === "stimmung" ? ["😖", "🙁", "😐", "🙂", "😄"][n - 1] : ["🪫", "🥱", "😌", "💪", "⚡"][n - 1]}
                </button>
              );
            })}
          </div>
        ))}
        {trend.length >= 2 && (
          <p className="red-fitness-note" style={{ marginTop: 8 }}>
            7-Tage-Trend: {trend.map((c) => `${["😖", "🙁", "😐", "🙂", "😄"][(c.stimmung ?? 3) - 1]}`).join(" ")} ·
            Ø Energie {Math.round((trend.reduce((s, c) => s + (c.energie ?? 0), 0) / trend.length) * 10) / 10}/5
          </p>
        )}
      </article>

      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Fotos</p>
            <h3 style={{ margin: 0 }}>📸 Fortschritts-Fotos</h3>
          </div>
          {fotos.length > 0 && <span style={{ fontSize: 13, whiteSpace: "nowrap" }}>{fotos.length}</span>}
        </header>
        <p className="red-fitness-note">
          Fotos bleiben auf diesem Gerät (IndexedDB) — sie landen nie im Backup, Datenpaket oder bei einer KI.
        </p>
        <input
          ref={fotoInput} type="file" accept="image/*" style={{ display: "none" }}
          aria-label="Fortschritts-Foto wählen"
          onChange={(e) => { void fotoHochladen(e.target.files?.[0]); e.target.value = ""; }}
        />
        <div className="red-fitness-actions" style={{ marginTop: 4 }}>
          <button className="wow-btn" onClick={() => fotoInput.current?.click()}>📸 Foto hinzufügen (max. 10 MB)</button>
        </div>
        {speicher?.warnung && (
          <p role="status" className="red-fitness-note" style={{ color: "#dd7f6e" }}>
            ⚠️ Gerätespeicher zu {speicher.prozent} % voll ({speicher.usageMB} / {speicher.quotaMB} MB) — alte Fotos löschen schafft Platz.
          </p>
        )}
        {fotos.length > 0 && (
          <ul style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: 8 }}>
            {fotos.slice(0, 24).map((meta) => (
              <li key={meta.id} style={{ display: "grid", gap: 4 }}>
                {fotoUrls[meta.blobRef] ? (
                  <img
                    src={fotoUrls[meta.blobRef]} alt={`Fortschritts-Foto vom ${fmtDate(meta.date)}`}
                    style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 10 }}
                  />
                ) : (
                  <div aria-hidden="true" style={{ width: "100%", aspectRatio: "1", borderRadius: 10, background: "rgba(255,255,255,0.06)", display: "grid", placeItems: "center", fontSize: 20 }}>📸</div>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 11, opacity: 0.7, flex: 1 }}>{fmtDate(meta.date)}</span>
                  <button
                    onClick={() => { void fotoLoeschen(meta.id, meta.blobRef); }}
                    aria-label={`Foto vom ${fmtDate(meta.date)} löschen`}
                    style={{ fontSize: 11, padding: "1px 6px", borderRadius: 8 }}
                  >
                    🗑
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </article>

      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Körpermaße</p>
            <h3 style={{ margin: 0 }}>Maße erfassen</h3>
          </div>
        </header>
        <div className="red-fitness-actions" style={{ marginTop: 6 }}>
          <select aria-label="Maß-Typ" value={massTyp} onChange={(e) => setMassTyp(e.target.value)}>
            {MASS_TYPEN.map((t) => <option key={t.typ} value={t.typ}>{t.label} ({t.einheit})</option>)}
          </select>
          <input
            type="text" inputMode="decimal"
            placeholder={`Wert in ${massEinheit(massTyp)}`} aria-label={`Messwert in ${massEinheit(massTyp)}`}
            value={massWert} onChange={(e) => setMassWert(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") massSpeichern(); }}
            style={{ width: 120 }}
          />
          <button className="wow-btn" onClick={massSpeichern}>📏 Speichern</button>
        </div>
        {masse.length > 0 && (
          <ul style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "grid", gap: 2 }}>
            {masse.map((m) => (
              <li key={m.typ} style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 4px", flexWrap: "wrap" }}>
                <span style={{ flex: 1, minWidth: 110 }}>{m.label}</span>
                <span style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>{m.wert} {m.einheit}</span>
                {m.delta !== null && (
                  <span style={{ fontSize: 12, opacity: 0.75, whiteSpace: "nowrap" }}>({vorzeichen(m.delta)} {m.einheit})</span>
                )}
                <span style={{ fontSize: 11.5, opacity: 0.6, whiteSpace: "nowrap" }}>{fmtDate(m.datum)}</span>
                <button
                  className="wow-btn" style={{ fontSize: 11.5, padding: "2px 8px" }}
                  onClick={() => { update(masseEntfernen(m.id)); showToast("Maß-Eintrag entfernt"); }}
                  aria-label={`Letzten ${m.label}-Eintrag entfernen`} title="Letzten Eintrag entfernen"
                >
                  🗑
                </button>
              </li>
            ))}
          </ul>
        )}
      </article>
    </div>
  );
}
