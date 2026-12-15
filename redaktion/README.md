# Mercedes-Redaktion

[Modell für Modell prüfen](Modelle.md) · [Gleiche Arbeiten vergleichen](Arbeiten.md)

Stand 15. Dezember 2026. Die Liste dient der Recherche. Eine Modellposition kann mehrere Baumuster enthalten oder eine noch ungeklärte Karosserie bezeichnen. Die Verkaufsbezeichnung allein reicht für die Zuordnung nicht aus. Historische Fahrzeuge, Baujahre, Sondermodelle, Märkte und Umbauten sind lückenhaft.

## Erste gemeinsame Abläufe

Die Seitenzahlen führen in drei direkt geprüfte englische Mercedes-Ausgaben. Die Links stehen auch beim jeweiligen Modell. Die vier vorhandenen Anleitungen samt Skizzen sind die Ausgangspunkte. Die Freigabe je Fahrzeug bleibt offen.

| Vorhandene Vorlage | A Limousine V177 04/2024 | EQA H243 04/2024 | EQB X243 04/2025 | Vergleichsmerkmal |
| --- | ---: | ---: | ---: | --- |
| key-tray | [187][a1] | [166][b1] | [173][c1] | CR2032, Schiebedeckel, herausnehmbares Fach. Werkstattempfehlung der Quelle mitführen. |
| stud-mat | [254][a2] | [244][b2] | [261][c2] | Druckknöpfe und Halter. Form, Seite und freie Pedalwege prüfen. |
| air-inlet | [665][a3] | [595][b3] | [611][c3] | Bereich zwischen Haube und Frontscheibe. Keine Demontage ableiten. |
| twin-lug | offen | [255][b4] | [272][c4] | Heckwischer mit zwei Haltepunkten. Aufnahme und Pfeilrichtung am Bild prüfen. |

Für die Frontwischer bleiben Wechselstellung und Verriegelung getrennte Prüfpunkte. Ein gleicher Tastendruck belegt keinen identischen Adapter. Der GLB X247 hat bereits eine Anleitung für vordere Wischer. Zuerst gegen die zusätzliche Fundstelle abgleichen.

## Quellen und nächste Vergleiche

