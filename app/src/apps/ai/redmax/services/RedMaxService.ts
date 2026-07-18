/* ============================================================
 * 🟥 RED MAX — Autonomous AI Development OS (Orchestrator)
 *
 * KEIN Chat: der Nutzer gibt ein Ziel („Mach RED Lexis besser") + ▶ Start,
 * RED zerlegt es (Planner), plant, baut, verifiziert und berichtet — mit
 * Freigabe-Gates (Plan genehmigen, Übernehmen/Verwerfen). Kein Wall-Clock-
 * Daemon: schritt-/gate-getrieben. Nutzt die bestehenden Systeme (RED Trust
 * als Verify-Gate, RED Code als Builder, Sidecars als Research) — nichts doppelt.
 *
 * Teil 1: Kern-State + realer Planner (kiChat→JSON) + Freigabe-Gate „Plan".
 * Bauen/Verify/Report kommen additiv in Teil 2–4.
 * ============================================================ */
import type { DB, RedMaxState, RedMaxRun, RedMaxPlan, RedMaxPhase, RedMaxRatUrteil } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { ollamaEinzelAnfrage, baueSystemPrompt, KiFehler } from "../../agenten/services/OllamaService";
import { findAgent } from "../../agenten/data/agents";
import { uid } from "../../../../database/store";
import type { RedMaxVorlage, RedMaxAufgabe, RedMaxAufgabeStatus } from "../../../../database/schema";
import { baueKnowledgeDna } from "../../../brain/dna/services/KnowledgeDnaService";
import { verbucheAktion, berechneTier } from "../../trust/services/TrustService";
import type { TrustTier } from "../../../../database/schema";
import { leseRedOs as _leseRedOs, updateNotiz, holeOderErstelleDaily } from "../../../brain/wissen/services/WissenService";
import { setzeAbschnitt } from "../../../brain/reasoning/services/ReasoningService";
import { addFakt } from "../../agenten/services/MemoryService";

export type { RedMaxRun, RedMaxPlan };

const CAP = 20; // Runs im Verlauf

export const PHASEN: { id: RedMaxPhase; label: string; icon: string }[] = [
  { id: "verstehen", label: "Verstehen", icon: "🧠" },
  { id: "research", label: "Research", icon: "🌍" },
  { id: "plan", label: "Plan", icon: "🗺" },
  { id: "bauen", label: "Bauen", icon: "🔨" },
  { id: "verify", label: "Verify", icon: "🛡" },
  { id: "bericht", label: "Bericht", icon: "📋" },
];

/* ===== State (selbstheilend, Muster conductorState) ===== */
export function redmaxState(db: DB): RedMaxState {
  const r = ros(db);
  if (!r.redmax) r.redmax = { runs: [] };
  if (!Array.isArray(r.redmax.runs)) r.redmax.runs = [];
  return r.redmax;
}
export function leseRedMax(db: DB): RedMaxState {
  return leseRedOs(db).redmax ?? { runs: [] };
}
export function aktuellerRun(db: DB): RedMaxRun | null {
  return leseRedMax(db).runs[0] ?? null;
}
function findeRun(s: RedMaxState, id: string): RedMaxRun | undefined {
  return s.runs.find((r) => r.id === id);
}

/* ===== RED Skills — wiederverwendbare Run-Vorlagen (Teil 6) ===== */
export const BUILTIN_VORLAGEN: RedMaxVorlage[] = [
  { id: "v-lexis", name: "Lexis verbessern", icon: "🗣", ziel: "Verbessere den Lernbereich RED Lexis: bessere UX, mehr Übungsmodi, sauberere Struktur — additiv, ohne Bestehendes zu brechen." },
  { id: "v-ui", name: "UI polishen", icon: "✨", ziel: "Poliere die UI des ausgewählten Bereichs: Abstände, Konsistenz, Zustände (leer/lädt/Fehler), Zugänglichkeit — im bestehenden Wow-Look, keine neuen Libs." },
  { id: "v-bugs", name: "Bugs fixen", icon: "🐛", ziel: "Finde und behebe Bugs im Projekt: prüfe Fehlerzustände, Randfälle und offensichtliche Defekte — minimal-invasiv, jede Änderung begründet." },
  { id: "v-docs", name: "Docs aktualisieren", icon: "📝", ziel: "Aktualisiere und ergänze die Dokumentation passend zum aktuellen Code (README/Modul-Dokus) — präzise, deutsch, ohne veraltete Angaben." },
  { id: "v-perf", name: "Performance prüfen", icon: "⚡", ziel: "Prüfe die Performance: große Dateien, teure Renders, unnötige Arbeit — schlage konkrete, sichere Optimierungen vor und setze die risikoarmen um." },
];

