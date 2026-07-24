/* ============================================================
 * 🍽 Ernährungsplan — 4000-kcal-Meal-Prep-Plan (23.07.–31.12.2026).
 * Fest eingebaute Plan-Daten aus dem hochgeladenen Excel: 18 Rezepte,
 * 14-Tage-Zyklus (fortlaufend), 2 Wochen-Einkaufslisten, Meal-Prep,
 * Quellen. Zyklustag je Datum: ((Datum − 2026-07-23) mod 14) + 1.
 * Reine Daten — Logik in services/ErnaehrungService.ts.
 * ============================================================ */

export interface Rezept { code: string; kategorie: string; name: string; zutaten: string[]; zubereitung: string; protein: number; kh: number; fett: number; kcal: number; obstGemuese: number; quelle: string; }
export interface Mahlzeit { position: string; code: string; name: string; zutaten: string[]; protein: number; kh: number; fett: number; kcal: number; obstGemuese: number; prep: string; }
export interface Zyklustag { tag: number; fokus: string; mahlzeiten: Mahlzeit[]; summe: { protein: number; kh: number; fett: number; kcal: number; obstGemuese: number }; }
export interface EinkaufPos { name: string; menge: number; einheit: string; hinweis: string; }
export interface MealPrepZeile { zeitpunkt: string; fuerTage: string; kohlenhydrat: string; protein: string; gemuese: string; ablauf: string; }
export interface Quelle { quelle: string; url: string; verwendung: string; hinweis: string; }

export const PLAN_META = {
  titel: "4000-kcal-Meal-Prep-Plan",
  start: "2026-07-23",
  ende: "2026-12-31",
  zyklusTage: 14,
  ziele: { kcal: 4000, protein: 200, fett: 125, kh: 518.75 },
} as const;