- [Mercedes XENTRY WIS](https://b2bconnect.mercedes-benz.com/de/shop/workshop-solutions/xentry-wis) für fahrzeugspezifische Werkstattvorgaben und [Parts Information](https://b2bconnect.mercedes-benz.com/de/shop/workshop-solutions/parts-information) für Teile und Ausstattung. Verfügbare Produktinformationen gesichtet. Kein Zugriff auf kostenpflichtige Arbeitsanweisungen.
- [MANN-FILTER CU 25 002](https://www.mann-filter.com/de-de/katalog/suchergebnisse/produkt.html/cu25002_mann-filter.html) mit [Einbaublatt](https://www.mann-filter.com/content/dam/mann-filter/pim-assets/mounting-instruction/MF_Mounting_Instruction_CU_25_002.pdf). W205, S205, X253 und W213 zuerst vergleichen. Filterposition, Links- oder Rechtslenkung, Zugang und Verschlüsse separat abgleichen. Innenraum- und Umluftfilter getrennt führen.
- [Brembo C 250 W205, 205.045](https://www.bremboparts.com/europe/de/catalogue/mercedes-benz-c-class-w205-c-250-205-045/000100903-1) unterscheidet Ausstattungen mit und ohne Sportpaket. Für Bremsen Achse, Sattel, Anlage, Ausstattungscode, Sensor und Feststellbremse getrennt prüfen. Eine Teileliste liefert keine verbindlichen Werkstattwerte.
- [AUTODOC CLUB](https://club.autodoc.de/manuals/mercedes-benz) liefert die Verweise in der Arbeitsliste. Öffentliche Übersichten nach Mercedes-Links gefiltert, nach Artikelnummer dedupliziert und über die URL-Bezeichnung gruppiert. Einzelne Zielseiten, Gültigkeitslisten und Videos sind noch zu prüfen. Auch Fremdmodelle in Vergleichsvideos beachten. Die Zuordnung ist vorläufig.
- [Transporter und Vans](https://www.mercedes-benz.de/vans/services/manuals.html) als Einstieg für Sprinter und Vito. Aufbau, Gewichtsklasse, Antrieb und Radstand erfassen. Der gefundene eSprinter-PDF-Link lieferte HTTP 404. Quelle offen.

## Entscheidungen pro Arbeit

1. Zunächst vorhandene Vorlage, Baureihe, Karosserie, Modellpflege und Ausgabe vergleichen. Gleiche PDF-Prüfsumme nur einmal aufnehmen. Bei gleichnamigen Arbeiten alle Fundstellen behalten, etwa Benzin und Diesel beim W168 oder V6 beim W203.
2. Öl, Zündung, Riemen und Kraftstofffilter nach Motorcode, Aggregaten und Einbaulage trennen. Bei Licht und Spiegeln Leuchtmittel, Gehäuse, Steckverbindungen und Assistenzpakete prüfen. Fahrwerk und Lenkung brauchen zusätzlich Achse, Seite, Antrieb und Fahrwerksausführung.
3. Nur bei gleichem Ablauf, Warnungen und Befestigungen eine vorhandene Vorlage verknüpfen. Abweichende Werkzeuge, Werte und Varianten mit konkretem Seitenbeleg hinterlegen. Bei anderer Reihenfolge, Verriegelung oder anderen Risiken eigene Vorlage anlegen. Fehlen Angaben, bleibt der Treffer offen.
4. Eine veröffentlichte Zuordnung gehört in den geprüften Katalog mit Originalquelle, Markt und Geltungsbereich. Sicherheitsrelevante Arbeiten erfordern fachliche Prüfung der passenden Herstellerunterlage. Keine pauschalen Drehmomente oder Freigaben aus ähnlichen Fahrzeugen.
5. Die Listen entstehen aus [index.json](index.json), dem lokalen Katalog und den Ausgaben. Mit `node scripts/research.mjs --write` neu erzeugen. Haken kommen aus dem veröffentlichten Stand in app/example.json. Live-Änderungen in Supabase erst nach Katalogabgleich berücksichtigen. Keine personenbezogenen Daten eintragen.

`npm run check` prüft die Listen offline. Optional prüft `MB_PDF_DIR=/pfad/zu/pdfs node scripts/research.mjs` die drei Originaldateien unter ihrem URL-Dateinamen mit SHA-256 und pdftotext. Die neuen Ausgaben nutzen direkte PDF-Seitenzahlen. Der bisherige Versatz von drei Seiten gilt hier nicht. Keine PDFs, Bilder oder fremden Anleitungstexte werden übernommen.

[a1]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-du/pdf/mercedes-a-class-saloon-2024-april-v177-mbux-owners-manual-1.pdf#page=187
[a2]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-du/pdf/mercedes-a-class-saloon-2024-april-v177-mbux-owners-manual-1.pdf#page=254
[a3]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-du/pdf/mercedes-a-class-saloon-2024-april-v177-mbux-owners-manual-1.pdf#page=665
[b1]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-ab/pdf/mercedes-eqa-suv-2024-april-h243-mbux-owners-manual-1.pdf#page=166
[b2]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-ab/pdf/mercedes-eqa-suv-2024-april-h243-mbux-owners-manual-1.pdf#page=244
[b3]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-ab/pdf/mercedes-eqa-suv-2024-april-h243-mbux-owners-manual-1.pdf#page=595
[b4]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-ab/pdf/mercedes-eqa-suv-2024-april-h243-mbux-owners-manual-1.pdf#page=255
[c1]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-is/pdf/mercedes-eqb-suv-2025-april-x243-mbux-owners-manual-1.pdf#page=173
[c2]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-is/pdf/mercedes-eqb-suv-2025-april-x243-mbux-owners-manual-1.pdf#page=261
[c3]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-is/pdf/mercedes-eqb-suv-2025-april-x243-mbux-owners-manual-1.pdf#page=611
[c4]: https://static.oneweb.mercedes-benz.com/css-oom-assets/en-is/pdf/mercedes-eqb-suv-2025-april-x243-mbux-owners-manual-1.pdf#page=272
