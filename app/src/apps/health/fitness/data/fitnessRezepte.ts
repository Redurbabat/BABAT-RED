/* ============================================================
 * 🍳 RED Fitness — Rezept-Katalog (Build-Zeit-Asset, Import-Weg A).
 *
 * Quelle: „SMV Fitness — Recipe Collection No. 01 · 8 High Protein Meals"
 * von Scott Vriens (smvfitness.com). Die Datei wurde vom Nutzer bereitgestellt
 * (Repo-Root) und für seine PRIVATE App eingelesen. Übernommen sind nur die
 * FUNKTIONALEN Rezeptdaten (Zutaten, Näherungs-Makros, knappe Zubereitungs-
 * schritte, Meal-Prep-Hinweis) mit klarer QUELLENANGABE — KEINE Fotos, kein
 * Marketing-/Begleittext. Makros sind Näherungswerte gemäß Quelle.
 *
 * Reproduzierbarkeit: extrahiert aus dem PDF via pymupdf (Text), danach
 * kuratiert/übersetzt. Checksum der Quelle: siehe SMV_PDF_SHA256.
 * ============================================================ */

export interface FitnessKatalogRezept {
  code: string;
  name: string;
  kategorie: "Frühstück" | "Lunch" | "Dinner" | "Snack";
  portionen: number;
  proteinG: number;
  khG: number;
  fettG: number;
  kcal: number;
  zutaten: string[];
  zubereitung: string[];
  mealPrepTipp?: string;
  quelle: string;
}

export const SMV_QUELLE = "SMV Fitness · Scott Vriens · smvfitness.com";
export const SMV_PDF_SHA256 = "d5bdf8bc8416c5c9bbefb5abadb1c2fd6b48f47a1a917dad656657167bac8884";