export const REZEPTE: Rezept[] = [
  {
    "code": "B1",
    "kategorie": "Frühstück",
    "name": "Mixed-Berry-Cheesecake-Oats XL",
    "zutaten": [
      "80 g Haferflocken",
      "250 ml Milch 1,5 %",
      "20 g Whey",
      "150 g griechischer Joghurt 0 %",
      "150 g Beeren",
      "150 g Banane",
      "20 g Erdnussmus",
      "15 g Honig"
    ],
    "zubereitung": "Haferflocken mit Milch kochen. Whey und Joghurt einrühren. Obst, Erdnussmus und Honig daraufgeben.",
    "protein": 58.0,
    "kh": 135.8,
    "fett": 22.0,
    "kcal": 974,
    "obstGemuese": 300,
    "quelle": "Adaptiert aus Rezept 01 der hochgeladenen SMV-Fitness-PDF (S. 3)."
  },
  {
    "code": "B2",
    "kategorie": "Frühstück",
    "name": "Bagel-Ei-Avocado-Teller",
    "zutaten": [
      "180 g Bagel/Bagel Thins",
      "2 Eier",
      "100 g Eiklar",
      "60 g Avocado",
      "150 g Beeren oder Apfel/Orange",
      "30 g Marmelade",
      "5 g Öl zum Braten"
    ],
    "zubereitung": "Eier und Eiklar braten. Bagel toasten und mit Marmelade servieren. Avocado und Obst dazu.",
    "protein": 44.3,
    "kh": 142.5,
    "fett": 27.8,
    "kcal": 998,
    "obstGemuese": 210,
    "quelle": "Eigenständige Planvariante."
  },
  {
    "code": "B3",
    "kategorie": "Frühstück",
    "name": "Cornflakes-Bananen-Protein-Bowl",
    "zutaten": [
      "100 g Cornflakes",
      "350 ml Milch 1,5 %",
      "15 g Whey",
      "150 g Banane",
      "100 g Beeren",
      "15 g Nüsse"
    ],
    "zubereitung": "Whey in die Milch rühren. Mit Cornflakes, Banane, Beeren und Nüssen servieren.",
    "protein": 36.6,
    "kh": 151.5,
    "fett": 15.7,
    "kcal": 894,
    "obstGemuese": 250,
    "quelle": "Eigenständige Planvariante."
  },
  {
    "code": "L1",
    "kategorie": "Hauptmahlzeit",
    "name": "Crispy-Chicken-Rice-Bowl XL",
    "zutaten": [
      "300 g gekochter Reis",
      "120 g gegarte Hähnchenbrust",
      "300 g Gemüse",
      "15 g Oliven-/Rapsöl",
      "20 g Light-Mayonnaise/Sauce",
      "150 g Ananas"
    ],
    "zubereitung": "Hähnchen würzen und knusprig garen. Reis und Gemüse vorkochen. Sauce und Ananas erst beim Servieren ergänzen.",
    "protein": 52.3,
    "kh": 123.7,
    "fett": 26.7,
    "kcal": 944,
    "obstGemuese": 450,
    "quelle": "Adaptiert aus Rezept 03 der hochgeladenen SMV-Fitness-PDF (S. 5)."
  },
  {
    "code": "L2",
    "kategorie": "Hauptmahlzeit",
    "name": "Big-Mac-Beef-Potato-Bowl XL",
    "zutaten": [
      "500 g Kartoffeln",
      "120 g gegartes Rinderhack 5 %",
      "300 g Salat/Gemüse",
      "20 g Öl",
      "25 g leichter Reibekäse",
      "50 g Avocado",
      "Gurke, Senf und Gewürze"
    ],
    "zubereitung": "Kartoffeln rösten. Hackfleisch würzen und anbraten. Mit Salat, Käse, Avocado und leichter Burgersauce anrichten.",
    "protein": 55.7,
    "kh": 108.0,
    "fett": 40.8,
    "kcal": 1022,
    "obstGemuese": 350,
    "quelle": "Adaptiert aus Rezept 04 der hochgeladenen SMV-Fitness-PDF (S. 6)."
  },
  {
    "code": "L3",
    "kategorie": "Hauptmahlzeit",
    "name": "Tuna-Pesto-Pasta-Bowl",
    "zutaten": [
      "350 g gekochte Vollkornnudeln",
      "100 g Thunfisch, abgetropft",
      "250 g Gemüse",
      "25 g Pesto",
      "150 g Tomatensauce",
      "10 g Olivenöl"
    ],
    "zubereitung": "Nudeln und Gemüse vorkochen. Mit Thunfisch, Tomatensauce und Pesto vermengen; Öl nach dem Erwärmen ergänzen.",
    "protein": 54.5,
    "kh": 130.0,
    "fett": 28.7,
    "kcal": 996,
    "obstGemuese": 400,
    "quelle": "Eigenständige Planvariante."
  },
  {
    "code": "L4",
    "kategorie": "Hauptmahlzeit",
    "name": "Loaded-Taco-Potato-Bowl XL",
    "zutaten": [
      "400 g Kartoffeln",
      "120 g gegartes Rinderhack 5 %",
      "100 g Bohnen",
      "300 g Salat/Gemüse",
      "20 g leichter Käse",
      "15 g Öl",
      "50 g Tortilla",
      "Salsa und Taco-Gewürze"
    ],
    "zubereitung": "Kartoffeln rösten, Hackfleisch und Bohnen würzen. Kalte Zutaten und Salsa getrennt halten und erst beim Essen ergänzen.",
    "protein": 63.9,
    "kh": 135.2,
    "fett": 31.5,
    "kcal": 1080,
    "obstGemuese": 300,
    "quelle": "Adaptiert aus Rezept 06 der hochgeladenen SMV-Fitness-PDF (S. 8)."
  },
  {
    "code": "L5",
    "kategorie": "Hauptmahlzeit",
    "name": "Linsen-Curry-Reis-Bowl",
    "zutaten": [
      "250 g gekochter Reis",
      "250 g gekochte Linsen",
      "350 g Gemüse",
      "150 g leichte Kokosmilch",
      "10 g Öl",
      "Curry, Ingwer, Knoblauch"
    ],
    "zubereitung": "Linsen, Gemüse und Kokosmilch als Curry kochen. Mit Reis portionieren; Öl am Ende einrühren.",
    "protein": 37.8,
    "kh": 146.0,
    "fett": 21.8,
    "kcal": 931,
    "obstGemuese": 350,
    "quelle": "Eigenständige pflanzliche Planvariante."
  },
  {
    "code": "L6",
    "kategorie": "Hauptmahlzeit",
    "name": "Tofu-Erdnuss-Reis-Bowl",
    "zutaten": [
      "300 g gekochter Reis",
      "200 g Tofu",
      "100 g Edamame",
      "350 g Gemüse",
      "20 g Erdnussmus",
      "5 g Öl",
      "Sojasauce, Limette, Chili"
    ],
    "zubereitung": "Tofu anbraten oder im Airfryer garen. Reis, Edamame und Gemüse vorkochen. Erdnuss-Sauce separat lagern.",
    "protein": 64.0,
    "kh": 122.5,
    "fett": 40.1,
    "kcal": 1107,
    "obstGemuese": 450,
    "quelle": "Eigenständige pflanzliche Planvariante."
  },
  {
    "code": "D1",
    "kategorie": "Hauptmahlzeit",
    "name": "Lachs-Reis-Gemüse-Bowl",
    "zutaten": [
      "300 g gekochter Reis",
      "150 g gegarter Lachs",
      "300 g Gemüse",
      "10 g Öl",
      "50 g Avocado",
      "Zitrone und Kräuter"
    ],
    "zubereitung": "Lachs backen oder anbraten. Mit Reis und gegartem Gemüse portionieren; Avocado frisch ergänzen.",
    "protein": 45.1,
    "kh": 107.1,
    "fett": 38.8,
    "kcal": 958,
    "obstGemuese": 350,
    "quelle": "Eigenständige Planvariante."
  },
  {
    "code": "D2",
    "kategorie": "Hauptmahlzeit",
    "name": "Beef-Tomaten-Pasta",
    "zutaten": [
      "300 g gekochte Vollkornnudeln",
      "100 g gegartes Rinderhack 5 %",
      "300 g Gemüse",
      "200 g Tomatensauce",
      "10 g Öl",
      "10 g Parmesan"
    ],
    "zubereitung": "Hackfleisch, Gemüse und Tomatensauce als Bolognese kochen. Mit Nudeln portionieren; Parmesan separat halten.",
    "protein": 56.0,
    "kh": 121.4,
    "fett": 26.3,
    "kcal": 946,
    "obstGemuese": 500,
    "quelle": "Eigenständige Planvariante."
  },
  {
    "code": "D3",
    "kategorie": "Hauptmahlzeit",
    "name": "Chicken-Sweet-Potato-Avocado-Bowl",
    "zutaten": [
      "450 g Süßkartoffel",
      "120 g gegarte Hähnchenbrust",
      "300 g Gemüse",
      "20 g Öl",
      "60 g Avocado",
      "Paprika, Knoblauch, Chili"
    ],
    "zubereitung": "Süßkartoffel rösten, Hähnchen und Gemüse garen. Avocado erst beim Servieren dazugeben.",
    "protein": 51.6,
    "kh": 113.4,
    "fett": 34.7,
    "kcal": 972,
    "obstGemuese": 360,
    "quelle": "Angelehnt an die Bowl-Struktur von Rezept 05 der hochgeladenen PDF (S. 7)."
  },
  {
    "code": "D4",
    "kategorie": "Hauptmahlzeit",
    "name": "Tofu-Edamame-Reis-Bowl",
    "zutaten": [
      "300 g gekochter Reis",
      "250 g Tofu",
      "100 g Edamame",
      "300 g Gemüse",
      "10 g Öl",
      "Sojasauce, Ingwer, Knoblauch"
    ],
    "zubereitung": "Tofu knusprig garen. Reis, Edamame und Gemüse vorkochen und zusammen portionieren.",
    "protein": 66.0,
    "kh": 116.5,
    "fett": 39.5,
    "kcal": 1086,
    "obstGemuese": 400,
    "quelle": "Eigenständige pflanzliche Planvariante."
  },
  {
    "code": "D5",
    "kategorie": "Hauptmahlzeit",
    "name": "Kichererbsen-Tomaten-Pasta",
    "zutaten": [
      "250 g gekochte Vollkornnudeln",
      "150 g Kichererbsen",
      "300 g Gemüse",
      "200 g Tomatensauce",
      "10 g Öl",
      "10 g Parmesan"
    ],
    "zubereitung": "Gemüse und Kichererbsen in Tomatensauce garen. Mit Nudeln portionieren; Parmesan separat halten.",
    "protein": 40.6,
    "kh": 148.0,
    "fett": 22.6,
    "kcal": 958,
    "obstGemuese": 500,
    "quelle": "Eigenständige überwiegend pflanzliche Planvariante."
  },
  {
    "code": "D6",
    "kategorie": "Hauptmahlzeit",
    "name": "Tofu-Gemüse-Nudel-Bowl",
    "zutaten": [
      "250 g gekochte Vollkornnudeln",
      "200 g Tofu",
      "350 g Gemüse",
      "150 g Tomatensauce",
      "10 g Öl",
      "Kräuter und Gewürze"
    ],
    "zubereitung": "Tofu anbraten. Gemüse und Tomatensauce vorkochen. Mit Nudeln portionieren.",
    "protein": 55.8,
    "kh": 109.5,
    "fett": 33.5,
    "kcal": 963,
    "obstGemuese": 500,
    "quelle": "Eigenständige pflanzliche Planvariante."
  },
  {
    "code": "S1",
    "kategorie": "Snack/Abend",
    "name": "Berry-Granola-Protein-Bowl XL",
    "zutaten": [
      "300 g griechischer Joghurt 0 %",
      "100 g Granola",
      "150 g Beeren",
      "25 g Nüsse",
      "20 g dunkle Schokolade",
      "15 g Honig"
    ],
    "zubereitung": "Joghurt vorkonfektionieren. Granola, Nüsse und Schokolade erst kurz vor dem Essen ergänzen.",
    "protein": 48.1,
    "kh": 120.3,
    "fett": 38.2,
    "kcal": 1018,
    "obstGemuese": 150,
    "quelle": "Adaptiert aus Rezept 02 der hochgeladenen SMV-Fitness-PDF (S. 4)."
  },
  {
    "code": "S2",
    "kategorie": "Snack/Pre-Workout",
    "name": "Bagel-Erdnussmus-Marmelade-Snack",
    "zutaten": [
      "180 g Bagel",
      "40 g Marmelade",
      "25 g Erdnussmus",
      "150 g Banane"
    ],
    "zubereitung": "Bagel toasten und belegen. Banane separat essen; gut als Pre-Workout-Mahlzeit.",
    "protein": 25.9,
    "kh": 163.3,
    "fett": 16.6,
    "kcal": 906,
    "obstGemuese": 150,
    "quelle": "Eigenständige Planvariante."
  },
  {
    "code": "S3",
    "kategorie": "Snack/Abend",
    "name": "Banana-Bread-Baked-Oats",
    "zutaten": [
      "70 g Haferflocken",
      "200 g Banane",
      "1 Ei",
      "150 g griechischer Joghurt 0 %",
      "20 g dunkle Schokolade",
      "20 g Honig",
      "20 g Nüsse"
    ],
    "zubereitung": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen.",
    "protein": 38.2,
    "kh": 123.4,
    "fett": 29.9,
    "kcal": 916,
    "obstGemuese": 200,
    "quelle": "Adaptiert aus Rezept 08 der hochgeladenen SMV-Fitness-PDF (S. 10)."
  }
];