export function leseVorlagen(db: DB): RedMaxVorlage[] {
  return [...BUILTIN_VORLAGEN, ...(leseRedMax(db).vorlagen ?? [])];
}
/** welle38: Max. eigene Vorlagen — `vorlagenVoll` meldet, ob die Kappe erreicht ist
 * (UI soll warnen statt still die älteste Vorlage zu verlieren). */
export const VORLAGEN_MAX = 30;
export function vorlagenVoll(db: DB): boolean {
  return (leseRedMax(db).vorlagen ?? []).length >= VORLAGEN_MAX;
}
export function neueVorlage(name: string, ziel: string, icon = "⭐") {
  return (db: DB) => {
    const s = redmaxState(db);
    if (!s.vorlagen) s.vorlagen = [];
    s.vorlagen = [{ id: "eigen-" + uid(), name: name.trim().slice(0, 60), ziel: ziel.trim().slice(0, 400), icon, eigen: true }, ...s.vorlagen].slice(0, VORLAGEN_MAX);
  };
}
export function loescheVorlage(id: string) {
  return (db: DB) => {
    const s = redmaxState(db);
    s.vorlagen = (s.vorlagen ?? []).filter((v) => v.id !== id);
  };
}

/* ===== RED Queue — Aufgaben-Warteschlange (Teil 7) ===== */
export const QUEUE_SPALTEN: { status: RedMaxAufgabeStatus; label: string; icon: string }[] = [
  { status: "heute", label: "Heute", icon: "📌" },
  { status: "morgen", label: "Morgen", icon: "🗓" },
  { status: "blockiert", label: "Blockiert", icon: "⛔" },
  { status: "review", label: "Review", icon: "👀" },
  { status: "fertig", label: "Fertig", icon: "✅" },
];

export function leseQueue(db: DB): RedMaxAufgabe[] {
  return leseRedMax(db).queue ?? [];
}
export function addAufgabe(ziel: string, status: RedMaxAufgabeStatus = "heute") {
  return (db: DB) => {
    const s = redmaxState(db);
    if (!s.queue) s.queue = [];
    if (!ziel.trim()) return;
    s.queue = [{ id: "q-" + uid(), ziel: ziel.trim().slice(0, 400), status, zeit: new Date().toISOString() }, ...s.queue].slice(0, 100);
  };
}
export function setzeAufgabeStatus(id: string, status: RedMaxAufgabeStatus) {
  return (db: DB) => {
    const a = (redmaxState(db).queue ?? []).find((x) => x.id === id);
    if (a) a.status = status;
  };
}
export function loescheAufgabe(id: string) {
  return (db: DB) => {
    const s = redmaxState(db);
    s.queue = (s.queue ?? []).filter((a) => a.id !== id);
  };
}
/** Erste offene „heute"-Aufgabe (für ▶ Nächste / Auto-Weiter). */
export function naechsteAufgabe(db: DB): RedMaxAufgabe | null {
  return leseQueue(db).find((a) => a.status === "heute") ?? null;
}
function protokoll(run: RedMaxRun, text: string) {
  run.log = [{ zeit: new Date().toISOString(), text }, ...(run.log || [])].slice(0, 40);
}

/* ===== Run-Lebenszyklus (Mutatoren) ===== */
/** Neuen Run starten (Phase „verstehen"). `id` vom Aufrufer (uid()), damit die
 * anschließende async Planner-Antwort demselben Run zugeordnet werden kann. */