export const SMV_REZEPTE: FitnessKatalogRezept[] = [
  {
    code: "SMV-01",
    name: "Mixed Berry Cheesecake Protein Oats",
    kategorie: "Frühstück",
    portionen: 1,
    proteinG: 42,
    khG: 52,
    fettG: 14,
    kcal: 510,
    zutaten: [
      "60 g Haferflocken",
      "250 ml Milch nach Wahl",
      "1 Portion Vanille-Proteinpulver",
      "150 g Magerquark oder fettarmer griechischer Joghurt",
      "1 TL Vanilleextrakt",
      "Süßstoff nach Geschmack",
      "80 g gefrorene gemischte Beeren",
      "1 TL Honig oder Ahornsirup",
      "Spritzer Wasser",
      "Topping: extra Beeren, zerbröselte Kekse oder Granola",
    ],
    zubereitung: [
      "Haferflocken mit Milch bei mittlerer Hitze cremig kochen.",
      "Vom Herd nehmen; Proteinpulver, Joghurt, Vanille und Süßstoff einrühren.",
      "Beeren mit Wasser und Honig marmeladig einkochen.",
      "Haferbrei in eine Schale geben, Beerenmasse einswirbeln.",
      "Mit extra Beeren und Keks/Granola toppen.",
    ],
    mealPrepTipp: "2–3 Portionen vorbereiten und kühlen; knusprige Toppings erst vor dem Essen dazugeben.",
    quelle: SMV_QUELLE,
  },
  {
    code: "SMV-02",
    name: "Biscoff Cheesecake Protein Bowl",
    kategorie: "Frühstück",
    portionen: 1,
    proteinG: 38,
    khG: 35,
    fettG: 14,
    kcal: 430,
    zutaten: [
      "250 g fettarmer griechischer Joghurt",
      "1 Portion Vanille-Proteinpulver",
      "1 TL Vanilleextrakt",
      "Süßstoff nach Geschmack",
      "Topping: 1 EL Biscoff-Aufstrich, 1 zerbröselter Biscoff-Keks",
      "80 g Erdbeeren oder gemischte Beeren",
      "optional: Granola",
    ],
    zubereitung: [
      "Joghurt, Proteinpulver, Vanille und Süßstoff cremig verrühren (cheesecake-artig).",
      "Biscoff-Aufstrich 10–15 s in der Mikrowelle anschmelzen und darüber träufeln.",
      "Mit Beeren, zerbröseltem Biscoff-Keks und optional Granola toppen.",
    ],
    mealPrepTipp: "2–3 Bowls vorbereiten; Keks-Topping erst vor dem Essen dazugeben.",
    quelle: SMV_QUELLE,
  },
  {
    code: "SMV-03",
    name: "Crispy Chicken Rice Bowl",
    kategorie: "Lunch",
    portionen: 1,
    proteinG: 48,
    khG: 58,
    fettG: 16,
    kcal: 580,
    zutaten: [
      "150 g gekochter Jasminreis",
      "180 g Hähnchenbrust",
      "1 Tasse Brokkoli",
      "½ Tasse Rotkohl, gehobelt",
      "½ Tasse Karotte, geraspelt",
      "Panade: 10 g Maisstärke, Salz, Pfeffer, Knoblauchpulver, Paprika",
      "Sauce: 1 EL leichte Mayo, 1 TL Sriracha, 1 TL Sojasauce, Spritzer Wasser",
      "Garnitur: Frühlingszwiebel, Sesam",
    ],
    zubereitung: [
      "Hähnchen in mundgerechte Stücke schneiden.",
      "Mit Maisstärke und Gewürzen gleichmäßig wenden.",
      "Im Airfryer bei 200 °C 12–15 min knusprig garen, halbzeitig schütteln.",
      "Reis kochen und Gemüse vorbereiten.",
      "Sauce verrühren.",
      "Bowl mit Reis, Gemüse und Hähnchen anrichten, Sauce darüber; mit Frühlingszwiebel und Sesam.",
    ],
    mealPrepTipp: "Sauce separat lagern; Hähnchen vor dem Essen 3–4 min im Airfryer aufknuspern.",
    quelle: SMV_QUELLE,
  },
  {
    code: "SMV-04",
    name: "Big Mac Beef Bowl",
    kategorie: "Lunch",
    portionen: 1,
    proteinG: 45,
    khG: 52,
    fettG: 22,
    kcal: 620,
    zutaten: [
      "250 g Kartoffeln, gewürfelt",
      "150 g mageres Rinderhack",
      "1 Tasse Eisbergsalat, gehobelt",
      "30 g leichter geriebener Käse",
      "Gewürzgurken und gewürfelte Zwiebel",
      "Sauce: 1 EL leichte Mayo, 1 EL griech. Joghurt, 1 TL Ketchup, 1 TL Senf, 1 TL Gurkenlake, Knoblauch, Paprika",
      "Gewürze: Salz, Pfeffer, Knoblauch-, Zwiebel- und Paprikapulver",
    ],
    zubereitung: [
      "Kartoffeln würfeln, kräftig würzen und im Airfryer bei 200 °C 20–25 min knusprig garen.",
      "Rinderhack in der Pfanne bei mittelhoher Hitze mit Gewürzen anbraten.",
      "Alle Sauce-Zutaten verrühren.",
      "Bowl mit Kartoffeln, Salat, Hack, Käse, Gurken und Zwiebel anrichten.",
      "Großzügig mit Sauce beträufeln.",
    ],
    mealPrepTipp: "Hack und Kartoffeln vorbereiten; Kartoffeln vor dem Servieren 4–5 min aufknuspern, Salat und Sauce separat halten.",
    quelle: SMV_QUELLE,
  },
  {
    code: "SMV-05",
    name: "Sweet Potato Beef & Cottage Cheese Bowl",
    kategorie: "Dinner",
    portionen: 1,
    proteinG: 55,
    khG: 65,
    fettG: 18,
    kcal: 650,
    zutaten: [
      "150 g mageres Rinderhack (5 % Fett)",
      "1 TL geräuchertes Paprikapulver",
      "1 TL Knoblauchpulver",
      "½ TL Kreuzkümmel",
      "½ TL Zwiebelpulver",
      "Salz & Pfeffer, optional Chiliflocken",
      "250 g Süßkartoffel, gewürfelt",
      "150 g körniger Frischkäse (fettarm)",
      "50 g Avocado",
      "50 g Kirschtomaten, gewürfelt",
      "optional: frischer Koriander",
      "Sauce: 25 g Hot Honey ODER 20 g Chipotle-/leichte Burgersauce",
    ],
    zubereitung: [
      "Ofen oder Airfryer auf 200 °C vorheizen.",
      "Süßkartoffel würfeln, mit Salz, Pfeffer, Paprika und Knoblauch würzen und 20–25 min knusprig garen.",
      "Rinderhack mit den Gewürzen bei mittlerer Hitze anbraten.",
      "Süßkartoffel in eine Schale geben; mit Hack, Frischkäse, Avocado und Tomaten belegen.",
      "Mit Sauce vollenden.",
    ],
    mealPrepTipp: "Süßkartoffel und Hack in Menge vorbereiten und getrennt bis 4 Tage lagern; frische Toppings erst nach dem Aufwärmen dazugeben.",
    quelle: SMV_QUELLE,
  },
  {
    code: "SMV-06",
    name: "Loaded Taco Potato Bowl",
    kategorie: "Dinner",
    portionen: 1,
    proteinG: 48,
    khG: 55,
    fettG: 22,
    kcal: 640,
    zutaten: [
      "250 g Kartoffeln, gewürfelt",
      "150 g mageres Rinderhack",
      "1 Tasse Eisbergsalat, gehobelt",
      "30 g leichter geriebener Käse",
      "Salsa und rote Zwiebel",
      "Taco-Gewürz: Knoblauch-, Zwiebel-, Paprikapulver, Kreuzkümmel, Chilipulver, Salz & Pfeffer",
      "Sauce: 1 EL leichte Mayo, 1 EL griech. Joghurt, 1 TL Sriracha, Spritzer Limette",
      "optional: Jalapeños, Avocado, Koriander",
    ],
    zubereitung: [
      "Kartoffeln würfeln, großzügig mit Taco-Gewürz würzen.",
      "Im Airfryer bei 200 °C 20–25 min knusprig garen.",
      "Rinderhack mit restlichem Taco-Gewürz anbraten.",
      "Sauce-Zutaten verrühren.",
      "Bowl mit Kartoffeln, Taco-Hack, Salat, Käse, Salsa und Zwiebel anrichten.",
      "Mit Sauce beträufeln und mit optionalen Toppings vollenden.",
    ],
    mealPrepTipp: "Salat, Salsa und Sauce bis zum Servieren separat halten; Kartoffeln im Airfryer aufknuspern.",
    quelle: SMV_QUELLE,
  },
  {
    code: "SMV-07",
    name: "Frozen Yoghurt Protein Bark",
    kategorie: "Snack",
    portionen: 4,
    proteinG: 20,
    khG: 18,
    fettG: 7,
    kcal: 210,
    zutaten: [
      "500 g fettarmer griechischer Joghurt",
      "1 Portion Vanille-Proteinpulver",
      "1 TL Vanilleextrakt",
      "1 EL Honig oder Ahornsirup",
      "Topping: gemischte Beeren, dunkle Schokostückchen, Granola",
      "optional: Biscoff-Krümel oder Erdnussbutter",
    ],
    zubereitung: [
      "Joghurt, Proteinpulver, Vanille und Honig cremig verrühren.",
      "Gleichmäßig auf ein ausgelegtes Blech streichen.",
      "Mit Beeren, Schokostückchen, Granola und optionalen Toppings belegen.",
      "3–4 h einfrieren, bis fest.",
      "In Stücke brechen und im Gefrierfach lagern.",
    ],
    mealPrepTipp: "Luftdicht im Gefrierfach lagern — schneller High-Protein-Snack für die Woche. Makros pro Portion (4 Portionen).",
    quelle: SMV_QUELLE,
  },
  {
    code: "SMV-08",
    name: "High Protein Banana Bread",
    kategorie: "Snack",
    portionen: 8,
    proteinG: 12,
    khG: 22,
    fettG: 7,
    kcal: 220,
    zutaten: [
      "3 reife Bananen",
      "2 Eier",
      "150 g griechischer Joghurt",
      "1 Portion Vanille-Proteinpulver",
      "140 g Hafermehl",
      "1 TL Zimt",
      "1 TL Vanilleextrakt",
      "1 TL Backpulver",
      "40 g dunkle Schokostückchen",
      "optional: Süßstoff",
    ],
    zubereitung: [
      "Ofen auf 180 °C vorheizen.",
      "Bananen in einer großen Schüssel glatt zerdrücken.",
      "Eier, Joghurt und Vanille einrühren.",
      "Hafermehl, Proteinpulver, Zimt und Backpulver unterheben.",
      "Schokostückchen unterrühren.",
      "Masse in eine ausgelegte Kastenform füllen.",
      "40–45 min goldbraun backen, dann vor dem Schneiden auskühlen lassen.",
    ],
    mealPrepTipp: "Luftdicht 3–4 Tage lagern oder Scheiben einzeln einfrieren; vor dem Essen 15–20 s erwärmen. Makros pro Scheibe (8 Scheiben).",
    quelle: SMV_QUELLE,
  },
];