export const ZYKLUS: Zyklustag[] = [
  {
    "tag": 1,
    "fokus": "Brokkoli, Paprika, Karotte · Beeren, Banane, Ananas",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B1",
        "name": "Mixed-Berry-Cheesecake-Oats XL",
        "zutaten": [
          "80 g Haferflocken",
          "250 ml Milch 1,5 %",
          "20 g Whey",
          "150 g griechischer Joghurt 0 %",
          "150 g Beeren",
          "150 g Banane",
          "20 g Erdnussmus",
          "15 g Honig"
        ],
        "protein": 58.0,
        "kh": 135.8,
        "fett": 22.0,
        "kcal": 973,
        "obstGemuese": 300,
        "prep": "Haferflocken mit Milch kochen. Whey und Joghurt einrühren. Obst, Erdnussmus und Honig daraufgeben."
      },
      {
        "position": "Lunch",
        "code": "L1",
        "name": "Crispy-Chicken-Rice-Bowl XL",
        "zutaten": [
          "300 g gekochter Reis",
          "120 g gegarte Hähnchenbrust",
          "300 g Gemüse",
          "15 g Oliven-/Rapsöl",
          "20 g Light-Mayonnaise/Sauce",
          "150 g Ananas"
        ],
        "protein": 52.3,
        "kh": 123.7,
        "fett": 26.7,
        "kcal": 944,
        "obstGemuese": 450,
        "prep": "Hähnchen würzen und knusprig garen. Reis und Gemüse vorkochen. Sauce und Ananas erst beim Servieren ergänzen."
      },
      {
        "position": "Dinner",
        "code": "D1",
        "name": "Lachs-Reis-Gemüse-Bowl",
        "zutaten": [
          "300 g gekochter Reis",
          "150 g gegarter Lachs",
          "300 g Gemüse",
          "10 g Öl",
          "50 g Avocado",
          "Zitrone und Kräuter"
        ],
        "protein": 45.1,
        "kh": 107.1,
        "fett": 38.8,
        "kcal": 958,
        "obstGemuese": 350,
        "prep": "Lachs backen oder anbraten. Mit Reis und gegartem Gemüse portionieren; Avocado frisch ergänzen."
      },
      {
        "position": "Snack",
        "code": "S3",
        "name": "Banana-Bread-Baked-Oats",
        "zutaten": [
          "70 g Haferflocken",
          "200 g Banane",
          "1 Ei",
          "150 g griechischer Joghurt 0 %",
          "20 g dunkle Schokolade",
          "20 g Honig",
          "20 g Nüsse"
        ],
        "protein": 38.2,
        "kh": 123.4,
        "fett": 29.9,
        "kcal": 916,
        "obstGemuese": 200,
        "prep": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "8 g Whey · 35 g Honig · 7 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 6.4,
        "kh": 29.3,
        "fett": 7.5,
        "kcal": 210,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.0,
      "kh": 519.3,
      "fett": 124.9,
      "kcal": 4001,
      "obstGemuese": 1300
    }
  },
  {
    "tag": 2,
    "fokus": "Spinat, Zucchini, Champignons · Beeren, Banane, Apfel",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B1",
        "name": "Mixed-Berry-Cheesecake-Oats XL",
        "zutaten": [
          "80 g Haferflocken",
          "250 ml Milch 1,5 %",
          "20 g Whey",
          "150 g griechischer Joghurt 0 %",
          "150 g Beeren",
          "150 g Banane",
          "20 g Erdnussmus",
          "15 g Honig"
        ],
        "protein": 58.0,
        "kh": 135.8,
        "fett": 22.0,
        "kcal": 973,
        "obstGemuese": 300,
        "prep": "Haferflocken mit Milch kochen. Whey und Joghurt einrühren. Obst, Erdnussmus und Honig daraufgeben."
      },
      {
        "position": "Lunch",
        "code": "L5",
        "name": "Linsen-Curry-Reis-Bowl",
        "zutaten": [
          "250 g gekochter Reis",
          "250 g gekochte Linsen",
          "350 g Gemüse",
          "150 g leichte Kokosmilch",
          "10 g Öl",
          "Curry, Ingwer, Knoblauch"
        ],
        "protein": 37.8,
        "kh": 146.0,
        "fett": 21.8,
        "kcal": 931,
        "obstGemuese": 350,
        "prep": "Linsen, Gemüse und Kokosmilch als Curry kochen. Mit Reis portionieren; Öl am Ende einrühren."
      },
      {
        "position": "Dinner",
        "code": "D6",
        "name": "Tofu-Gemüse-Nudel-Bowl",
        "zutaten": [
          "250 g gekochte Vollkornnudeln",
          "200 g Tofu",
          "350 g Gemüse",
          "150 g Tomatensauce",
          "10 g Öl",
          "Kräuter und Gewürze"
        ],
        "protein": 55.8,
        "kh": 109.5,
        "fett": 33.5,
        "kcal": 963,
        "obstGemuese": 500,
        "prep": "Tofu anbraten. Gemüse und Tomatensauce vorkochen. Mit Nudeln portionieren."
      },
      {
        "position": "Snack",
        "code": "S1",
        "name": "Berry-Granola-Protein-Bowl XL",
        "zutaten": [
          "300 g griechischer Joghurt 0 %",
          "100 g Granola",
          "150 g Beeren",
          "25 g Nüsse",
          "20 g dunkle Schokolade",
          "15 g Honig"
        ],
        "protein": 48.1,
        "kh": 120.3,
        "fett": 38.2,
        "kcal": 1017,
        "obstGemuese": 150,
        "prep": "Joghurt vorkonfektionieren. Granola, Nüsse und Schokolade erst kurz vor dem Essen ergänzen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "0 g Whey · 9 g Honig · 9 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 0.0,
        "kh": 7.4,
        "fett": 9.0,
        "kcal": 111,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 199.7,
      "kh": 519.0,
      "fett": 124.5,
      "kcal": 3995,
      "obstGemuese": 1300
    }
  },
  {
    "tag": 3,
    "fokus": "Rotkohl, Karotte, Brokkoli · Beeren, Banane, Orange",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B2",
        "name": "Bagel-Ei-Avocado-Teller",
        "zutaten": [
          "180 g Bagel/Bagel Thins",
          "2 Eier",
          "100 g Eiklar",
          "60 g Avocado",
          "150 g Beeren oder Apfel/Orange",
          "30 g Marmelade",
          "5 g Öl zum Braten"
        ],
        "protein": 44.3,
        "kh": 142.5,
        "fett": 27.8,
        "kcal": 997,
        "obstGemuese": 210,
        "prep": "Eier und Eiklar braten. Bagel toasten und mit Marmelade servieren. Avocado und Obst dazu."
      },
      {
        "position": "Lunch",
        "code": "L3",
        "name": "Tuna-Pesto-Pasta-Bowl",
        "zutaten": [
          "350 g gekochte Vollkornnudeln",
          "100 g Thunfisch, abgetropft",
          "250 g Gemüse",
          "25 g Pesto",
          "150 g Tomatensauce",
          "10 g Olivenöl"
        ],
        "protein": 54.5,
        "kh": 130.0,
        "fett": 28.7,
        "kcal": 996,
        "obstGemuese": 400,
        "prep": "Nudeln und Gemüse vorkochen. Mit Thunfisch, Tomatensauce und Pesto vermengen; Öl nach dem Erwärmen ergänzen."
      },
      {
        "position": "Dinner",
        "code": "D6",
        "name": "Tofu-Gemüse-Nudel-Bowl",
        "zutaten": [
          "250 g gekochte Vollkornnudeln",
          "200 g Tofu",
          "350 g Gemüse",
          "150 g Tomatensauce",
          "10 g Öl",
          "Kräuter und Gewürze"
        ],
        "protein": 55.8,
        "kh": 109.5,
        "fett": 33.5,
        "kcal": 963,
        "obstGemuese": 500,
        "prep": "Tofu anbraten. Gemüse und Tomatensauce vorkochen. Mit Nudeln portionieren."
      },
      {
        "position": "Snack",
        "code": "S3",
        "name": "Banana-Bread-Baked-Oats",
        "zutaten": [
          "70 g Haferflocken",
          "200 g Banane",
          "1 Ei",
          "150 g griechischer Joghurt 0 %",
          "20 g dunkle Schokolade",
          "20 g Honig",
          "20 g Nüsse"
        ],
        "protein": 38.2,
        "kh": 123.4,
        "fett": 29.9,
        "kcal": 916,
        "obstGemuese": 200,
        "prep": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "9 g Whey · 16 g Honig · 4 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 7.2,
        "kh": 13.8,
        "fett": 4.5,
        "kcal": 124,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.0,
      "kh": 519.2,
      "fett": 124.4,
      "kcal": 3996,
      "obstGemuese": 1310
    }
  },
  {
    "tag": 4,
    "fokus": "Brokkoli, Zuckerschoten, Paprika · Banane, Beeren, Kiwi",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B3",
        "name": "Cornflakes-Bananen-Protein-Bowl",
        "zutaten": [
          "100 g Cornflakes",
          "350 ml Milch 1,5 %",
          "15 g Whey",
          "150 g Banane",
          "100 g Beeren",
          "15 g Nüsse"
        ],
        "protein": 36.6,
        "kh": 151.5,
        "fett": 15.7,
        "kcal": 894,
        "obstGemuese": 250,
        "prep": "Whey in die Milch rühren. Mit Cornflakes, Banane, Beeren und Nüssen servieren."
      },
      {
        "position": "Lunch",
        "code": "L6",
        "name": "Tofu-Erdnuss-Reis-Bowl",
        "zutaten": [
          "300 g gekochter Reis",
          "200 g Tofu",
          "100 g Edamame",
          "350 g Gemüse",
          "20 g Erdnussmus",
          "5 g Öl",
          "Sojasauce, Limette, Chili"
        ],
        "protein": 64.0,
        "kh": 122.5,
        "fett": 40.1,
        "kcal": 1107,
        "obstGemuese": 450,
        "prep": "Tofu anbraten oder im Airfryer garen. Reis, Edamame und Gemüse vorkochen. Erdnuss-Sauce separat lagern."
      },
      {
        "position": "Dinner",
        "code": "D6",
        "name": "Tofu-Gemüse-Nudel-Bowl",
        "zutaten": [
          "250 g gekochte Vollkornnudeln",
          "200 g Tofu",
          "350 g Gemüse",
          "150 g Tomatensauce",
          "10 g Öl",
          "Kräuter und Gewürze"
        ],
        "protein": 55.8,
        "kh": 109.5,
        "fett": 33.5,
        "kcal": 963,
        "obstGemuese": 500,
        "prep": "Tofu anbraten. Gemüse und Tomatensauce vorkochen. Mit Nudeln portionieren."
      },
      {
        "position": "Snack",
        "code": "S3",
        "name": "Banana-Bread-Baked-Oats",
        "zutaten": [
          "70 g Haferflocken",
          "200 g Banane",
          "1 Ei",
          "150 g griechischer Joghurt 0 %",
          "20 g dunkle Schokolade",
          "20 g Honig",
          "20 g Nüsse"
        ],
        "protein": 38.2,
        "kh": 123.4,
        "fett": 29.9,
        "kcal": 916,
        "obstGemuese": 200,
        "prep": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "7 g Whey · 14 g Honig · 5 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 5.6,
        "kh": 12.0,
        "fett": 5.4,
        "kcal": 119,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.2,
      "kh": 518.9,
      "fett": 124.6,
      "kcal": 3998,
      "obstGemuese": 1400
    }
  },
  {
    "tag": 5,
    "fokus": "Tomate, Gurke, Salat, Paprika · Beeren, Banane, Apfel",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B1",
        "name": "Mixed-Berry-Cheesecake-Oats XL",
        "zutaten": [
          "80 g Haferflocken",
          "250 ml Milch 1,5 %",
          "20 g Whey",
          "150 g griechischer Joghurt 0 %",
          "150 g Beeren",
          "150 g Banane",
          "20 g Erdnussmus",
          "15 g Honig"
        ],
        "protein": 58.0,
        "kh": 135.8,
        "fett": 22.0,
        "kcal": 973,
        "obstGemuese": 300,
        "prep": "Haferflocken mit Milch kochen. Whey und Joghurt einrühren. Obst, Erdnussmus und Honig daraufgeben."
      },
      {
        "position": "Lunch",
        "code": "L2",
        "name": "Big-Mac-Beef-Potato-Bowl XL",
        "zutaten": [
          "500 g Kartoffeln",
          "120 g gegartes Rinderhack 5 %",
          "300 g Salat/Gemüse",
          "20 g Öl",
          "25 g leichter Reibekäse",
          "50 g Avocado",
          "Gurke, Senf und Gewürze"
        ],
        "protein": 55.7,
        "kh": 108.0,
        "fett": 40.8,
        "kcal": 1022,
        "obstGemuese": 350,
        "prep": "Kartoffeln rösten. Hackfleisch würzen und anbraten. Mit Salat, Käse, Avocado und leichter Burgersauce anrichten."
      },
      {
        "position": "Dinner",
        "code": "D5",
        "name": "Kichererbsen-Tomaten-Pasta",
        "zutaten": [
          "250 g gekochte Vollkornnudeln",
          "150 g Kichererbsen",
          "300 g Gemüse",
          "200 g Tomatensauce",
          "10 g Öl",
          "10 g Parmesan"
        ],
        "protein": 40.6,
        "kh": 148.0,
        "fett": 22.6,
        "kcal": 958,
        "obstGemuese": 500,
        "prep": "Gemüse und Kichererbsen in Tomatensauce garen. Mit Nudeln portionieren; Parmesan separat halten."
      },
      {
        "position": "Snack",
        "code": "S3",
        "name": "Banana-Bread-Baked-Oats",
        "zutaten": [
          "70 g Haferflocken",
          "200 g Banane",
          "1 Ei",
          "150 g griechischer Joghurt 0 %",
          "20 g dunkle Schokolade",
          "20 g Honig",
          "20 g Nüsse"
        ],
        "protein": 38.2,
        "kh": 123.4,
        "fett": 29.9,
        "kcal": 916,
        "obstGemuese": 200,
        "prep": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "9 g Whey · 4 g Honig · 9 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 7.2,
        "kh": 4.0,
        "fett": 9.5,
        "kcal": 130,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 199.7,
      "kh": 519.2,
      "fett": 124.8,
      "kcal": 3999,
      "obstGemuese": 1350
    }
  },
  {
    "tag": 6,
    "fokus": "Salat, Tomate, rote Zwiebel, Mais · Beeren, Banane, Orange",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B2",
        "name": "Bagel-Ei-Avocado-Teller",
        "zutaten": [
          "180 g Bagel/Bagel Thins",
          "2 Eier",
          "100 g Eiklar",
          "60 g Avocado",
          "150 g Beeren oder Apfel/Orange",
          "30 g Marmelade",
          "5 g Öl zum Braten"
        ],
        "protein": 44.3,
        "kh": 142.5,
        "fett": 27.8,
        "kcal": 997,
        "obstGemuese": 210,
        "prep": "Eier und Eiklar braten. Bagel toasten und mit Marmelade servieren. Avocado und Obst dazu."
      },
      {
        "position": "Lunch",
        "code": "L4",
        "name": "Loaded-Taco-Potato-Bowl XL",
        "zutaten": [
          "400 g Kartoffeln",
          "120 g gegartes Rinderhack 5 %",
          "100 g Bohnen",
          "300 g Salat/Gemüse",
          "20 g leichter Käse",
          "15 g Öl",
          "50 g Tortilla",
          "Salsa und Taco-Gewürze"
        ],
        "protein": 63.9,
        "kh": 135.2,
        "fett": 31.5,
        "kcal": 1080,
        "obstGemuese": 300,
        "prep": "Kartoffeln rösten, Hackfleisch und Bohnen würzen. Kalte Zutaten und Salsa getrennt halten und erst beim Essen ergänzen."
      },
      {
        "position": "Dinner",
        "code": "D3",
        "name": "Chicken-Sweet-Potato-Avocado-Bowl",
        "zutaten": [
          "450 g Süßkartoffel",
          "120 g gegarte Hähnchenbrust",
          "300 g Gemüse",
          "20 g Öl",
          "60 g Avocado",
          "Paprika, Knoblauch, Chili"
        ],
        "protein": 51.6,
        "kh": 113.4,
        "fett": 34.7,
        "kcal": 972,
        "obstGemuese": 360,
        "prep": "Süßkartoffel rösten, Hähnchen und Gemüse garen. Avocado erst beim Servieren dazugeben."
      },
      {
        "position": "Snack",
        "code": "S3",
        "name": "Banana-Bread-Baked-Oats",
        "zutaten": [
          "70 g Haferflocken",
          "200 g Banane",
          "1 Ei",
          "150 g griechischer Joghurt 0 %",
          "20 g dunkle Schokolade",
          "20 g Honig",
          "20 g Nüsse"
        ],
        "protein": 38.2,
        "kh": 123.4,
        "fett": 29.9,
        "kcal": 916,
        "obstGemuese": 200,
        "prep": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "2 g Whey · 5 g Honig · 1 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 1.6,
        "kh": 4.3,
        "fett": 1.1,
        "kcal": 34,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 199.6,
      "kh": 518.8,
      "fett": 125.0,
      "kcal": 3999,
      "obstGemuese": 1070
    }
  },
  {
    "tag": 7,
    "fokus": "Brokkoli, Karotte, Edamame · Banane, Beeren, Ananas",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B3",
        "name": "Cornflakes-Bananen-Protein-Bowl",
        "zutaten": [
          "100 g Cornflakes",
          "350 ml Milch 1,5 %",
          "15 g Whey",
          "150 g Banane",
          "100 g Beeren",
          "15 g Nüsse"
        ],
        "protein": 36.6,
        "kh": 151.5,
        "fett": 15.7,
        "kcal": 894,
        "obstGemuese": 250,
        "prep": "Whey in die Milch rühren. Mit Cornflakes, Banane, Beeren und Nüssen servieren."
      },
      {
        "position": "Lunch",
        "code": "L1",
        "name": "Crispy-Chicken-Rice-Bowl XL",
        "zutaten": [
          "300 g gekochter Reis",
          "120 g gegarte Hähnchenbrust",
          "300 g Gemüse",
          "15 g Oliven-/Rapsöl",
          "20 g Light-Mayonnaise/Sauce",
          "150 g Ananas"
        ],
        "protein": 52.3,
        "kh": 123.7,
        "fett": 26.7,
        "kcal": 944,
        "obstGemuese": 450,
        "prep": "Hähnchen würzen und knusprig garen. Reis und Gemüse vorkochen. Sauce und Ananas erst beim Servieren ergänzen."
      },
      {
        "position": "Dinner",
        "code": "D4",
        "name": "Tofu-Edamame-Reis-Bowl",
        "zutaten": [
          "300 g gekochter Reis",
          "250 g Tofu",
          "100 g Edamame",
          "300 g Gemüse",
          "10 g Öl",
          "Sojasauce, Ingwer, Knoblauch"
        ],
        "protein": 66.0,
        "kh": 116.5,
        "fett": 39.5,
        "kcal": 1086,
        "obstGemuese": 400,
        "prep": "Tofu knusprig garen. Reis, Edamame und Gemüse vorkochen und zusammen portionieren."
      },
      {
        "position": "Snack",
        "code": "S3",
        "name": "Banana-Bread-Baked-Oats",
        "zutaten": [
          "70 g Haferflocken",
          "200 g Banane",
          "1 Ei",
          "150 g griechischer Joghurt 0 %",
          "20 g dunkle Schokolade",
          "20 g Honig",
          "20 g Nüsse"
        ],
        "protein": 38.2,
        "kh": 123.4,
        "fett": 29.9,
        "kcal": 916,
        "obstGemuese": 200,
        "prep": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "9 g Whey · 4 g Honig · 13 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 7.2,
        "kh": 4.0,
        "fett": 13.5,
        "kcal": 166,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.3,
      "kh": 519.1,
      "fett": 125.3,
      "kcal": 4005,
      "obstGemuese": 1300
    }
  },
  {
    "tag": 8,
    "fokus": "Zucchini, Spinat, Pilze · Beeren, Banane, Kiwi",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B1",
        "name": "Mixed-Berry-Cheesecake-Oats XL",
        "zutaten": [
          "80 g Haferflocken",
          "250 ml Milch 1,5 %",
          "20 g Whey",
          "150 g griechischer Joghurt 0 %",
          "150 g Beeren",
          "150 g Banane",
          "20 g Erdnussmus",
          "15 g Honig"
        ],
        "protein": 58.0,
        "kh": 135.8,
        "fett": 22.0,
        "kcal": 973,
        "obstGemuese": 300,
        "prep": "Haferflocken mit Milch kochen. Whey und Joghurt einrühren. Obst, Erdnussmus und Honig daraufgeben."
      },
      {
        "position": "Lunch",
        "code": "L5",
        "name": "Linsen-Curry-Reis-Bowl",
        "zutaten": [
          "250 g gekochter Reis",
          "250 g gekochte Linsen",
          "350 g Gemüse",
          "150 g leichte Kokosmilch",
          "10 g Öl",
          "Curry, Ingwer, Knoblauch"
        ],
        "protein": 37.8,
        "kh": 146.0,
        "fett": 21.8,
        "kcal": 931,
        "obstGemuese": 350,
        "prep": "Linsen, Gemüse und Kokosmilch als Curry kochen. Mit Reis portionieren; Öl am Ende einrühren."
      },
      {
        "position": "Dinner",
        "code": "D1",
        "name": "Lachs-Reis-Gemüse-Bowl",
        "zutaten": [
          "300 g gekochter Reis",
          "150 g gegarter Lachs",
          "300 g Gemüse",
          "10 g Öl",
          "50 g Avocado",
          "Zitrone und Kräuter"
        ],
        "protein": 45.1,
        "kh": 107.1,
        "fett": 38.8,
        "kcal": 958,
        "obstGemuese": 350,
        "prep": "Lachs backen oder anbraten. Mit Reis und gegartem Gemüse portionieren; Avocado frisch ergänzen."
      },
      {
        "position": "Snack",
        "code": "S1",
        "name": "Berry-Granola-Protein-Bowl XL",
        "zutaten": [
          "300 g griechischer Joghurt 0 %",
          "100 g Granola",
          "150 g Beeren",
          "25 g Nüsse",
          "20 g dunkle Schokolade",
          "15 g Honig"
        ],
        "protein": 48.1,
        "kh": 120.3,
        "fett": 38.2,
        "kcal": 1017,
        "obstGemuese": 150,
        "prep": "Joghurt vorkonfektionieren. Granola, Nüsse und Schokolade erst kurz vor dem Essen ergänzen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "14 g Whey · 11 g Honig · 3 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 11.2,
        "kh": 10.1,
        "fett": 3.8,
        "kcal": 119,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.2,
      "kh": 519.3,
      "fett": 124.6,
      "kcal": 3999,
      "obstGemuese": 1150
    }
  },
  {
    "tag": 9,
    "fokus": "Paprika, Brokkoli, grüne Bohnen · Banane, Beeren, Apfel",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B3",
        "name": "Cornflakes-Bananen-Protein-Bowl",
        "zutaten": [
          "100 g Cornflakes",
          "350 ml Milch 1,5 %",
          "15 g Whey",
          "150 g Banane",
          "100 g Beeren",
          "15 g Nüsse"
        ],
        "protein": 36.6,
        "kh": 151.5,
        "fett": 15.7,
        "kcal": 894,
        "obstGemuese": 250,
        "prep": "Whey in die Milch rühren. Mit Cornflakes, Banane, Beeren und Nüssen servieren."
      },
      {
        "position": "Lunch",
        "code": "L6",
        "name": "Tofu-Erdnuss-Reis-Bowl",
        "zutaten": [
          "300 g gekochter Reis",
          "200 g Tofu",
          "100 g Edamame",
          "350 g Gemüse",
          "20 g Erdnussmus",
          "5 g Öl",
          "Sojasauce, Limette, Chili"
        ],
        "protein": 64.0,
        "kh": 122.5,
        "fett": 40.1,
        "kcal": 1107,
        "obstGemuese": 450,
        "prep": "Tofu anbraten oder im Airfryer garen. Reis, Edamame und Gemüse vorkochen. Erdnuss-Sauce separat lagern."
      },
      {
        "position": "Dinner",
        "code": "D3",
        "name": "Chicken-Sweet-Potato-Avocado-Bowl",
        "zutaten": [
          "450 g Süßkartoffel",
          "120 g gegarte Hähnchenbrust",
          "300 g Gemüse",
          "20 g Öl",
          "60 g Avocado",
          "Paprika, Knoblauch, Chili"
        ],
        "protein": 51.6,
        "kh": 113.4,
        "fett": 34.7,
        "kcal": 972,
        "obstGemuese": 360,
        "prep": "Süßkartoffel rösten, Hähnchen und Gemüse garen. Avocado erst beim Servieren dazugeben."
      },
      {
        "position": "Snack",
        "code": "S3",
        "name": "Banana-Bread-Baked-Oats",
        "zutaten": [
          "70 g Haferflocken",
          "200 g Banane",
          "1 Ei",
          "150 g griechischer Joghurt 0 %",
          "20 g dunkle Schokolade",
          "20 g Honig",
          "20 g Nüsse"
        ],
        "protein": 38.2,
        "kh": 123.4,
        "fett": 29.9,
        "kcal": 916,
        "obstGemuese": 200,
        "prep": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "12 g Whey · 9 g Honig · 4 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 9.6,
        "kh": 8.3,
        "fett": 4.7,
        "kcal": 114,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.0,
      "kh": 519.1,
      "fett": 125.1,
      "kcal": 4002,
      "obstGemuese": 1260
    }
  },
  {
    "tag": 10,
    "fokus": "Tomate, Gurke, Rotkohl · Beeren, Banane, Orange",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B1",
        "name": "Mixed-Berry-Cheesecake-Oats XL",
        "zutaten": [
          "80 g Haferflocken",
          "250 ml Milch 1,5 %",
          "20 g Whey",
          "150 g griechischer Joghurt 0 %",
          "150 g Beeren",
          "150 g Banane",
          "20 g Erdnussmus",
          "15 g Honig"
        ],
        "protein": 58.0,
        "kh": 135.8,
        "fett": 22.0,
        "kcal": 973,
        "obstGemuese": 300,
        "prep": "Haferflocken mit Milch kochen. Whey und Joghurt einrühren. Obst, Erdnussmus und Honig daraufgeben."
      },
      {
        "position": "Lunch",
        "code": "L2",
        "name": "Big-Mac-Beef-Potato-Bowl XL",
        "zutaten": [
          "500 g Kartoffeln",
          "120 g gegartes Rinderhack 5 %",
          "300 g Salat/Gemüse",
          "20 g Öl",
          "25 g leichter Reibekäse",
          "50 g Avocado",
          "Gurke, Senf und Gewürze"
        ],
        "protein": 55.7,
        "kh": 108.0,
        "fett": 40.8,
        "kcal": 1022,
        "obstGemuese": 350,
        "prep": "Kartoffeln rösten. Hackfleisch würzen und anbraten. Mit Salat, Käse, Avocado und leichter Burgersauce anrichten."
      },
      {
        "position": "Dinner",
        "code": "D6",
        "name": "Tofu-Gemüse-Nudel-Bowl",
        "zutaten": [
          "250 g gekochte Vollkornnudeln",
          "200 g Tofu",
          "350 g Gemüse",
          "150 g Tomatensauce",
          "10 g Öl",
          "Kräuter und Gewürze"
        ],
        "protein": 55.8,
        "kh": 109.5,
        "fett": 33.5,
        "kcal": 963,
        "obstGemuese": 500,
        "prep": "Tofu anbraten. Gemüse und Tomatensauce vorkochen. Mit Nudeln portionieren."
      },
      {
        "position": "Snack",
        "code": "S2",
        "name": "Bagel-Erdnussmus-Marmelade-Snack",
        "zutaten": [
          "180 g Bagel",
          "40 g Marmelade",
          "25 g Erdnussmus",
          "150 g Banane"
        ],
        "protein": 25.9,
        "kh": 163.3,
        "fett": 16.6,
        "kcal": 906,
        "obstGemuese": 150,
        "prep": "Bagel toasten und belegen. Banane separat essen; gut als Pre-Workout-Mahlzeit."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "6 g Whey · 2 g Honig · 12 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 4.8,
        "kh": 2.1,
        "fett": 12.4,
        "kcal": 139,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.2,
      "kh": 518.7,
      "fett": 125.3,
      "kcal": 4003,
      "obstGemuese": 1300
    }
  },
  {
    "tag": 11,
    "fokus": "Brokkoli, Karotte, Zucchini · Banane, Beeren, Ananas",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B3",
        "name": "Cornflakes-Bananen-Protein-Bowl",
        "zutaten": [
          "100 g Cornflakes",
          "350 ml Milch 1,5 %",
          "15 g Whey",
          "150 g Banane",
          "100 g Beeren",
          "15 g Nüsse"
        ],
        "protein": 36.6,
        "kh": 151.5,
        "fett": 15.7,
        "kcal": 894,
        "obstGemuese": 250,
        "prep": "Whey in die Milch rühren. Mit Cornflakes, Banane, Beeren und Nüssen servieren."
      },
      {
        "position": "Lunch",
        "code": "L3",
        "name": "Tuna-Pesto-Pasta-Bowl",
        "zutaten": [
          "350 g gekochte Vollkornnudeln",
          "100 g Thunfisch, abgetropft",
          "250 g Gemüse",
          "25 g Pesto",
          "150 g Tomatensauce",
          "10 g Olivenöl"
        ],
        "protein": 54.5,
        "kh": 130.0,
        "fett": 28.7,
        "kcal": 996,
        "obstGemuese": 400,
        "prep": "Nudeln und Gemüse vorkochen. Mit Thunfisch, Tomatensauce und Pesto vermengen; Öl nach dem Erwärmen ergänzen."
      },
      {
        "position": "Dinner",
        "code": "D6",
        "name": "Tofu-Gemüse-Nudel-Bowl",
        "zutaten": [
          "250 g gekochte Vollkornnudeln",
          "200 g Tofu",
          "350 g Gemüse",
          "150 g Tomatensauce",
          "10 g Öl",
          "Kräuter und Gewürze"
        ],
        "protein": 55.8,
        "kh": 109.5,
        "fett": 33.5,
        "kcal": 963,
        "obstGemuese": 500,
        "prep": "Tofu anbraten. Gemüse und Tomatensauce vorkochen. Mit Nudeln portionieren."
      },
      {
        "position": "Snack",
        "code": "S1",
        "name": "Berry-Granola-Protein-Bowl XL",
        "zutaten": [
          "300 g griechischer Joghurt 0 %",
          "100 g Granola",
          "150 g Beeren",
          "25 g Nüsse",
          "20 g dunkle Schokolade",
          "15 g Honig"
        ],
        "protein": 48.1,
        "kh": 120.3,
        "fett": 38.2,
        "kcal": 1017,
        "obstGemuese": 150,
        "prep": "Joghurt vorkonfektionieren. Granola, Nüsse und Schokolade erst kurz vor dem Essen ergänzen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "6 g Whey · 9 g Honig · 8 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 4.8,
        "kh": 7.9,
        "fett": 8.4,
        "kcal": 126,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 199.8,
      "kh": 519.2,
      "fett": 124.5,
      "kcal": 3996,
      "obstGemuese": 1300
    }
  },
  {
    "tag": 12,
    "fokus": "Paprika, Pilze, Spinat · Beeren, Banane, Kiwi",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B2",
        "name": "Bagel-Ei-Avocado-Teller",
        "zutaten": [
          "180 g Bagel/Bagel Thins",
          "2 Eier",
          "100 g Eiklar",
          "60 g Avocado",
          "150 g Beeren oder Apfel/Orange",
          "30 g Marmelade",
          "5 g Öl zum Braten"
        ],
        "protein": 44.3,
        "kh": 142.5,
        "fett": 27.8,
        "kcal": 997,
        "obstGemuese": 210,
        "prep": "Eier und Eiklar braten. Bagel toasten und mit Marmelade servieren. Avocado und Obst dazu."
      },
      {
        "position": "Lunch",
        "code": "L1",
        "name": "Crispy-Chicken-Rice-Bowl XL",
        "zutaten": [
          "300 g gekochter Reis",
          "120 g gegarte Hähnchenbrust",
          "300 g Gemüse",
          "15 g Oliven-/Rapsöl",
          "20 g Light-Mayonnaise/Sauce",
          "150 g Ananas"
        ],
        "protein": 52.3,
        "kh": 123.7,
        "fett": 26.7,
        "kcal": 944,
        "obstGemuese": 450,
        "prep": "Hähnchen würzen und knusprig garen. Reis und Gemüse vorkochen. Sauce und Ananas erst beim Servieren ergänzen."
      },
      {
        "position": "Dinner",
        "code": "D2",
        "name": "Beef-Tomaten-Pasta",
        "zutaten": [
          "300 g gekochte Vollkornnudeln",
          "100 g gegartes Rinderhack 5 %",
          "300 g Gemüse",
          "200 g Tomatensauce",
          "10 g Öl",
          "10 g Parmesan"
        ],
        "protein": 56.0,
        "kh": 121.4,
        "fett": 26.3,
        "kcal": 946,
        "obstGemuese": 500,
        "prep": "Hackfleisch, Gemüse und Tomatensauce als Bolognese kochen. Mit Nudeln portionieren; Parmesan separat halten."
      },
      {
        "position": "Snack",
        "code": "S3",
        "name": "Banana-Bread-Baked-Oats",
        "zutaten": [
          "70 g Haferflocken",
          "200 g Banane",
          "1 Ei",
          "150 g griechischer Joghurt 0 %",
          "20 g dunkle Schokolade",
          "20 g Honig",
          "20 g Nüsse"
        ],
        "protein": 38.2,
        "kh": 123.4,
        "fett": 29.9,
        "kcal": 916,
        "obstGemuese": 200,
        "prep": "Alles außer Nüssen/Schokolade verrühren und als Baked Oats backen. Toppings danach ergänzen. Mehrere Portionen auf einmal backen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "12 g Whey · 9 g Honig · 14 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 9.6,
        "kh": 8.3,
        "fett": 14.7,
        "kcal": 204,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.4,
      "kh": 519.3,
      "fett": 125.4,
      "kcal": 4007,
      "obstGemuese": 1360
    }
  },
  {
    "tag": 13,
    "fokus": "Blumenkohl, Karotte, Brokkoli · Beeren, Banane, Apfel",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B1",
        "name": "Mixed-Berry-Cheesecake-Oats XL",
        "zutaten": [
          "80 g Haferflocken",
          "250 ml Milch 1,5 %",
          "20 g Whey",
          "150 g griechischer Joghurt 0 %",
          "150 g Beeren",
          "150 g Banane",
          "20 g Erdnussmus",
          "15 g Honig"
        ],
        "protein": 58.0,
        "kh": 135.8,
        "fett": 22.0,
        "kcal": 973,
        "obstGemuese": 300,
        "prep": "Haferflocken mit Milch kochen. Whey und Joghurt einrühren. Obst, Erdnussmus und Honig daraufgeben."
      },
      {
        "position": "Lunch",
        "code": "L5",
        "name": "Linsen-Curry-Reis-Bowl",
        "zutaten": [
          "250 g gekochter Reis",
          "250 g gekochte Linsen",
          "350 g Gemüse",
          "150 g leichte Kokosmilch",
          "10 g Öl",
          "Curry, Ingwer, Knoblauch"
        ],
        "protein": 37.8,
        "kh": 146.0,
        "fett": 21.8,
        "kcal": 931,
        "obstGemuese": 350,
        "prep": "Linsen, Gemüse und Kokosmilch als Curry kochen. Mit Reis portionieren; Öl am Ende einrühren."
      },
      {
        "position": "Dinner",
        "code": "D6",
        "name": "Tofu-Gemüse-Nudel-Bowl",
        "zutaten": [
          "250 g gekochte Vollkornnudeln",
          "200 g Tofu",
          "350 g Gemüse",
          "150 g Tomatensauce",
          "10 g Öl",
          "Kräuter und Gewürze"
        ],
        "protein": 55.8,
        "kh": 109.5,
        "fett": 33.5,
        "kcal": 963,
        "obstGemuese": 500,
        "prep": "Tofu anbraten. Gemüse und Tomatensauce vorkochen. Mit Nudeln portionieren."
      },
      {
        "position": "Snack",
        "code": "S1",
        "name": "Berry-Granola-Protein-Bowl XL",
        "zutaten": [
          "300 g griechischer Joghurt 0 %",
          "100 g Granola",
          "150 g Beeren",
          "25 g Nüsse",
          "20 g dunkle Schokolade",
          "15 g Honig"
        ],
        "protein": 48.1,
        "kh": 120.3,
        "fett": 38.2,
        "kcal": 1017,
        "obstGemuese": 150,
        "prep": "Joghurt vorkonfektionieren. Granola, Nüsse und Schokolade erst kurz vor dem Essen ergänzen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "0 g Whey · 9 g Honig · 9 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 0.0,
        "kh": 7.4,
        "fett": 9.0,
        "kcal": 111,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 199.7,
      "kh": 519.0,
      "fett": 124.5,
      "kcal": 3995,
      "obstGemuese": 1300
    }
  },
  {
    "tag": 14,
    "fokus": "Zucchini, Paprika, grüne Bohnen · Banane, Beeren, Orange",
    "mahlzeiten": [
      {
        "position": "Frühstück",
        "code": "B1",
        "name": "Mixed-Berry-Cheesecake-Oats XL",
        "zutaten": [
          "80 g Haferflocken",
          "250 ml Milch 1,5 %",
          "20 g Whey",
          "150 g griechischer Joghurt 0 %",
          "150 g Beeren",
          "150 g Banane",
          "20 g Erdnussmus",
          "15 g Honig"
        ],
        "protein": 58.0,
        "kh": 135.8,
        "fett": 22.0,
        "kcal": 973,
        "obstGemuese": 300,
        "prep": "Haferflocken mit Milch kochen. Whey und Joghurt einrühren. Obst, Erdnussmus und Honig daraufgeben."
      },
      {
        "position": "Lunch",
        "code": "L5",
        "name": "Linsen-Curry-Reis-Bowl",
        "zutaten": [
          "250 g gekochter Reis",
          "250 g gekochte Linsen",
          "350 g Gemüse",
          "150 g leichte Kokosmilch",
          "10 g Öl",
          "Curry, Ingwer, Knoblauch"
        ],
        "protein": 37.8,
        "kh": 146.0,
        "fett": 21.8,
        "kcal": 931,
        "obstGemuese": 350,
        "prep": "Linsen, Gemüse und Kokosmilch als Curry kochen. Mit Reis portionieren; Öl am Ende einrühren."
      },
      {
        "position": "Dinner",
        "code": "D3",
        "name": "Chicken-Sweet-Potato-Avocado-Bowl",
        "zutaten": [
          "450 g Süßkartoffel",
          "120 g gegarte Hähnchenbrust",
          "300 g Gemüse",
          "20 g Öl",
          "60 g Avocado",
          "Paprika, Knoblauch, Chili"
        ],
        "protein": 51.6,
        "kh": 113.4,
        "fett": 34.7,
        "kcal": 972,
        "obstGemuese": 360,
        "prep": "Süßkartoffel rösten, Hähnchen und Gemüse garen. Avocado erst beim Servieren dazugeben."
      },
      {
        "position": "Snack",
        "code": "S1",
        "name": "Berry-Granola-Protein-Bowl XL",
        "zutaten": [
          "300 g griechischer Joghurt 0 %",
          "100 g Granola",
          "150 g Beeren",
          "25 g Nüsse",
          "20 g dunkle Schokolade",
          "15 g Honig"
        ],
        "protein": 48.1,
        "kh": 120.3,
        "fett": 38.2,
        "kcal": 1017,
        "obstGemuese": 150,
        "prep": "Joghurt vorkonfektionieren. Granola, Nüsse und Schokolade erst kurz vor dem Essen ergänzen."
      },
      {
        "position": "Makro-Finisher",
        "code": "MF",
        "name": "Tageskorrektur",
        "zutaten": [
          "6 g Whey · 4 g Honig · 8 g Öl",
          "In die vier Mahlzeiten integrieren."
        ],
        "protein": 4.8,
        "kh": 3.8,
        "fett": 8.4,
        "kcal": 110,
        "obstGemuese": 0,
        "prep": "Whey in Frühstück/Snack; Honig in Frühstück/Snack; Öl auf Lunch/Dinner verteilen."
      }
    ],
    "summe": {
      "protein": 200.3,
      "kh": 519.3,
      "fett": 125.1,
      "kcal": 4004,
      "obstGemuese": 1160
    }
  }
];