export function starteRun(id: string, ziel: string) {
  return (db: DB) => {
    const s = redmaxState(db);
    const run: RedMaxRun = {
      id,
      ziel: ziel.trim().slice(0, 400),
      status: "laufend",
      phase: "verstehen",
      schritte: [],
      log: [{ zeit: new Date().toISOString(), text: "Ziel erhalten — Planner startet." }],
      zeit: new Date().toISOString(),
    };
    s.runs = [run, ...s.runs].slice(0, CAP);
  };
}

/** Plan (Planner-Ergebnis) speichern → Gate „Plan genehmigen". */
export function speicherePlan(id: string, plan: RedMaxPlan) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), id);
    if (!run) return;
    run.plan = plan;
    run.phase = "plan";
    run.status = "warte_freigabe";
    protokoll(run, `Plan erstellt: ${plan.schritte.length} Schritte, ${plan.module.length} Module.`);
  };
}

/** Plan genehmigen → Phase „bauen" (Ausführung folgt in Teil 3). */
export function genehmigePlan(id: string) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), id);
    if (!run || !run.plan) return;
    run.schritte = run.plan.schritte.map((s) => ({ titel: s.titel, werkzeug: s.werkzeug, pfad: s.pfad, status: "offen" }));
    run.phase = "bauen";
    run.status = "laufend";
    protokoll(run, "Plan genehmigt — bereit zum Bauen.");
  };
}

/** Ergebnis eines ausgeführten Schritts festhalten + ins Trust-Ledger verbuchen (Teil 3). */
export function setzeSchrittErgebnis(runId: string, index: number, erg: { status: "ok" | "fehler" | "uebersprungen"; detail: string; versionId?: string; dauerMs?: number; erstellt?: boolean }) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), runId);
    if (!run || !run.schritte[index]) return;
    const s = run.schritte[index];
    s.status = erg.status;
    s.detail = erg.detail;
    if (erg.versionId) s.versionId = erg.versionId;
    if (erg.dauerMs !== undefined) s.dauerMs = erg.dauerMs; // ⏱ 500er #401
    if (erg.erstellt !== undefined) s.erstellt = erg.erstellt; // für korrekten Rollback (nur echt Neue löschen)
    // Trust-Ledger: jeder Bau-Schritt wird verbucht (watch→queue→auto).
    verbucheAktion(db, `redmax:${s.werkzeug || "schritt"}`, `🔨 ${s.titel}`, erg.status !== "fehler", [erg.detail]);
    protokoll(run, `Schritt „${s.titel}": ${erg.status} — ${erg.detail}`);
  };
}

/** Nach dem Bauen → Verify-Phase. */
export function zumVerify(runId: string) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), runId);
    if (!run) return;
    run.phase = "verify";
    protokoll(run, "Bauen abgeschlossen — Verify.");
  };
}

/** Run übernehmen → fertig (Bericht folgt in Teil 4). */
export function uebernehmeRun(runId: string) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), runId);
    if (!run) return;
    run.status = "fertig";
    run.phase = "bericht";
    protokoll(run, "Änderungen übernommen.");
  };
}

export function verwerfeRun(id: string) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), id);
    if (!run) return;
    run.status = "verworfen";
    protokoll(run, "Run verworfen.");
  };
}

/** 🧠 RED CEO — Rats-Urteile zum Plan festhalten (Teil 11, rein beratend). */
export function setzeRat(runId: string, urteile: RedMaxRatUrteil[]) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), runId);
    if (!run) return;
    run.rat = urteile;
    const rot = urteile.filter((u) => u.ampel === "rot").length;
    const gelb = urteile.filter((u) => u.ampel === "gelb").length;
    protokoll(run, `RED CEO — Rat eingeholt: ${urteile.length} Urteile${rot ? `, ${rot} Blocker` : gelb ? `, ${gelb} Vorbehalt` : ", einstimmig grün"}.`);
  };
}

