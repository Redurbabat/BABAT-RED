import type { DB } from "../../../../database/schema";
import { lex, lexSprache, leseLexis } from "./LexisService";
import { ersteGrapheme } from "../../../../utils/text";

export function istGueltigerThemenname(name: string): boolean {
  return Boolean(name.trim()) && !["__proto__", "prototype", "constructor"].includes(name.trim());
}

/** PR #385: rename only the chosen language; preserve SRS and all word IDs. */
export function benenneThemaUm(alt: string, neu: string, code?: string) {
  return (db: DB) => {
    const name = neu.trim();
    if (!istGueltigerThemenname(name) || !alt || alt === name) return;
    const s = lexSprache(db, code);
    for (const wort of s.woerter) if (wort.thema === alt) wort.thema = name;
    const emojis = lex(db).themaEmojis;
    if (emojis && Object.hasOwn(emojis, alt) && !Object.hasOwn(emojis, name)) emojis[name] = emojis[alt];
    // The old emoji may still belong to another language's topic: do not delete.
  };
}
export function setzeThemaEmoji(thema: string, emoji: string) {
  return (db: DB) => {
    if (!istGueltigerThemenname(thema)) return;
    const l = lex(db);
    l.themaEmojis ??= {};
    const wert = ersteGrapheme(emoji.trim(), 2);
    if (wert) l.themaEmojis[thema] = wert;
    else delete l.themaEmojis[thema];
  };
}
export function themaEmoji(db: DB, thema: string): string | undefined {
  const emojis = leseLexis(db).themaEmojis;
  return emojis && Object.hasOwn(emojis, thema) && typeof emojis[thema] === "string" ? emojis[thema] : undefined;
}
export function sprachFortschritt(db: DB): Record<string, { woerter: number; gefestigt: number }> {
  return Object.fromEntries(Object.entries(leseLexis(db).sprachen).map(([code, sp]) => [code, {
    woerter: sp?.woerter?.length ?? 0, gefestigt: (sp?.woerter ?? []).filter(w => (w.srsWdh ?? 0) >= 2).length,
  }]));
}
const EMOJI_KEYS: [RegExp, string][] = [
  [/wasser|trink|regen|meer|see|fluss/i, "💧"], [/brot|essen|nahrung|mahl/i, "🍞"],
  [/apfel|frucht|obst/i, "🍎"], [/haus|wohn|heim|gebäude/i, "🏠"], [/auto|wagen|fahrzeug/i, "🚗"],
  [/hund/i, "🐕"], [/katze/i, "🐈"], [/vogel/i, "🐦"], [/pferd/i, "🐎"], [/fisch/i, "🐟"],
  [/sonne|licht|tag/i, "☀️"], [/mond|nacht/i, "🌙"], [/stern/i, "⭐"], [/feuer|brennen|heiss/i, "🔥"],
  [/baum|wald|pflanze|blume/i, "🌳"], [/berg/i, "⛰️"], [/buch|lesen|lernen/i, "📖"],
  [/geld|kaufen|preis|zahlen/i, "💰"], [/zeit|uhr|stunde/i, "🕐"], [/herz|liebe|lieben/i, "❤️"],
  [/hand|arm|finger/i, "✋"], [/auge|sehen|schauen/i, "👁️"], [/gehen|laufen|weg|strasse|straße/i, "🚶"],
  [/schlafen|bett|müde/i, "😴"], [/kind|baby/i, "👶"], [/frau|mutter/i, "👩"], [/mann|vater/i, "👨"],
  [/arbeit|beruf/i, "🛠️"], [/schule|lehrer|schüler/i, "🏫"], [/musik|lied|singen/i, "🎵"],
  [/kalt|schnee|winter/i, "❄️"], [/gross|groß/i, "🔷"], [/klein/i, "🔹"], [/gut|schön|toll/i, "👍"],
  [/schlecht|böse|schlimm/i, "👎"], [/sprechen|reden|sagen|wort/i, "💬"],
];
export function emojiVorschlag(uebers: string): string { return EMOJI_KEYS.find(([re]) => re.test(uebers))?.[1] ?? ""; }