export const EINKAUF_A: EinkaufPos[] = [
  {
    "name": "Ananas",
    "menge": 300.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Avocado",
    "menge": 280.0,
    "einheit": "g",
    "hinweis": "essbarer Anteil"
  },
  {
    "name": "Bagel/Bagel Thins",
    "menge": 360.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Bananen",
    "menge": 1950.0,
    "einheit": "g",
    "hinweis": "essbarer Anteil"
  },
  {
    "name": "Beeren",
    "menge": 1100.0,
    "einheit": "g",
    "hinweis": "frisch oder TK"
  },
  {
    "name": "Bohnen, gekocht",
    "menge": 100.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Cornflakes",
    "menge": 200.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Dunkle Schokolade",
    "menge": 140.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Edamame",
    "menge": 200.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Eier",
    "menge": 10.0,
    "einheit": "Stück",
    "hinweis": ""
  },
  {
    "name": "Eiklar",
    "menge": 200.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Erdnussmus",
    "menge": 80.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Gemüse-/Salatmix",
    "menge": 4400.0,
    "einheit": "g",
    "hinweis": "nach Tagesfokus aufteilen"
  },
  {
    "name": "Granola",
    "menge": 100.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Griechischer Joghurt 0 %",
    "menge": 1650.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Haferflocken",
    "menge": 660.0,
    "einheit": "g",
    "hinweis": "trocken"
  },
  {
    "name": "Honig",
    "menge": 270.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Hähnchenbrust, gegart",
    "menge": 360.0,
    "einheit": "g",
    "hinweis": "roh etwas mehr einkaufen"
  },
  {
    "name": "Kartoffeln",
    "menge": 900.0,
    "einheit": "g",
    "hinweis": "Rohgewicht"
  },
  {
    "name": "Kichererbsen, gekocht",
    "menge": 150.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Lachs, gegart",
    "menge": 150.0,
    "einheit": "g",
    "hinweis": "roh etwas mehr einkaufen"
  },
  {
    "name": "Leichte Kokosmilch",
    "menge": 150.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Leichter Reibekäse",
    "menge": 40.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Light-Mayonnaise/Sauce",
    "menge": 40.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Linsen, gekocht",
    "menge": 250.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Marmelade",
    "menge": 60.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Milch 1,5 %",
    "menge": 1450.0,
    "einheit": "ml",
    "hinweis": ""
  },
  {
    "name": "Nüsse",
    "menge": 180.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Oliven- oder Rapsöl",
    "menge": 230.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Parmesan",
    "menge": 10.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Pesto",
    "menge": 20.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Reis, gekocht",
    "menge": 1750.0,
    "einheit": "g",
    "hinweis": "entspricht grob einem Drittel Trockengewicht"
  },
  {
    "name": "Rinderhack 5 %, gegart",
    "menge": 240.0,
    "einheit": "g",
    "hinweis": "roh etwas mehr einkaufen"
  },
  {
    "name": "Süßkartoffeln",
    "menge": 450.0,
    "einheit": "g",
    "hinweis": "Rohgewicht"
  },
  {
    "name": "Thunfisch, abgetropft",
    "menge": 100.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Tofu",
    "menge": 1050.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Tomatensauce",
    "menge": 800.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Tortilla",
    "menge": 50.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Vollkornnudeln, gekocht",
    "menge": 1350.0,
    "einheit": "g",
    "hinweis": "entspricht grob 40 % Trockengewicht"
  },
  {
    "name": "Whey",
    "menge": 130.0,
    "einheit": "g",
    "hinweis": "nach Produktetikett"
  }
];

