/* ============================================================
 * 🌍 RED i18n-Kern (Blueprint ARCH-015 light) — die EINE Stelle
 * für Übersetzungen. Bewusst OHNE Framework (keine Dependency):
 * `t(key, fallback)` schlägt im Wörterbuch der aktiven Sprache
 * nach; Deutsch ist der implizite Fallback (= der Quelltext).
 * Heute kuratiert: Kurmancî (Hawar) für die komplette Navigations-
 * und Shell-Ebene. Modul-INHALTE ziehen schrittweise ein — jede
 * neue Übersetzung kommt NUR hier dazu.
 * ============================================================ */

export type I18nSprache = "de" | "ku";

/** Kuratiertes Kurmancî-Wörterbuch (Navigations-/Shell-Ebene). */
const KU: Record<string, string> = {
  // — Shell —
  "shell.suche": "Lêgerîn",
  "shell.profil": "Profîl",
  "shell.einstellungen": "Mîheng",
  // — Domänen —
  "domain.home": "Mal", "domain.learning": "Fêrbûn", "domain.brain": "Mejî",
  "domain.finance": "Pere", "domain.health": "Tenduristî", "domain.projects": "Proje",
  "domain.documents": "Belge", "domain.universe": "Gerdûn", "domain.ai": "Hişê çêkirî",
  "domain.tools": "Amûr", "domain.settings": "Mîheng", "domain.calendar": "Salname",
  // — Sichtbare Gruppen-/Neu-Tabs (Nachzug #491 — die Nav zeigt heute diese IDs;
  //   nur sichere Übersetzungen, alles andere fällt bewusst auf Deutsch zurück) —
  "tab.lernheute": "Îro", "tab.schuleelektro": "Dibistan û Elektrîk",
  "tab.sprachen": "Ziman", "tab.lernwerkstatt": "Atolye",
  "tab.kalenderheute": "Îro", "tab.kalenderwoche": "Hefte", "tab.kalendermonat": "Meh",
  "tab.kalenderjahr": "Sal", "tab.kalenderagenda": "Rojev", "tab.kalenderanalyse": "Analîz",
  "tab.music": "Muzîk", "tab.homemehr": "Zêdetir", "tab.unterwegs": "Li rê",
  "tab.knowledge": "Nîşe", "tab.notizen": "Nîşe", "tab.brainanalyse": "Analîza mejî",
  "tab.universum": "Gerdûn", "tab.welten": "Cîhan", "tab.weltkarte": "Nexşeya cîhanê",
  "tab.aichat": "Axaftin", "tab.system": "Pergal", "tab.kontrolle": "Kontrol",
  "tab.schutz": "Parastin", "tab.koerper": "Beden", "tab.sicherheit": "Ewlehî",
  "tab.planung": "Plan", "tab.routinen": "Rûtîn", "tab.datenbank": "Danegeh",
  "tab.werkstaetten": "Atolye",
  // — Home —
  "tab.dashboard": "Dashborda", "tab.home": "Mal", "tab.discover": "Vedîtin",
  "tab.wrapped": "Kurteya salê", "tab.erfolge": "Serkeftin", "tab.missionen": "Erk",
  "tab.statistik": "Amar", "tab.wochenfilm": "Fîlma hefteyê", "tab.zeitmaschine": "Makîneya demê",
  "tab.energie": "Enerjî", "tab.zukunft": "Pêşeroj", "tab.lifegps": "GPS-a jiyanê",
  "tab.zeitkapsel": "Kapsula demê", "tab.atlas": "Atlas", "tab.reisen": "Ger",
  "tab.neu": "Nû", "tab.pings": "Bîranîn",
  // — Learning —
  "tab.learning": "Giştî", "tab.lernen": "Fêrbûn", "tab.lexis": "Lexis",
  "tab.flashcards": "Kartên bîrê", "tab.challenges": "Pêşbazî", "tab.lexisstats": "Amar",
  "tab.lexisgraph": "Tora fêrbûnê",
  "tab.wordgalaxy": "Galaksiya peyvan", "tab.reader": "Xwendin", "tab.recall": "Bibîranîn",
  "tab.path": "Rê", "tab.lernstoff": "Naveroka fêrbûnê", "tab.exam": "Ezmûn",
  "tab.pruefungscoach": "Rahêner", "tab.tutor": "Mamosta", "tab.arena": "Arena",
  "tab.lernlabor": "Laboratûara fêrbûnê", "tab.werkstatt": "Atolyeya kartan",
  "tab.autokarten": "Kartên otomatîk", "tab.konjugation": "Kêşana lêkeran",
  "tab.sprachlabor": "Laboratûara zimên", "tab.sprachreport": "Rapora zimên",
  "tab.schule": "Dibistan", "tab.elektriker": "Elektrîkvan",
  // — Brain —
  "tab.zwilling": "Cêwiyê min", "tab.wissen": "Nîşe", "tab.versionen": "Guhertoyên nîşeyan",
  "tab.reasoning": "Ramankirin", "tab.memoryrank": "Rêza bîrê", "tab.dna": "DNA-ya zanînê",
  "tab.verbindungen": "Girêdan", "tab.luecken": "Valahiyên zanînê", "tab.widerspruch": "Dijberî",
  "tab.chancen": "Derfet", "tab.zins": "Faîza zanînê", "tab.wiki": "Wîkî",
  "tab.handbuch": "Destûr", "tab.mentor": "Rêber", "tab.muster": "Sî",
  "tab.lesestoff": "Tora pirtûkan", "tab.gedankenkette": "Zincîra raman", "tab.essenz": "Cewher",
  "tab.wissensgraph": "Grafa zanînê", "tab.gargantua": "Gargantua", "tab.memory": "Bîr",
  "tab.suche": "Lêgerîn", "tab.explorer": "Vedîtker", "tab.puzzle": "Puzzle",
  // — Projects —
  "tab.projects": "Giştî", "tab.ziele": "Armanc", "tab.inventar": "Envanter",
  "tab.business": "Karsazî", "tab.contentplan": "Plana naverokê", "tab.kalender": "Salname",
  "tab.baustelle": "Şantiye", "tab.erinnerungen": "Bîranîn", "tab.wochenplan": "Plana hefteyê",
  "tab.gewohnheiten": "Adet", "tab.fokus": "Bal", "tab.alltaghelfer": "Alîkarê rojane",
  "tab.auto": "Otomobîl", "tab.buecher": "Pirtûk", "tab.rezepte": "Rêçete",
  "tab.mealplan": "Plana xwarinê", "tab.einkaufsliste": "Lîsteya kirînê",
  "tab.kontakte": "Têkilî", "tab.tagebuch": "Rojane",
  // — Finance —
  "tab.finance": "Giştî", "tab.finanzen": "Pere", "tab.investai": "Veberhênan",
  "tab.tradingjournal": "Rojnameya bazirganiyê", "tab.budget": "Budce",
  // — Health —
  "tab.health": "Giştî", "tab.gesundheit": "Tenduristî", "tab.anatomy": "Anatomî",
  "tab.intima": "Intima", "tab.wohl": "Xweşî", "tab.notfall": "Awarte", "tab.survival": "Jiyanparêzî",
  // — Documents —
  "tab.documents": "Giştî", "tab.dokumente": "Belge", "tab.pdftools": "Amûrên PDF",
  "tab.datenschutz": "Parastina daneyan", "tab.datenkontrolle": "Kontrola daneyan",
  // — Universe —
  "tab.realm": "Welat", "tab.universe": "Gerdûn", "tab.metro": "Metro", "tab.city": "Bajar",
  "tab.museum": "Muze", "tab.galerie": "Galerî", "tab.earth": "Erd", "tab.ocean": "Okyanûs",
  "tab.space": "Feza", "tab.singularity": "Singularîte", "tab.digitaltwin": "Cêwiyê dîjîtal",
  "tab.explorer3d": "Vedîtkerê 3D", "tab.verbunden": "Girêdayî",
  // — AI —
  "tab.council": "Giştî", "tab.agenten": "Ajan", "tab.automationen": "Otomasyon",
  "tab.autopilot": "Otopîlot", "tab.cockpit": "Kokpît", "tab.conductor": "Rêvebir",
  "tab.creator": "Afirîner", "tab.entscheidung": "Biryar", "tab.ops": "Ops",
  "tab.persona": "Persona", "tab.prompts": "Prompt", "tab.rat": "Şêwir",
  "tab.redmax": "RED MAX", "tab.simulator": "Sîmulator", "tab.skills": "Behre",
  "tab.trust": "Bawerî", "tab.voice": "Deng", "tab.redos": "RED OS", "tab.kernel": "Kernel",
  // — Tools —
  "tab.tools": "Giştî", "tab.builder": "Avaker", "tab.drone": "Drone", "tab.electric": "Elektrîk",
  "tab.engineer": "Endezyar", "tab.garage": "Garaj", "tab.home3d": "Mala 3D", "tab.lab": "Lab",
  "tab.redcode": "RED Code", "tab.robotics": "Robotîk", "tab.sidecars": "Sidecars",
  "tab.werkzeug": "Amûr", "tab.crawl": "Lêgerîna torê", "tab.webagent": "Ajanê webê",
  "tab.audionotiz": "Nîşeya deng",
  // — Settings —
  "tab.settings": "Giştî", "tab.einstellungen": "Mîheng", "tab.cloud": "Ewr",
  "tab.ecosystem": "Ekosîstem", "tab.onboarding": "Destpêk", "tab.palette": "Reng",
  "tab.passwort": "Şîfre", "tab.shortcuts": "Kurterê", "tab.fehlerlog": "Tomara çewtiyan",
  "tab.module": "Modul", "tab.leistung": "Performans", "tab.papierkorb": "Sepeta çopê",
};

const WOERTERBUECHER: Record<Exclude<I18nSprache, "de">, Record<string, string>> = { ku: KU };

let aktiveSprache: I18nSprache = "de";

export function setzeSprache(s: I18nSprache) {
  aktiveSprache = s;
  window.dispatchEvent(new Event("red-i18n"));
}

export function sprache(): I18nSprache {
  return aktiveSprache;
}

/** Übersetzung nachschlagen; Deutsch (= fallback) wenn nichts kuratiert ist. */
export function t(key: string, fallback: string): string {
  if (aktiveSprache === "de") return fallback;
  return WOERTERBUECHER[aktiveSprache]?.[key] ?? fallback;
}
