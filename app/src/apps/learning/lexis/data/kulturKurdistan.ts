/* 🎭 RED LEXIS — Kultur-Bereich (Vision 2.0, Säule 9).
 * Kuratierte Einführungs-Artikel zu kurdischer Kultur, je mit Wort-
 * Verweisen ins Lexikon (Sprache + Kultur verbunden). v1: sorgfältig
 * kuratierte Kurzfassungen — Vertiefung (Bilder, Audio, Karten) folgt. */

export type KulturArtikel = {
  id: string;
  titel: string;
  ico: string;
  kurz: string;
  text: string;
  /** Wörter aus dem Lexikon, die zu diesem Artikel gehören. */
  woerter: string[];
};

export const KULTUR_ARTIKEL: KulturArtikel[] = [
  {
    id: "newroz", titel: "Newroz — das kurdische Neujahr", ico: "🔥",
    kurz: "21. März: Feuer, Frühling, Freiheit.",
    text: "Newroz („neuer Tag“) ist das wichtigste kurdische Fest und markiert den Frühlingsbeginn am 21. März. Der Legende nach befreite der Schmied Kawa das Volk vom Tyrannen Dehak und entzündete auf den Bergen ein Feuer als Zeichen des Sieges. Bis heute springen Menschen über Newroz-Feuer, tragen bunte Kleidung und tanzen Govend. Newroz steht für Erneuerung, Widerstand und Hoffnung — und ist für viele Kurden zugleich ein Symbol der eigenen Identität.",
    woerter: ["Newroz", "agir", "cejn", "govend", "bihar"],
  },
  {
    id: "dengbej", titel: "Dengbêj — die singenden Erzähler", ico: "🎙",
    kurz: "Epen, die nur als Stimme überlebten.",
    text: "Dengbêj (deng = Stimme, bêj = Sagender) sind epische Sänger, die Geschichte, Liebe und Krieg in langen, frei vorgetragenen Gesängen überliefern — oft ohne Instrumente. Epen wie „Memê Alan“ oder „Siyabend û Xecê“ überlebten Jahrhunderte nur durch diese mündliche Tradition, gerade auch in Zeiten, in denen die kurdische Sprache verboten war. Berühmte Dengbêj wie Şakiro oder Karapetê Xaço gelten als lebende Archive. In Diyarbakır (Amed) gibt es heute ein eigenes Dengbêj-Haus.",
    woerter: ["dengbêj", "stran", "çîrok", "dîrok"],
  },
  {
    id: "govend", titel: "Govend — der Tanz der Gemeinschaft", ico: "💃",
    kurz: "Hand in Hand, Schulter an Schulter.",
    text: "Govend ist der kurdische Reihentanz: Alle fassen sich an den Händen oder Schultern, die Reihe bewegt sich in Schritten und Kicks im Rhythmus von Def (Trommel) und Zirne (Schalmei). Die erste Person führt und schwenkt ein Tuch (destmal). Es gibt Dutzende regionale Varianten — mal langsam und würdevoll, mal schnell und wild. Keine Hochzeit, kein Newroz ohne Govend: Der Tanz macht aus vielen Einzelnen eine Gemeinschaft.",
    woerter: ["govend", "dawet", "def û zirne", "muzîk"],
  },
  {
    id: "regionen", titel: "Regionen & Dialekte", ico: "🗺",
    kurz: "Kurmancî, Soranî, Zazakî — eine Sprache, viele Stimmen.",
    text: "Kurdisch wird in mehreren großen Varietäten gesprochen: Kurmancî (Nordkurdisch, lateinisches Hawar-Alphabet) ist die größte; Soranî (Zentralkurdisch) wird arabisch-basiert geschrieben; dazu kommen Zazakî, Badînî und Hewramî. Die Regionen heißen nach den Himmelsrichtungen: Bakur (Norden), Başûr (Süden), Rojava (Westen — wörtlich „Sonnenuntergang“) und Rojhilat (Osten — „Sonnenaufgang“). Wer die Dialekte vergleicht, entdeckt spannende Muster — RED LEXIS zeigt Soranî-Varianten direkt am Wort.",
    woerter: ["ziman", "welat", "roj"],
  },
  {
    id: "kueche", titel: "Küche — von Nan bis Dolme", ico: "🍲",
    kurz: "Brot ist heilig, Gäste sind König.",
    text: "Die kurdische Küche ist Berg- und Bauernküche: frisches Fladenbrot (nan) aus dem Tandûr-Ofen, Reis mit Fleisch (birinc û goşt), gefülltes Gemüse (dolme), Joghurtgerichte, Käse aus dem Dorf und im Sommer Berge von Obst — Trauben, Granatäpfel, Feigen. Brot gilt als heilig und wird niemals weggeworfen. Gegessen wird gemeinsam, und der Satz „Were şîvê!“ (Komm zum Abendessen!) ist keine Floskel, sondern eine ernst gemeinte Einladung.",
    woerter: ["nan", "birinc", "goşt", "penîr", "hinar", "şîv"],
  },
  {
    id: "gastfreundschaft", titel: "Mêvanperwerî — Gastfreundschaft", ico: "🏠",
    kurz: "Der Gast ist eine Ehre, kein Aufwand.",
    text: "Gastfreundschaft (mêvanperwerî) ist eine der höchsten kurdischen Tugenden. Ein Gast bekommt den besten Platz, das beste Essen und endlosen Tee — und zwar zuerst, bevor er überhaupt fragen kann. Traditionell durfte ein Gast drei Tage bleiben, ohne dass man ihn nach dem Grund seines Besuchs fragte. Viele Redewendungen spiegeln das: „Mêvan mêvanê Xwedê ye“ — der Gast ist ein Gast Gottes.",
    woerter: ["mêvan", "mêvanperwerî", "çay", "mal"],
  },
  {
    id: "literatur", titel: "Literatur — von Ehmedê Xanî bis heute", ico: "📚",
    kurz: "„Mem û Zîn“: das Nationalepos von 1695.",
    text: "Ehmedê Xanî schrieb 1695 mit „Mem û Zîn“ das kurdische Nationalepos — eine tragische Liebesgeschichte, die zugleich als frühes Plädoyer für die kurdische Eigenständigkeit gelesen wird. Weitere Klassiker sind Melayê Cizîrî (Lyrik) und Feqiyê Teyran. Im 20. Jahrhundert prägten Celadet Alî Bedirxan (Erfinder des Hawar-Alphabets, in dem du hier lernst!) und die Zeitschrift „Hawar“ die moderne Schriftsprache. Heute schreiben Autorinnen und Autoren auf Kurmancî und Soranî Romane, Lyrik und Kinderbücher.",
    woerter: ["pirtûk", "ziman", "xwendin", "nivîsandin"],
  },
  {
    id: "musik", titel: "Musik & Instrumente", ico: "🎶",
    kurz: "Def û zirne, Tembûr und moderne Klänge.",
    text: "Ohne Def (Rahmentrommel) und Zirne (Schalmei) startet kein Fest — ihr durchdringender Klang trägt den Govend. Dazu kommen die Langhalslaute Tembûr (Saz), die Flöte Bilûr der Hirten und die Kemençe. Von Dengbêj-Gesängen über Şivan Perwer und Ciwan Haco bis zu moderner Popmusik: Kurdische Musik war immer auch Träger von Sprache und Geschichte — besonders in Zeiten, in denen Singen auf Kurdisch verboten war.",
    woerter: ["muzîk", "def û zirne", "stran", "dengbêj"],
  },
  {
    id: "sprichwoerter", titel: "Sprichwörter — Weisheit in einem Satz", ico: "🦉",
    kurz: "Gotinên pêşiyan: die Worte der Vorfahren.",
    text: "Kurdische Sprichwörter (gotinên pêşiyan — „Worte der Vorfahren“) verdichten Erfahrung in Bilder: „Dilê şivan bixwaze, ji nêrî şîr derdixe“ (Wenn das Herz des Hirten es will, melkt er sogar den Ziegenbock — Wille versetzt Berge). „Hevalê rast di roja teng de tê naskirin“ (Den wahren Freund erkennt man am schweren Tag). „Zimanê şîrîn, mar ji qulê derdixe“ (Eine süße Zunge lockt die Schlange aus dem Loch — Freundlichkeit öffnet alle Türen).",
    woerter: ["gotin", "dost", "ziman", "dil"],
  },
  {
    id: "kleidung", titel: "Tracht — Şal û şepik, Kiras û fistan", ico: "👘",
    kurz: "Farben, die Herkunft erzählen.",
    text: "Die traditionelle Männertracht besteht aus Şal û şepik (weite Hose und Jacke) mit breiter Stoffschärpe (şûtik) und Kopftuch (cemedanî). Frauen tragen farbenprächtige Kleider (fistan) mit Pailletten, Gold und einer Schärpe — je nach Region in eigenen Farben und Mustern. Zu Newroz und Hochzeiten holen auch junge Leute in den Städten die Tracht hervor: Kleidung ist sichtbare Identität.",
    woerter: ["cejn", "dawet", "reng", "rengîn"],
  },
  {
    id: "persoenlichkeiten", titel: "Persönlichkeiten", ico: "⭐",
    kurz: "Von Saladin bis Şivan Perwer.",
    text: "Bekannte Persönlichkeiten kurdischer Herkunft prägen Geschichte und Gegenwart: Selahedînê Eyûbî (Saladin, 12. Jh.), der Dichter Ehmedê Xanî, der Sprachreformer Celadet Alî Bedirxan, die Sängerin Ayşe Şan, der Sänger Şivan Perwer, die Schriftstellerin und Politikerin Leyla Zana und der Regisseur Yılmaz Güney. Ihre Geschichten sind zugleich ein Spaziergang durch die kurdische Geschichte — jede Biografie ein Kapitel.",
    woerter: ["dîrok", "stran", "welat"],
  },
  {
    id: "feste", titel: "Feste & Bräuche im Jahreslauf", ico: "🎉",
    kurz: "Cejn, Hochzeiten und der Rhythmus des Jahres.",
    text: "Neben Newroz (21. März) prägen religiöse Feste (cejn) und vor allem Hochzeiten (dawet) das Jahr — traditionell mehrtägige Feste mit hunderten Gästen, Govend bis in die Nacht und Def û zirne. Zu Bräuchen gehören das Färben von Eiern zu Frühlingsfesten, Segensformeln wie „Cejna te pîroz be!“ (Frohes Fest!) und die Ehrung der Älteren: Ihnen küsst man zur Begrüßung die Hand.",
    woerter: ["cejn", "dawet", "pîroz", "govend"],
  },
];