export const EINKAUF_B: EinkaufPos[] = [
  {
    "name": "Ananas",
    "menge": 150.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Avocado",
    "menge": 280.0,
    "einheit": "g",
    "hinweis": "essbarer Anteil"
  },
  {
    "name": "Bagel/Bagel Thins",
    "menge": 360.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Bananen",
    "menge": 1450.0,
    "einheit": "g",
    "hinweis": "essbarer Anteil"
  },
  {
    "name": "Beeren",
    "menge": 1550.0,
    "einheit": "g",
    "hinweis": "frisch oder TK"
  },
  {
    "name": "Cornflakes",
    "menge": 200.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Dunkle Schokolade",
    "menge": 120.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Edamame",
    "menge": 100.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Eier",
    "menge": 4.0,
    "einheit": "Stück",
    "hinweis": ""
  },
  {
    "name": "Eiklar",
    "menge": 100.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Erdnussmus",
    "menge": 120.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Gemüse-/Salatmix",
    "menge": 4500.0,
    "einheit": "g",
    "hinweis": "nach Tagesfokus aufteilen"
  },
  {
    "name": "Granola",
    "menge": 400.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Griechischer Joghurt 0 %",
    "menge": 2100.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Haferflocken",
    "menge": 460.0,
    "einheit": "g",
    "hinweis": "trocken"
  },
  {
    "name": "Honig",
    "menge": 210.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Hähnchenbrust, gegart",
    "menge": 360.0,
    "einheit": "g",
    "hinweis": "roh etwas mehr einkaufen"
  },
  {
    "name": "Kartoffeln",
    "menge": 500.0,
    "einheit": "g",
    "hinweis": "Rohgewicht"
  },
  {
    "name": "Lachs, gegart",
    "menge": 150.0,
    "einheit": "g",
    "hinweis": "roh etwas mehr einkaufen"
  },
  {
    "name": "Leichte Kokosmilch",
    "menge": 450.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Leichter Reibekäse",
    "menge": 20.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Light-Mayonnaise/Sauce",
    "menge": 20.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Linsen, gekocht",
    "menge": 750.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Marmelade",
    "menge": 70.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Milch 1,5 %",
    "menge": 1700.0,
    "einheit": "ml",
    "hinweis": ""
  },
  {
    "name": "Nüsse",
    "menge": 170.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Oliven- oder Rapsöl",
    "menge": 230.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Parmesan",
    "menge": 10.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Pesto",
    "menge": 20.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Reis, gekocht",
    "menge": 1650.0,
    "einheit": "g",
    "hinweis": "entspricht grob einem Drittel Trockengewicht"
  },
  {
    "name": "Rinderhack 5 %, gegart",
    "menge": 220.0,
    "einheit": "g",
    "hinweis": "roh etwas mehr einkaufen"
  },
  {
    "name": "Süßkartoffeln",
    "menge": 900.0,
    "einheit": "g",
    "hinweis": "Rohgewicht"
  },
  {
    "name": "Thunfisch, abgetropft",
    "menge": 100.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Tofu",
    "menge": 800.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Tomatensauce",
    "menge": 800.0,
    "einheit": "g",
    "hinweis": ""
  },
  {
    "name": "Vollkornnudeln, gekocht",
    "menge": 1400.0,
    "einheit": "g",
    "hinweis": "entspricht grob 40 % Trockengewicht"
  },
  {
    "name": "Whey",
    "menge": 170.0,
    "einheit": "g",
    "hinweis": "nach Produktetikett"
  }
];

