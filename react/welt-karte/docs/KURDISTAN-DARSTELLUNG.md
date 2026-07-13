# Richtlinie: Darstellung Kurdistans und anderer sensibler Regionen

Diese Richtlinie legt fest, wie die Plattform Kurdistan sowie andere kulturell, historisch
oder politisch sensible Regionen darstellt. Sie gilt für alle Karteninhalte, Ebenen,
Ortsnamen und Informationstexte und ist Grundlage des Redaktionssystems (Funktion 99).

## Grundsätze

1. **Vollständigkeit statt Auslassung.** Kurdistan wird als geografische, sprachliche,
   historische und kulturelle Region vollständig dargestellt – nicht ausgelassen und nicht
   ausschließlich über heutige Staatsgrenzen erklärt.
2. **Trennung der Ebenen.** Unterschiedliche Aussagen liegen auf klar getrennten,
   einzeln zuschaltbaren Kartenebenen:
   - international anerkannte Staatsgrenzen,
   - heutige Verwaltungsgrenzen,
   - Autonome Region Kurdistan im Irak (verfassungsrechtlich verankert),
   - kurdisch geprägte Sprach- und Kulturregionen,
   - historische Karten und Gebietsbezeichnungen (Phase 2),
   - umstrittene Gebiete mit neutraler Kennzeichnung.
3. **Keine politischen Behauptungen als Tatsachen.** Kulturelle und historische Ebenen
   sind ausdrücklich keine Aussagen über politische Grenzen. Die Plattform stellt
   politische Behauptungen nicht als unumstrittene geografische Tatsachen dar.
4. **Quellenpflicht.** Jede sensible Darstellung enthält:
   - eine **Definition** (was genau die Ebene zeigt),
   - ein **Datum** (Stand der Daten),
   - **Quellenangaben** (im Infopanel und im Dialog „Quellen & Hinweise“).
5. **Visuelle Kennzeichnung.** Kulturelle Regionsebenen werden mit gestrichelter
   Umrisslinie und Schraffur gezeichnet (Lesart: „ungefähr, kulturell“), niemals wie
   Staatsflächen mit Volltonfüllung und durchgezogener Grenze.
6. **Neutrale Sprache.** Informationstexte beschreiben; sie werten nicht, werben nicht
   und übernehmen keine Position einer Konfliktpartei. Umstrittene Orte (z. B. Kirkuk)
   nennen die Positionen bzw. den rechtlichen Rahmen (etwa Art. 140 der irakischen
   Verfassung) ohne eigene Festlegung.
7. **Mehrnamigkeit.** Orte tragen den offiziellen Namen **und** die regional gebräuchlichen
   Namen (insbesondere Kurmancî und Soranî, ggf. Arabisch, Türkisch, Persisch, Aramäisch).
   Kein Name ersetzt den anderen; die Reihenfolge richtet sich nach der gewählten
   Oberflächensprache.
8. **Meldesystem.** Fehlerhafte oder verletzende Darstellungen können über GitHub-Issues
   gemeldet werden; Meldungen zu sensiblen Inhalten werden vorrangig geprüft.

## Umsetzung im Prototyp

| Anforderung | Umsetzung |
|---|---|
| Staatsgrenzen | Natural-Earth-Datensatz (de-facto-Darstellung), eigene zuschaltbare Ebene |
| Kurdische Sprach-/Kulturregion | `data/regions.js` → `kurdistanCultural`: generalisierter Umriss, Definition, Stand, Quellen; gestrichelt + schraffiert |
| Autonome Region Kurdistan | `data/regions.js` → `kri`: Umriss der KRG-Gouvernements, Verfassungsbezug, ohne umstrittene Gebiete |
| Umstrittene Gebiete | Städte-Attribut `disputed` → ⚠-Hinweis mit Erläuterung (z. B. Kirkuk, Urmia) |
| Kurdische Ortsnamen | Städte-Attribute `kmr` (Kurmancî) und `ckb` (Soranî), Suche über alle Varianten |
| Kultur- und Geschichtsinfos | Regions- und Städtetexte (de/en), u. a. Newroz, Dengbêj, Republik Mahabad, UNESCO-Stätten |
| Quellen-Transparenz | Dialog „Quellen & Hinweise“ in der App; Quellen je Ebene im Infopanel |

## Redaktionsprozess (ab Phase 2)

- Änderungen an sensiblen Ebenen erfordern eine zweite Prüfung (Vier-Augen-Prinzip).
- Jede Änderung dokumentiert Quelle, Datum und Begründung im Commit.
- Historische Karten erhalten Periodenangabe und Kartenherkunft direkt in der Legende.
- Community-Meldungen werden triagiert: sachliche Fehler → Korrektur; strittige
  Interpretationen → Prüfung gegen mindestens zwei unabhängige wissenschaftliche Quellen.