/** Research-Quellen an einen Run anhängen (Teil 2). */
export function speichereResearch(id: string, quellen: { quelle: string; text: string }[]) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), id);
    if (!run) return;
    run.research = [...(run.research || []), ...quellen].slice(0, 10);
    protokoll(run, `Research: ${quellen.length} Quelle(n) hinzugefügt.`);
  };
}

export function markiereFehler(id: string, text: string) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), id);
    if (!run) return;
    run.status = "fehler";
    protokoll(run, "Fehler: " + text.slice(0, 200));
  };
}

export function setzePrUrl(runId: string, url: string) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), runId);
    if (run) { run.prUrl = url; protokoll(run, "PR erstellt: " + url); }
  };
}

export function loescheRun(id: string) {
  return (db: DB) => {
    const s = redmaxState(db);
    s.runs = s.runs.filter((r) => r.id !== id);
  };
}

/* ===== Memory-Priorisierung — Nutzer-Schwerpunkte für den Planner (Teil 2) ===== */
export function plannerKontext(db: DB): string {
  try {
    const dna = baueKnowledgeDna(db);
    const themen = dna.themen.slice(0, 5).map((t) => `#${t.tag}`).join(", ");
    return `Nutzer-Schwerpunkte (zur Priorisierung berücksichtigen): ${themen || "—"}. ${dna.zusammenfassung}`.replace(/\*\*/g, "").slice(0, 500);
  } catch (e) {
    // welle38: nicht still schlucken — ein kaputtes Knowledge-DNA wäre sonst unauffindbar.
    console.warn("[RED MAX] plannerKontext: Knowledge-DNA nicht lesbar —", e instanceof Error ? e.message : e);
    return "Nutzer-Schwerpunkte: —";
  }
}

/* ===== Planner — versteht das Ziel und erstellt einen Plan (kiChat → JSON) ===== */
export async function versteheZiel(db: DB, ziel: string): Promise<RedMaxPlan> {
  // Rollen-Persona: der volle ATLAS-Prompt (Rolle/Ziele/Regeln/Doktrin/Gedächtnis) + JSON-Zwang.
  const atlas = findAgent("cto");
  const persona = atlas ? baueSystemPrompt(atlas, db) : "Du bist ATLAS, Planer & Architekt von BABAT RED.";
  const system = [
    persona,
    "",
    "AUFGABE ALS RED-MAX-PLANNER: Zerlege das Ziel in einen konkreten, umsetzbaren Plan für ein lokales Code-Projekt.",
    "Antworte AUSSCHLIESSLICH mit EINEM JSON-Objekt in genau diesem Format:",
    `{"ziel":"<präzises Ziel>","module":["betroffenes Modul", "..."],"vorhanden":"<was existiert schon>","fehlt":"<was fehlt>","risiken":["Risiko", "..."],"schritte":[{"titel":"<kurz>","werkzeug":"edit|create|analyse","pfad":"relativer/pfad.ts","begruendung":"<warum>"}]}`,
    "Höchstens 8 Schritte, konkret und in sinnvoller Reihenfolge. Deutsch. KEINE Einleitung, KEIN Text drumherum — nur das JSON-Objekt.",
  ].join("\n");
  const frage = `Ziel des Nutzers: ${ziel.trim().slice(0, 600)}\n\n${plannerKontext(db)}`;
  const antwort = await ollamaEinzelAnfrage(db, system, frage);
  let plan = ziehPlan(antwort, ziel);
  if (!plan.schritte.length) {
    // Reparatur-Versuch: EIN Nachfrage-Aufruf, der dem Modell sein eigenes (kaputtes) Ergebnis
    // zurückspiegelt und exakt das JSON-Schema wiederholt — deutlich billiger als den ganzen
    // Plan neu zu erfinden, und behebt die häufigsten Fälle (Markdown-Codezaun, Vor-/Nachtext).
    const reparaturFrage = [
      `Deine letzte Antwort war KEIN gültiges JSON im geforderten Format:`,
      "```",
      antwort.slice(0, 800),
      "```",
      `Antworte JETZT NUR mit dem korrigierten JSON-Objekt (gleiches Schema, gleiches Ziel „${ziel.trim().slice(0, 200)}"). Kein Codezaun, keine Erklärung, kein Text davor/danach.`,
    ].join("\n");
    try {
      const reparatur = await ollamaEinzelAnfrage(db, system, reparaturFrage);
      const repariert = ziehPlan(reparatur, ziel);
      if (repariert.schritte.length) plan = repariert;
    } catch {
      /* Reparatur-Aufruf fehlgeschlagen — unten greift die reguläre Fehlermeldung */
    }
  }
  if (!plan.schritte.length) throw new KiFehler("leer", "Der Planer hat keinen verwertbaren Plan geliefert (auch nicht nach Reparatur-Versuch). Bitte KI-Anbieter prüfen (RED AI) oder Ziel schärfer formulieren.");
  return plan;
}