export const MEAL_PREP: MealPrepZeile[] = [
  {
    "zeitpunkt": "Sonntag · Woche A",
    "fuerTage": "Zyklustage 1–4",
    "kohlenhydrat": "Reis, Nudeln und Kartoffeln chargenweise garen",
    "protein": "Hähnchen, Tofu, Lachs/Rind nach Tagesplan garen",
    "gemuese": "Gemüse für 4 Tage schneiden; Beeren/Ananas portionieren",
    "ablauf": "Warme Komponenten vollständig abkühlen lassen, portionieren und kühlen. Saucen, Avocado, Granola und Nüsse getrennt halten."
  },
  {
    "zeitpunkt": "Mittwoch · Woche A",
    "fuerTage": "Zyklustage 5–7",
    "kohlenhydrat": "Restliche Reis-/Kartoffel-/Nudelportionen garen",
    "protein": "Rind, Hähnchen und Tofu frisch für die zweite Wochenhälfte zubereiten",
    "gemuese": "Gemüse und Obst für 3 Tage vorbereiten",
    "ablauf": "Baked Oats in mehreren Portionen backen. Kalte Toppings erst beim Essen ergänzen."
  },
  {
    "zeitpunkt": "Sonntag · Woche B",
    "fuerTage": "Zyklustage 8–11",
    "kohlenhydrat": "Reis und Nudeln für vier Tage vorkochen",
    "protein": "Linsen-Curry, Tofu, Lachs und Thunfischkomponenten vorbereiten",
    "gemuese": "Gemüsemix nach Tagesfokus; Obst portionieren",
    "ablauf": "Curry und Tomatensaucen eignen sich besonders gut zum Einfrieren. Avocado frisch schneiden."
  },
  {
    "zeitpunkt": "Mittwoch · Woche B",
    "fuerTage": "Zyklustage 12–14",
    "kohlenhydrat": "Nudeln, Reis und Süßkartoffeln für drei Tage vorbereiten",
    "protein": "Hähnchen, Rind, Tofu und Linsenkomponenten zubereiten",
    "gemuese": "Gemüse und Beeren für drei Tage vorbereiten",
    "ablauf": "Nach Tag 14 wieder mit Zyklustag 1 beginnen."
  },
  {
    "zeitpunkt": "Täglich",
    "fuerTage": "Alle Tage",
    "kohlenhydrat": "—",
    "protein": "—",
    "gemuese": "Obst/Gemüse nach Fokus ergänzen",
    "ablauf": "Makro-Finisher exakt abwiegen. Bei Markenabweichungen zuerst Honig oder Öl um 5–10 g anpassen."
  }
];

