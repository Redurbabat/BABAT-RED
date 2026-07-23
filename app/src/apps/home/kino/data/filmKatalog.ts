/* ============================================================
 * 🎬 Kuratierter Film- & Serien-Katalog (Bestenliste).
 * Eine sorgfältig zusammengestellte Auswahl weithin gefeierter,
 * bekannter Titel (Klassiker, Oscar-/Kritiker-Lieblinge, moderne
 * Highlights) über viele Genres und Jahrzehnte. KEIN vollständiges
 * Verzeichnis — als Startpunkt zum Stöbern und Übernehmen gedacht,
 * beliebig erweiterbar. Titel wo verbreitet in der geläufigen Form.
 * ============================================================ */

import type { FilmTyp } from "../services/KinoService";

export interface KatalogFilm { titel: string; jahr: number; typ: FilmTyp; genre: string; regie?: string; }

export const FILM_KATALOG: KatalogFilm[] = [
  // ---- Drama / Klassiker ----
  { titel: "Die Verurteilten (The Shawshank Redemption)", jahr: 1994, typ: "film", genre: "Drama", regie: "Frank Darabont" },
  { titel: "Der Pate (The Godfather)", jahr: 1972, typ: "film", genre: "Krimi", regie: "Francis Ford Coppola" },
  { titel: "Der Pate II", jahr: 1974, typ: "film", genre: "Krimi", regie: "Francis Ford Coppola" },
  { titel: "Schindlers Liste", jahr: 1993, typ: "film", genre: "Drama", regie: "Steven Spielberg" },
  { titel: "Die zwölf Geschworenen (12 Angry Men)", jahr: 1957, typ: "film", genre: "Drama", regie: "Sidney Lumet" },
  { titel: "Forrest Gump", jahr: 1994, typ: "film", genre: "Drama", regie: "Robert Zemeckis" },
  { titel: "Fight Club", jahr: 1999, typ: "film", genre: "Drama", regie: "David Fincher" },
  { titel: "GoodFellas", jahr: 1990, typ: "film", genre: "Krimi", regie: "Martin Scorsese" },
  { titel: "Einer flog über das Kuckucksnest", jahr: 1975, typ: "film", genre: "Drama", regie: "Miloš Forman" },
  { titel: "Pulp Fiction", jahr: 1994, typ: "film", genre: "Krimi", regie: "Quentin Tarantino" },
  { titel: "Citizen Kane", jahr: 1941, typ: "film", genre: "Drama", regie: "Orson Welles" },
  { titel: "Casablanca", jahr: 1942, typ: "film", genre: "Romanze", regie: "Michael Curtiz" },
  { titel: "Taxi Driver", jahr: 1976, typ: "film", genre: "Drama", regie: "Martin Scorsese" },
  { titel: "Wie ein wilder Stier (Raging Bull)", jahr: 1980, typ: "film", genre: "Drama", regie: "Martin Scorsese" },
  { titel: "Departed – Unter Feinden", jahr: 2006, typ: "film", genre: "Krimi", regie: "Martin Scorsese" },
  { titel: "The Wolf of Wall Street", jahr: 2013, typ: "film", genre: "Drama", regie: "Martin Scorsese" },
  { titel: "American Beauty", jahr: 1999, typ: "film", genre: "Drama", regie: "Sam Mendes" },
  { titel: "Die Truman Show", jahr: 1998, typ: "film", genre: "Drama", regie: "Peter Weir" },
  { titel: "Good Will Hunting", jahr: 1997, typ: "film", genre: "Drama", regie: "Gus Van Sant" },
  { titel: "Der Club der toten Dichter", jahr: 1989, typ: "film", genre: "Drama", regie: "Peter Weir" },
  { titel: "Rain Man", jahr: 1988, typ: "film", genre: "Drama", regie: "Barry Levinson" },
  { titel: "A Beautiful Mind", jahr: 2001, typ: "film", genre: "Drama", regie: "Ron Howard" },
  { titel: "The Green Mile", jahr: 1999, typ: "film", genre: "Drama", regie: "Frank Darabont" },
  { titel: "Gran Torino", jahr: 2008, typ: "film", genre: "Drama", regie: "Clint Eastwood" },
  { titel: "Million Dollar Baby", jahr: 2004, typ: "film", genre: "Drama", regie: "Clint Eastwood" },
  { titel: "12 Years a Slave", jahr: 2013, typ: "film", genre: "Drama", regie: "Steve McQueen" },
  { titel: "Moonlight", jahr: 2016, typ: "film", genre: "Drama", regie: "Barry Jenkins" },
  { titel: "Nomadland", jahr: 2020, typ: "film", genre: "Drama", regie: "Chloé Zhao" },
  { titel: "Oppenheimer", jahr: 2023, typ: "film", genre: "Drama", regie: "Christopher Nolan" },
  { titel: "The Social Network", jahr: 2010, typ: "film", genre: "Drama", regie: "David Fincher" },
  { titel: "Birdman", jahr: 2014, typ: "film", genre: "Drama", regie: "Alejandro G. Iñárritu" },
  { titel: "Whiplash", jahr: 2014, typ: "film", genre: "Drama", regie: "Damien Chazelle" },
  { titel: "Requiem for a Dream", jahr: 2000, typ: "film", genre: "Drama", regie: "Darren Aronofsky" },
  { titel: "There Will Be Blood", jahr: 2007, typ: "film", genre: "Drama", regie: "Paul Thomas Anderson" },
  { titel: "Joker", jahr: 2019, typ: "film", genre: "Drama", regie: "Todd Phillips" },
  { titel: "Sunset Boulevard", jahr: 1950, typ: "film", genre: "Drama", regie: "Billy Wilder" },
  { titel: "Vom Winde verweht", jahr: 1939, typ: "film", genre: "Drama", regie: "Victor Fleming" },

  // ---- Thriller / Krimi ----
  { titel: "Se7en – Sieben", jahr: 1995, typ: "film", genre: "Thriller", regie: "David Fincher" },
  { titel: "Das Schweigen der Lämmer", jahr: 1991, typ: "film", genre: "Thriller", regie: "Jonathan Demme" },
  { titel: "Die üblichen Verdächtigen", jahr: 1995, typ: "film", genre: "Thriller", regie: "Bryan Singer" },
  { titel: "L.A. Confidential", jahr: 1997, typ: "film", genre: "Krimi", regie: "Curtis Hanson" },
  { titel: "Chinatown", jahr: 1974, typ: "film", genre: "Krimi", regie: "Roman Polanski" },
  { titel: "Fargo", jahr: 1996, typ: "film", genre: "Krimi", regie: "Joel & Ethan Coen" },
  { titel: "No Country for Old Men", jahr: 2007, typ: "film", genre: "Thriller", regie: "Joel & Ethan Coen" },
  { titel: "Heat", jahr: 1995, typ: "film", genre: "Krimi", regie: "Michael Mann" },
  { titel: "Zodiac", jahr: 2007, typ: "film", genre: "Thriller", regie: "David Fincher" },
  { titel: "Gone Girl", jahr: 2014, typ: "film", genre: "Thriller", regie: "David Fincher" },
  { titel: "Prisoners", jahr: 2013, typ: "film", genre: "Thriller", regie: "Denis Villeneuve" },
  { titel: "Sicario", jahr: 2015, typ: "film", genre: "Thriller", regie: "Denis Villeneuve" },
  { titel: "Knives Out – Mord ist Familiensache", jahr: 2019, typ: "film", genre: "Krimi", regie: "Rian Johnson" },
  { titel: "Memento", jahr: 2000, typ: "film", genre: "Thriller", regie: "Christopher Nolan" },
  { titel: "Prestige – Die Meister der Magie", jahr: 2006, typ: "film", genre: "Thriller", regie: "Christopher Nolan" },
  { titel: "Black Swan", jahr: 2010, typ: "film", genre: "Thriller", regie: "Darren Aronofsky" },
  { titel: "Oldboy", jahr: 2003, typ: "film", genre: "Thriller", regie: "Park Chan-wook" },
  { titel: "Parasite", jahr: 2019, typ: "film", genre: "Thriller", regie: "Bong Joon-ho" },
  { titel: "Reservoir Dogs", jahr: 1992, typ: "film", genre: "Krimi", regie: "Quentin Tarantino" },
  { titel: "Das Fenster zum Hof", jahr: 1954, typ: "film", genre: "Thriller", regie: "Alfred Hitchcock" },
  { titel: "Vertigo – Aus dem Reich der Toten", jahr: 1958, typ: "film", genre: "Thriller", regie: "Alfred Hitchcock" },
  { titel: "Der unsichtbare Dritte (North by Northwest)", jahr: 1959, typ: "film", genre: "Thriller", regie: "Alfred Hitchcock" },
  { titel: "M – Eine Stadt sucht einen Mörder", jahr: 1931, typ: "film", genre: "Krimi", regie: "Fritz Lang" },

  // ---- Sci-Fi ----
  { titel: "The Matrix", jahr: 1999, typ: "film", genre: "Sci-Fi", regie: "Lana & Lilly Wachowski" },
  { titel: "Inception", jahr: 2010, typ: "film", genre: "Sci-Fi", regie: "Christopher Nolan" },
  { titel: "Interstellar", jahr: 2014, typ: "film", genre: "Sci-Fi", regie: "Christopher Nolan" },
  { titel: "2001: Odyssee im Weltraum", jahr: 1968, typ: "film", genre: "Sci-Fi", regie: "Stanley Kubrick" },
  { titel: "Blade Runner", jahr: 1982, typ: "film", genre: "Sci-Fi", regie: "Ridley Scott" },
  { titel: "Blade Runner 2049", jahr: 2017, typ: "film", genre: "Sci-Fi", regie: "Denis Villeneuve" },
  { titel: "Arrival", jahr: 2016, typ: "film", genre: "Sci-Fi", regie: "Denis Villeneuve" },
  { titel: "Dune", jahr: 2021, typ: "film", genre: "Sci-Fi", regie: "Denis Villeneuve" },
  { titel: "Ex Machina", jahr: 2014, typ: "film", genre: "Sci-Fi", regie: "Alex Garland" },
  { titel: "Her", jahr: 2013, typ: "film", genre: "Sci-Fi", regie: "Spike Jonze" },
  { titel: "Gravity", jahr: 2013, typ: "film", genre: "Sci-Fi", regie: "Alfonso Cuarón" },
  { titel: "Children of Men", jahr: 2006, typ: "film", genre: "Sci-Fi", regie: "Alfonso Cuarón" },
  { titel: "Metropolis", jahr: 1927, typ: "film", genre: "Sci-Fi", regie: "Fritz Lang" },
  { titel: "Krieg der Sterne (Star Wars: Eine neue Hoffnung)", jahr: 1977, typ: "film", genre: "Sci-Fi", regie: "George Lucas" },
  { titel: "Das Imperium schlägt zurück", jahr: 1980, typ: "film", genre: "Sci-Fi", regie: "Irvin Kershner" },
  { titel: "Zurück in die Zukunft", jahr: 1985, typ: "film", genre: "Sci-Fi", regie: "Robert Zemeckis" },
  { titel: "E.T. – Der Ausserirdische", jahr: 1982, typ: "film", genre: "Sci-Fi", regie: "Steven Spielberg" },
  { titel: "Terminator 2 – Tag der Abrechnung", jahr: 1991, typ: "film", genre: "Sci-Fi", regie: "James Cameron" },
  { titel: "Alien – Das unheimliche Wesen", jahr: 1979, typ: "film", genre: "Sci-Fi", regie: "Ridley Scott" },
  { titel: "Aliens – Die Rückkehr", jahr: 1986, typ: "film", genre: "Sci-Fi", regie: "James Cameron" },
  { titel: "Avatar – Aufbruch nach Pandora", jahr: 2009, typ: "film", genre: "Sci-Fi", regie: "James Cameron" },
  { titel: "Everything Everywhere All at Once", jahr: 2022, typ: "film", genre: "Sci-Fi", regie: "Daniel Kwan & Daniel Scheinert" },
  { titel: "Vergiss mein nicht!", jahr: 2004, typ: "film", genre: "Sci-Fi", regie: "Michel Gondry" },

  // ---- Action / Abenteuer ----
  { titel: "The Dark Knight", jahr: 2008, typ: "film", genre: "Action", regie: "Christopher Nolan" },
  { titel: "Gladiator", jahr: 2000, typ: "film", genre: "Action", regie: "Ridley Scott" },
  { titel: "Mad Max: Fury Road", jahr: 2015, typ: "film", genre: "Action", regie: "George Miller" },
  { titel: "Kill Bill: Vol. 1", jahr: 2003, typ: "film", genre: "Action", regie: "Quentin Tarantino" },
  { titel: "Jäger des verlorenen Schatzes", jahr: 1981, typ: "film", genre: "Abenteuer", regie: "Steven Spielberg" },
  { titel: "Jurassic Park", jahr: 1993, typ: "film", genre: "Abenteuer", regie: "Steven Spielberg" },
  { titel: "Der weisse Hai (Jaws)", jahr: 1975, typ: "film", genre: "Thriller", regie: "Steven Spielberg" },
  { titel: "Der Revenant", jahr: 2015, typ: "film", genre: "Abenteuer", regie: "Alejandro G. Iñárritu" },
  { titel: "Die sieben Samurai", jahr: 1954, typ: "film", genre: "Abenteuer", regie: "Akira Kurosawa" },
  { titel: "Lawrence von Arabien", jahr: 1962, typ: "film", genre: "Abenteuer", regie: "David Lean" },

  // ---- Fantasy ----
  { titel: "Der Herr der Ringe: Die Gefährten", jahr: 2001, typ: "film", genre: "Fantasy", regie: "Peter Jackson" },
  { titel: "Der Herr der Ringe: Die zwei Türme", jahr: 2002, typ: "film", genre: "Fantasy", regie: "Peter Jackson" },
  { titel: "Der Herr der Ringe: Die Rückkehr des Königs", jahr: 2003, typ: "film", genre: "Fantasy", regie: "Peter Jackson" },
  { titel: "Pans Labyrinth", jahr: 2006, typ: "film", genre: "Fantasy", regie: "Guillermo del Toro" },
  { titel: "Der Zauberer von Oz", jahr: 1939, typ: "film", genre: "Fantasy", regie: "Victor Fleming" },

  // ---- Kriegsfilm ----
  { titel: "Der Soldat James Ryan", jahr: 1998, typ: "film", genre: "Kriegsfilm", regie: "Steven Spielberg" },
  { titel: "Apocalypse Now", jahr: 1979, typ: "film", genre: "Kriegsfilm", regie: "Francis Ford Coppola" },
  { titel: "Full Metal Jacket", jahr: 1987, typ: "film", genre: "Kriegsfilm", regie: "Stanley Kubrick" },
  { titel: "Das Boot", jahr: 1981, typ: "film", genre: "Kriegsfilm", regie: "Wolfgang Petersen" },
  { titel: "Die Brücke am Kwai", jahr: 1957, typ: "film", genre: "Kriegsfilm", regie: "David Lean" },
  { titel: "Inglourious Basterds", jahr: 2009, typ: "film", genre: "Kriegsfilm", regie: "Quentin Tarantino" },
  { titel: "1917", jahr: 2019, typ: "film", genre: "Kriegsfilm", regie: "Sam Mendes" },
  { titel: "Der Pianist", jahr: 2002, typ: "film", genre: "Drama", regie: "Roman Polanski" },

  // ---- Western ----
  { titel: "Spiel mir das Lied vom Tod", jahr: 1968, typ: "film", genre: "Western", regie: "Sergio Leone" },
  { titel: "Zwei glorreiche Halunken", jahr: 1966, typ: "film", genre: "Western", regie: "Sergio Leone" },
  { titel: "Erbarmungslos (Unforgiven)", jahr: 1992, typ: "film", genre: "Western", regie: "Clint Eastwood" },
  { titel: "Django Unchained", jahr: 2012, typ: "film", genre: "Western", regie: "Quentin Tarantino" },

  // ---- Horror ----
  { titel: "Der Exorzist", jahr: 1973, typ: "film", genre: "Horror", regie: "William Friedkin" },
  { titel: "Shining", jahr: 1980, typ: "film", genre: "Horror", regie: "Stanley Kubrick" },
  { titel: "Psycho", jahr: 1960, typ: "film", genre: "Horror", regie: "Alfred Hitchcock" },
  { titel: "Das Ding aus einer anderen Welt (The Thing)", jahr: 1982, typ: "film", genre: "Horror", regie: "John Carpenter" },
  { titel: "Halloween – Die Nacht des Grauens", jahr: 1978, typ: "film", genre: "Horror", regie: "John Carpenter" },
  { titel: "Get Out", jahr: 2017, typ: "film", genre: "Horror", regie: "Jordan Peele" },
  { titel: "Hereditary – Das Vermächtnis", jahr: 2018, typ: "film", genre: "Horror", regie: "Ari Aster" },
  { titel: "Es (It)", jahr: 2017, typ: "film", genre: "Horror" },

  // ---- Komödie / Musical ----
  { titel: "Manche mögen's heiss", jahr: 1959, typ: "film", genre: "Komödie", regie: "Billy Wilder" },
  { titel: "Das Appartement", jahr: 1960, typ: "film", genre: "Komödie", regie: "Billy Wilder" },
  { titel: "The Big Lebowski", jahr: 1998, typ: "film", genre: "Komödie", regie: "Joel & Ethan Coen" },
  { titel: "Grand Budapest Hotel", jahr: 2014, typ: "film", genre: "Komödie", regie: "Wes Anderson" },
  { titel: "Moderne Zeiten", jahr: 1936, typ: "film", genre: "Komödie", regie: "Charlie Chaplin" },
  { titel: "Der grosse Diktator", jahr: 1940, typ: "film", genre: "Komödie", regie: "Charlie Chaplin" },
  { titel: "Du sollst mein Glücksstern sein (Singin' in the Rain)", jahr: 1952, typ: "film", genre: "Musical", regie: "Gene Kelly & Stanley Donen" },
  { titel: "La La Land", jahr: 2016, typ: "film", genre: "Musical", regie: "Damien Chazelle" },

  // ---- International ----
  { titel: "Die fabelhafte Welt der Amélie", jahr: 2001, typ: "film", genre: "Romanze", regie: "Jean-Pierre Jeunet" },
  { titel: "Cinema Paradiso", jahr: 1988, typ: "film", genre: "Drama", regie: "Giuseppe Tornatore" },
  { titel: "Das Leben ist schön", jahr: 1997, typ: "film", genre: "Drama", regie: "Roberto Benigni" },
  { titel: "City of God", jahr: 2002, typ: "film", genre: "Krimi", regie: "Fernando Meirelles" },
  { titel: "Das Leben der Anderen", jahr: 2006, typ: "film", genre: "Drama", regie: "Florian Henckel von Donnersmarck" },
  { titel: "Lola rennt", jahr: 1998, typ: "film", genre: "Thriller", regie: "Tom Tykwer" },
  { titel: "La Dolce Vita", jahr: 1960, typ: "film", genre: "Drama", regie: "Federico Fellini" },
  { titel: "8½", jahr: 1963, typ: "film", genre: "Drama", regie: "Federico Fellini" },
  { titel: "Rashomon", jahr: 1950, typ: "film", genre: "Drama", regie: "Akira Kurosawa" },
  { titel: "Die Reise nach Tokio", jahr: 1953, typ: "film", genre: "Drama", regie: "Yasujirō Ozu" },
  { titel: "Fahrraddiebe", jahr: 1948, typ: "film", genre: "Drama", regie: "Vittorio De Sica" },

  // ---- Animation ----
  { titel: "Chihiros Reise ins Zauberland", jahr: 2001, typ: "film", genre: "Animation", regie: "Hayao Miyazaki" },
  { titel: "Prinzessin Mononoke", jahr: 1997, typ: "film", genre: "Animation", regie: "Hayao Miyazaki" },
  { titel: "Mein Nachbar Totoro", jahr: 1988, typ: "film", genre: "Animation", regie: "Hayao Miyazaki" },
  { titel: "Die letzten Glühwürmchen", jahr: 1988, typ: "film", genre: "Animation", regie: "Isao Takahata" },
  { titel: "Your Name.", jahr: 2016, typ: "film", genre: "Animation", regie: "Makoto Shinkai" },
  { titel: "Toy Story", jahr: 1995, typ: "film", genre: "Animation", regie: "John Lasseter" },
  { titel: "Toy Story 3", jahr: 2010, typ: "film", genre: "Animation", regie: "Lee Unkrich" },
  { titel: "Oben (Up)", jahr: 2009, typ: "film", genre: "Animation", regie: "Pete Docter" },
  { titel: "WALL·E", jahr: 2008, typ: "film", genre: "Animation", regie: "Andrew Stanton" },
  { titel: "Ratatouille", jahr: 2007, typ: "film", genre: "Animation", regie: "Brad Bird" },
  { titel: "Die Unglaublichen", jahr: 2004, typ: "film", genre: "Animation", regie: "Brad Bird" },
  { titel: "Findet Nemo", jahr: 2003, typ: "film", genre: "Animation", regie: "Andrew Stanton" },
  { titel: "Alles steht Kopf", jahr: 2015, typ: "film", genre: "Animation", regie: "Pete Docter" },
  { titel: "Coco", jahr: 2017, typ: "film", genre: "Animation", regie: "Lee Unkrich" },
  { titel: "Der König der Löwen", jahr: 1994, typ: "film", genre: "Animation", regie: "Roger Allers & Rob Minkoff" },
  { titel: "Spider-Man: A New Universe", jahr: 2018, typ: "film", genre: "Animation", regie: "Bob Persichetti, Peter Ramsey & Rodney Rothman" },

  // ---- Serien ----
  { titel: "Breaking Bad", jahr: 2008, typ: "serie", genre: "Krimi", regie: "Vince Gilligan" },
  { titel: "Better Call Saul", jahr: 2015, typ: "serie", genre: "Krimi", regie: "Vince Gilligan & Peter Gould" },
  { titel: "The Wire", jahr: 2002, typ: "serie", genre: "Krimi", regie: "David Simon" },
  { titel: "Die Sopranos", jahr: 1999, typ: "serie", genre: "Krimi", regie: "David Chase" },
  { titel: "Peaky Blinders", jahr: 2013, typ: "serie", genre: "Krimi" },
  { titel: "True Detective", jahr: 2014, typ: "serie", genre: "Krimi" },
  { titel: "Haus des Geldes (Money Heist)", jahr: 2017, typ: "serie", genre: "Krimi" },
  { titel: "Sherlock", jahr: 2010, typ: "serie", genre: "Krimi", regie: "Mark Gatiss & Steven Moffat" },
  { titel: "Game of Thrones", jahr: 2011, typ: "serie", genre: "Fantasy", regie: "David Benioff & D. B. Weiss" },
  { titel: "Chernobyl", jahr: 2019, typ: "serie", genre: "Drama", regie: "Craig Mazin" },
  { titel: "Band of Brothers", jahr: 2001, typ: "serie", genre: "Kriegsfilm", regie: "Steven Spielberg & Tom Hanks" },
  { titel: "Mad Men", jahr: 2007, typ: "serie", genre: "Drama", regie: "Matthew Weiner" },
  { titel: "The Crown", jahr: 2016, typ: "serie", genre: "Drama", regie: "Peter Morgan" },
  { titel: "Succession", jahr: 2018, typ: "serie", genre: "Drama", regie: "Jesse Armstrong" },
  { titel: "The Last of Us", jahr: 2023, typ: "serie", genre: "Drama" },
  { titel: "Twin Peaks", jahr: 1990, typ: "serie", genre: "Drama", regie: "David Lynch & Mark Frost" },
  { titel: "Stranger Things", jahr: 2016, typ: "serie", genre: "Sci-Fi", regie: "The Duffer Brothers" },
  { titel: "Dark", jahr: 2017, typ: "serie", genre: "Sci-Fi", regie: "Baran bo Odar & Jantje Friese" },
  { titel: "Black Mirror", jahr: 2011, typ: "serie", genre: "Sci-Fi" },
  { titel: "Westworld", jahr: 2016, typ: "serie", genre: "Sci-Fi" },
  { titel: "The Mandalorian", jahr: 2019, typ: "serie", genre: "Sci-Fi" },
  { titel: "The Boys", jahr: 2019, typ: "serie", genre: "Action" },
  { titel: "Friends", jahr: 1994, typ: "serie", genre: "Komödie" },
  { titel: "The Office (US)", jahr: 2005, typ: "serie", genre: "Komödie", regie: "Greg Daniels" },
  { titel: "Seinfeld", jahr: 1989, typ: "serie", genre: "Komödie", regie: "Larry David & Jerry Seinfeld" },
  { titel: "Die Simpsons", jahr: 1989, typ: "serie", genre: "Animation", regie: "Matt Groening" },
  { titel: "Rick and Morty", jahr: 2013, typ: "serie", genre: "Animation", regie: "Justin Roiland & Dan Harmon" },
  { titel: "Avatar – Der Herr der Elemente", jahr: 2005, typ: "serie", genre: "Animation" },
  { titel: "Attack on Titan", jahr: 2013, typ: "serie", genre: "Animation" },
  { titel: "Death Note", jahr: 2006, typ: "serie", genre: "Animation" },
  { titel: "Fullmetal Alchemist: Brotherhood", jahr: 2009, typ: "serie", genre: "Animation" },
  { titel: "Planet Erde (Planet Earth)", jahr: 2006, typ: "serie", genre: "Doku" },
];

export interface RegieGruppe { regie: string; filme: KatalogFilm[]; }

/** Katalog nach Regisseur:in gruppieren (nur Titel mit Regie), sortiert
 * nach Anzahl (viele zuerst), dann Name; Filme je Gruppe nach Jahr. */
export function katalogNachRegisseur(katalog: KatalogFilm[] = FILM_KATALOG): RegieGruppe[] {
  const map = new Map<string, KatalogFilm[]>();
  for (const f of katalog) {
    const r = (f.regie ?? "").trim();
    if (!r) continue;
    (map.get(r) ?? map.set(r, []).get(r)!).push(f);
  }
  return [...map.entries()]
    .map(([regie, filme]) => ({ regie, filme: filme.slice().sort((a, b) => a.jahr - b.jahr || a.titel.localeCompare(b.titel, "de")) }))
    .sort((a, b) => b.filme.length - a.filme.length || a.regie.localeCompare(b.regie, "de"));
}