/** Entfernt Markdown-Codezäune (```json ... ``` / ``` ... ```) um das eigentliche JSON. */
function ohneCodezaun(text: string): string {
  const m = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return m ? m[1] : text;
}

/** Robuste JSON-Extraktion (Muster parseKarten): Codezaun entfernen, dann erstes {...} greifen. */
export function ziehPlan(text: string, ziel: string): RedMaxPlan {
  const bereinigt = ohneCodezaun(text);
  const start = bereinigt.indexOf("{");
  const end = bereinigt.lastIndexOf("}");
  const leer: RedMaxPlan = { ziel, module: [], vorhanden: "", fehlt: "", risiken: [], schritte: [] };
  if (start < 0 || end <= start) return leer;
  try {
    const o = JSON.parse(bereinigt.slice(start, end + 1)) as Record<string, unknown>;
    const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean) : []);
    const schritte = Array.isArray(o.schritte)
      ? (o.schritte as unknown[])
          .map((x) => {
            const s = x as Record<string, unknown>;
            const titel = typeof s.titel === "string" ? s.titel.trim() : "";
            const werkzeug = typeof s.werkzeug === "string" ? s.werkzeug.trim() : "analyse";
            const pfad = typeof s.pfad === "string" ? s.pfad.trim() : undefined;
            const begruendung = typeof s.begruendung === "string" ? s.begruendung.trim() : undefined;
            return { titel, werkzeug, pfad, begruendung };
          })
          .filter((s) => s.titel)
          .slice(0, 8)
      : [];
    return {
      ziel: typeof o.ziel === "string" && o.ziel.trim() ? o.ziel.trim() : ziel,
      module: strArr(o.module),
      vorhanden: typeof o.vorhanden === "string" ? o.vorhanden.trim() : "",
      fehlt: typeof o.fehlt === "string" ? o.fehlt.trim() : "",
      risiken: strArr(o.risiken),
      schritte,
    };
  } catch {
    return leer;
  }
}

/* ===== Auto-Weiter + Trust-Tier (Teil 4) ===== */
export function setzeAutoWeiter(an: boolean) {
  return (db: DB) => {
    redmaxState(db).autoWeiter = an;
  };
}

/** RED MAXs eigener Vertrauens-Tier aus allen bisherigen Bau-Schritten
 * (watch→queue→auto). Steuert, ob Auto-Weiter am Ende automatisch übernehmen darf. */
export function redmaxTier(db: DB): TrustTier {
  const runs = leseRedMax(db).runs;
  let laeufe = 0;
  let ok = 0;
  for (const r of runs) {
    // Verworfene (zurückgerollte) Runs zählen NICHT als Erfolg — sonst klettert der
    // Trust-Tier auf „auto", obwohl der Nutzer die Ergebnisse abgelehnt hat.
    if (r.status === "verworfen") continue;
    for (const s of r.schritte) {
      if (s.status === "ok" || s.status === "fehler") {
        laeufe++;
        if (s.status === "ok") ok++;
      }
    }
  }
  return berechneTier(laeufe, ok);
}

