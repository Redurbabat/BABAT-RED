import type { KartenPaket } from "./kartenBibliothek";

/* ============================================================
 * 📚 Karten-Bibliothek — Inhalts-Welle L12 (2026-07-19)
 * 2 neue Pakete: 🤖 KI & digitale Welt (Medienkompetenz, bewusst OHNE
 * Überschneidung mit 🔐 Digitale Sicherheit) und 🗣 Kommunikation &
 * Umgangsformen (bewusst OHNE Überschneidung mit 💬 Bewerbung & Beruf).
 * Eigene Datei nach REGEL 33; Merge in kartenBibliothek.ts.
 * ============================================================ */

export const NEUE_PAKETE_L12: KartenPaket[] = [
  {
    id: "ki-digital-welt",
    fach: "KI & digitale Welt",
    ico: "🤖",
    farbe: "#8fa5ae",
    beschreibung: "Wie KI funktioniert, Medienkompetenz und kluger Umgang mit dem Netz",
    karten: [
      { f: "Was ist Künstliche Intelligenz (KI)?", b: "Software, die Aufgaben löst, für die sonst menschliche Intelligenz nötig wäre — z. B. Sprache verstehen, Bilder erkennen, Texte schreiben." },
      { f: "Was bedeutet Maschinelles Lernen (ML)?", b: "Statt Regeln zu programmieren, lernt das System Muster aus Beispieldaten — je mehr gute Daten, desto besser das Modell." },
      { f: "Was ist ein Sprachmodell (LLM)?", b: "Ein an riesigen Textmengen trainiertes Modell, das Wort für Wort die wahrscheinlichste Fortsetzung berechnet — so entstehen Antworten, Übersetzungen, Zusammenfassungen." },
      { f: "Was ist ein Prompt?", b: "Die Eingabe/Anweisung an eine KI. Präzise Prompts (Ziel, Kontext, Format) liefern deutlich bessere Ergebnisse als vage Fragen." },
      { f: "Was ist eine KI-Halluzination?", b: "Eine überzeugend klingende, aber falsche Aussage der KI — deshalb wichtige Fakten (Zahlen, Normen, Quellen) immer gegenprüfen." },
      { f: "Was bedeutet Bias in KI-Systemen?", b: "Verzerrungen aus den Trainingsdaten — die KI übernimmt Vorurteile oder Lücken der Daten. Ergebnisse kritisch lesen." },
      { f: "Was ist ein Deepfake?", b: "Mit KI gefälschte Bilder, Stimmen oder Videos, die täuschend echt wirken — bei brisantem Material immer Quelle und Kontext prüfen." },
      { f: "Was ist ein Algorithmus?", b: "Eine eindeutige Schritt-für-Schritt-Anleitung zur Lösung einer Aufgabe — vom Kochrezept bis zum Social-Media-Feed." },
      { f: "Warum zeigen dir Social-Media-Feeds nicht alles?", b: "Empfehlungs-Algorithmen sortieren nach erwarteter Aufmerksamkeit — du siehst, was dich hält, nicht was am wichtigsten ist (Filterblase)." },
      { f: "Was ist die Cloud?", b: "Rechenleistung und Speicher in fremden Rechenzentren, erreichbar übers Internet — deine Daten liegen dann auf fremden Servern (Anbieter prüfen)." },
      { f: "Was bedeutet Open Source?", b: "Software mit offenem Quellcode — jeder darf ihn lesen, prüfen und (je nach Lizenz) verändern und weitergeben." },
      { f: "Was ist deine Datenspur im Netz?", b: "Alles, was du hinterlässt: Suchanfragen, Likes, Standorte, Käufe — daraus entstehen Profile für Werbung und Empfehlungen." },
      { f: "Wozu dienen Cookies?", b: "Kleine Dateien im Browser: nützlich fürs Eingeloggt-Bleiben, aber auch Werkzeug für seitenübergreifendes Tracking — bewusst auswählen statt alles akzeptieren." },
      { f: "Was ist personalisierte Werbung?", b: "Anzeigen auf Basis deines Profils (Interessen, Alter, Standort) — deshalb sehen zwei Menschen nie dieselbe Werbung." },
      { f: "Wie prüfst du eine Nachricht auf Echtheit (Quellenkritik)?", b: "Wer veröffentlicht? Gibt es die Meldung bei mehreren seriösen Quellen? Original-Kontext? Datum aktuell? — erst prüfen, dann teilen." },
      { f: "Was ist Clickbait?", b: "Reisserische Überschriften, die nur Klicks jagen (‚Du wirst nicht glauben …') — der Inhalt hält selten, was der Titel verspricht." },
      { f: "Gilt das Urheberrecht auch im Internet?", b: "Ja — Fotos, Musik und Texte dürfen nicht einfach kopiert/gepostet werden. Freie Lizenzen (z. B. Creative Commons) regeln erlaubte Nutzung." },
      { f: "Was bedeutet das Recht am eigenen Bild?", b: "Fotos/Videos erkennbarer Personen dürfen grundsätzlich nur mit deren Einverständnis veröffentlicht werden — auch in der Klassen-Chatgruppe." },
      { f: "Was ist Cybermobbing und was tust du dagegen?", b: "Blossstellen, Bedrohen oder Ausgrenzen übers Netz. Beweise sichern (Screenshots), blockieren, melden, Hilfe holen — nie allein durchstehen." },
      { f: "Warum wirkt alles im Netz 'gratis', obwohl es das nicht ist?", b: "Bezahlt wird mit Daten und Aufmerksamkeit — Werbung finanziert die Dienste. ‚Wenn es gratis ist, bist du das Produkt' (Faustregel)." },
      { f: "Was ist ein digitaler Fussabdruck bei der Jobsuche?", b: "Arbeitgeber googeln Bewerber — öffentliche Posts, Fotos und Kommentare erzählen deine Geschichte mit. Profile regelmässig aufräumen." },
      { f: "Wie nutzt du KI sinnvoll zum Lernen?", b: "Erklären lassen, Übungsfragen generieren, Feedback zu Texten — aber selbst denken und Fakten prüfen; die KI ist Trainingspartner, nicht Abschreibquelle." },
      { f: "Was ist ein CAPTCHA?", b: "Ein kleiner Test (Bilder anklicken, Häkchen), der Menschen von automatisierten Bots unterscheidet — schützt Dienste vor Massen-Missbrauch." },
      { f: "Was bedeutet Streaming technisch?", b: "Medien werden während der Übertragung abgespielt statt erst ganz heruntergeladen — braucht stabile Bandbreite statt Speicherplatz." },
      { f: "Warum lohnt sich digitale Balance (Screen-Zeit)?", b: "Endloses Scrollen frisst Schlaf, Fokus und Stimmung — feste bildschirmfreie Zeiten und Push-Pausen geben Kontrolle zurück." },
    ],
  },
  {
    id: "kommunikation-umgang",
    fach: "Kommunikation & Umgangsformen",
    ico: "🗣",
    farbe: "#e0404d",
    beschreibung: "Zuhören, Feedback, Konflikte lösen und sicher auftreten — im Beruf und privat",
    karten: [
      { f: "Was ist aktives Zuhören?", b: "Voll beim Gegenüber sein: ausreden lassen, nachfragen, mit eigenen Worten zusammenfassen — statt innerlich die Antwort vorzubereiten." },
      { f: "Was ist eine Ich-Botschaft?", b: "Ich beschreibe meine Sicht statt anzuklagen: ‚Ich komme nicht weiter, wenn Material fehlt' statt ‚Du vergisst immer alles' — deeskaliert sofort." },
      { f: "Wie gibt man gutes Feedback?", b: "Konkret, zeitnah, aufs Verhalten bezogen (nicht auf die Person), mit Wertschätzung beginnen und Verbesserung vorschlagen." },
      { f: "Wie nimmt man Kritik professionell an?", b: "Zuhören ohne sofort zu verteidigen, nachfragen, sich bedanken, das Berechtigte umsetzen — Kritik am Verhalten ist kein Angriff auf dich." },
      { f: "Was besagt das 4-Ohren-Modell (Schulz von Thun)?", b: "Jede Aussage hat 4 Seiten: Sachinhalt, Selbstoffenbarung, Beziehung, Appell — Missverständnisse entstehen, wenn Sender und Empfänger verschiedene Ohren nutzen." },
      { f: "Wie viel kommuniziert der Körper mit?", b: "Haltung, Blick, Stimme und Mimik prägen den Eindruck oft stärker als die Worte — aufrechte Haltung und Blickkontakt signalisieren Respekt." },
      { f: "Was gehört zu einer echten Entschuldigung?", b: "Fehler benennen, Verantwortung übernehmen (ohne ‚aber'), Wiedergutmachung anbieten — und es künftig anders machen." },
      { f: "Wie beginnt man Small Talk leicht?", b: "Offene Fragen zu unverfänglichen Themen (Anlass, Umgebung, Wochenende) — Interesse zeigen wirkt stärker als selbst glänzen." },
      { f: "Warum ist Pünktlichkeit Kommunikation?", b: "Sie sagt: Deine Zeit ist mir wichtig. Zuspätkommen ohne Bescheid sagt das Gegenteil — bei Verspätung sofort melden." },
      { f: "Wie meldest du dich professionell am Telefon?", b: "Gruss, Firma/eigener Name, Frage nach dem Anliegen — beim Anrufen: eigenen Namen und Grund zuerst nennen, Notizen bereithalten." },
      { f: "Was macht eine gute geschäftliche E-Mail aus?", b: "Aussagekräftiger Betreff, Anrede, EIN Anliegen pro Mail, kurze Absätze, klare Bitte mit Termin, Grussformel — vor dem Senden nochmals lesen." },
      { f: "Wann rufst du an statt zu schreiben?", b: "Bei Dringendem, Heiklem oder Missverständnissen — Text eskaliert Konflikte leicht, die Stimme klärt in zwei Minuten." },
      { f: "Wie sagt man respektvoll Nein?", b: "Klar und freundlich, mit kurzer Begründung und wenn möglich Alternative: ‚Heute schaffe ich es nicht — morgen früh gerne.'" },
      { f: "Was ist die Eskalationstreppe im Konflikt?", b: "Konflikte schaukeln sich stufenweise hoch (Debatte → Taten → Drohungen) — je früher man klärt, desto einfacher die Lösung." },
      { f: "Wie löst man einen Konflikt sachlich?", b: "Beide Sichtweisen anhören, Bedürfnisse statt Positionen klären, gemeinsame Lösung suchen, Vereinbarung festhalten — notfalls neutrale Person beiziehen." },
      { f: "Was ist ein Kompromiss — und was eine Win-win-Lösung?", b: "Kompromiss: beide geben etwas nach. Win-win: eine Lösung, die beide Bedürfnisse wirklich erfüllt — dafür muss man erst die Bedürfnisse kennen." },
      { f: "Warum sind Gerüchte Gift fürs Team?", b: "Sie zerstören Vertrauen und sind nicht korrigierbar — Unklarheiten direkt mit der betroffenen Person klären statt über sie zu reden." },
      { f: "Was bedeutet Respekt im Umgang mit Verschiedenheit?", b: "Menschen nach Verhalten beurteilen, nicht nach Herkunft, Religion oder Aussehen — Vielfalt im Team bringt mehr Blickwinkel." },
      { f: "Wie verhältst du dich in einer Sitzung professionell?", b: "Pünktlich, vorbereitet, Handy weg, ausreden lassen, eigene Punkte kurz — Beschlüsse und eigene Aufgaben notieren." },
      { f: "Was ist konstruktive statt destruktiver Kritik?", b: "Konstruktiv: zeigt konkret, WAS besser geht und WIE. Destruktiv: wertet ab, ohne Weg nach vorn — nur die erste bringt weiter." },
      { f: "Wie merkt man sich Namen besser?", b: "Beim Vorstellen bewusst wiederholen (‚Freut mich, Herr Keller'), innerlich verknüpfen, im Gespräch nochmals verwenden." },
      { f: "Warum wirken ‚Bitte' und ‚Danke' so stark?", b: "Sie kosten nichts und signalisieren Wertschätzung — Menschen helfen dem lieber, der ihren Einsatz sieht." },
      { f: "Was tust du, wenn du etwas nicht verstanden hast?", b: "Sofort nachfragen und zusammenfassen — Nachfragen zeigt Mitdenken; stilles Raten produziert Fehler." },
      { f: "Wie sprichst du Probleme beim Vorgesetzten an?", b: "Termin erbitten, sachlich schildern (Situation → Auswirkung), Lösungsvorschlag mitbringen — Probleme melden ist Stärke, nicht Schwäche." },
      { f: "Was ist der Unterschied zwischen hören und zuhören?", b: "Hören passiert nebenbei — Zuhören ist eine Entscheidung mit voller Aufmerksamkeit. Das Gegenüber spürt den Unterschied sofort." },
    ],
  },
];