export const QUELLEN: Quelle[] = [
  {
    "quelle": "SMV Fitness Recipe Collection No. 01",
    "url": "Nutzer-PDF: g4ZxmbNyUCE84UqkDz7GN5aB0kDATZv01uYD95KJ.pdf",
    "verwendung": "Rezeptideen für Oats, Protein Bowl, Crispy Chicken, Big-Mac-/Taco-Bowls und Banana Bread",
    "hinweis": "Portionen wurden für den 4000-kcal-Plan angepasst; Makros wurden neu näherungsweise berechnet."
  },
  {
    "quelle": "Deutsche Gesellschaft für Ernährung",
    "url": "https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/",
    "verwendung": "Orientierung für viel und buntes Obst/Gemüse, Vollkorn, Hülsenfrüchte, Nüsse und pflanzliche Öle",
    "hinweis": "Allgemeine Empfehlung für gesunde Erwachsene; individuelle Bedürfnisse können abweichen."
  },
  {
    "quelle": "EFSA · Dietary Reference Values for fats",
    "url": "https://www.efsa.europa.eu/en/efsajournal/pub/1461",
    "verwendung": "Einordnung des Fettanteils",
    "hinweis": "125 g Fett bei rund 4000 kcal entsprechen etwa 28 Energieprozent."
  },
  {
    "quelle": "EFSA · Dietary fibre",
    "url": "https://www.efsa.europa.eu/en/efsajournal/pub/1462",
    "verwendung": "Orientierung zur Ballaststoffzufuhr",
    "hinweis": "Der Plan setzt auf Vollkorn, Hülsenfrüchte, Obst und Gemüse; konkrete Ballaststoffe hängen von Produkten ab."
  },
  {
    "quelle": "ISSN · Protein position stand",
    "url": "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8",
    "verwendung": "Einordnung der Proteinmenge bei Sportlern",
    "hinweis": "200 g Protein sind ein Nutzerziel; Angemessenheit hängt unter anderem vom Körpergewicht ab."
  }
];