/* ===== Reporter (Teil 4) ===== */
export function baueBericht(run: RedMaxRun): string {
  const ok = run.schritte.filter((s) => s.status === "ok");
  const fehler = run.schritte.filter((s) => s.status === "fehler");
  const uebersprungen = run.schritte.filter((s) => s.status === "uebersprungen");
  const zeilen: string[] = [];
  zeilen.push(`**Ziel:** ${run.ziel}`);
  zeilen.push(`**Ergebnis:** ${ok.length} erledigt · ${fehler.length} Fehler · ${uebersprungen.length} übersprungen`);
  if (ok.length) {
    zeilen.push("");
    zeilen.push("**Geänderte Dateien:**");
    for (const s of ok) if (s.pfad) zeilen.push(`- \`${s.pfad}\` — ${s.detail || "geändert"}`);
  }
  if (fehler.length) {
    zeilen.push("");
    zeilen.push("**Nicht umgesetzt:**");
    for (const s of fehler) zeilen.push(`- ${s.titel}${s.detail ? ` (${s.detail})` : ""}`);
  }
  if (run.research?.length) {
    zeilen.push("");
    zeilen.push(`**Research:** ${run.research.length} Quelle(n) berücksichtigt.`);
  }
  zeilen.push("");
  zeilen.push("_Hinweis: echte Tests/Builds/Commits sind im Browser nicht ausführbar — extern (Sidecar/Nutzer)._");
  return zeilen.join("\n");
}

/** Bericht in die heutige Daily-Notiz schreiben (idempotenter Abschnitt) + am Run merken. */
export function schreibeBericht(runId: string) {
  return (db: DB) => {
    const run = findeRun(redmaxState(db), runId);
    if (!run) return;
    const bericht = baueBericht(run);
    run.bericht = bericht;
    try {
      const { id, mutator } = holeOderErstelleDaily(db);
      mutator?.(db);
      const notiz = _leseRedOs(db).notizen.find((n) => n.id === id);
      if (notiz) updateNotiz(id, { inhalt: setzeAbschnitt(notiz.inhalt, "🤖 RED MAX Bericht", bericht) })(db);
    } catch {
      /* Bericht bleibt am Run, auch wenn das Vault-Schreiben scheitert */
    }
    // 🧠 Langzeit-Memory: EIN konsolidierter Fakt je Run (nur Bau-Metadaten, nichts Privates).
    try {
      const ok = run.schritte.filter((s) => s.status === "ok");
      const fehler = run.schritte.filter((s) => s.status === "fehler");
      const pfade = ok.map((s) => s.pfad).filter(Boolean).slice(0, 6).join(", ");
      const datum = new Date().toLocaleDateString("de-CH");
      addFakt(`RED MAX (${datum}): Ziel „${run.ziel.slice(0, 120)}" — ${ok.length} Datei(en) geändert${pfade ? ` (${pfade})` : ""}${fehler.length ? `, ${fehler.length} Fehler` : ""}.`, "redmax")(db);
    } catch {
      /* Memory-Schreiben darf den Bericht nie brechen */
    }
    protokoll(run, "Tagesbericht geschrieben.");
  };
}

/** Zuletzt gelernte RED-MAX-Fakten (aus dem Langzeit-Gedächtnis).
 * welle38: primär über das typisierte `art`-Feld; der Text-Präfix bleibt als
 * Fallback für Alt-Fakten, die vor dem Feld geschrieben wurden. */
export function redmaxFakten(db: DB): string[] {
  return (_leseRedOs(db).memory?.langzeit ?? [])
    .filter((f) => f.art === "redmax" || f.text.startsWith("RED MAX"))
    .slice(-8)
    .reverse()
    .map((f) => f.text);
}

/* ===== Fortschritt (für Dashboard) ===== */
export function phasenIndex(phase: RedMaxPhase): number {
  return Math.max(0, PHASEN.findIndex((p) => p.id === phase));
}
export function fortschrittProzent(run: RedMaxRun | null): number {
  if (!run) return 0;
  if (run.status === "fertig") return 100;
  return Math.round((phasenIndex(run.phase) / (PHASEN.length - 1)) * 100);
}
