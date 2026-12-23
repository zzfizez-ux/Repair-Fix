# Repair&Fix

[Gesamtübersicht nach Marke, Modell und Baujahr](redaktion/Gesamtuebersicht.md) · [Jahresliste mit Werkzeug und Quellen](redaktion/Fahrzeuge.csv)

Next.js und TypeScript mit Supabase. Frühe Beta für Fahrzeugauswahl, Serviceheft und Schrittansicht. Die Zahl der Modellvorschläge ist unabhängig von der Anzahl verfügbarer Anleitungen.

## GitHub Pages

[Repair&Fix öffnen](https://zzfizez-ux.github.io/Repair-Fix/)

GitHub Pages veröffentlicht den Hauptordner von main. Nach Änderungen an der Anwendung mit Node 24 erst npm ci und dann npm run pages ausführen. Die erzeugten Dateien index.html, pages.css, pages.js, fonts-LICENSE.txt und sw.js zusammen mit den Quellen committen. Die Datei .nojekyll bleibt im Hauptordner. Bilder und die beim Build erzeugten PDF.js-Module samt Lizenz liegen in public. Diese Dateien ebenfalls versionieren. Das Frontend läuft vollständig statisch, die Datenbank und Anmeldung verwenden weiterhin Supabase.

Für E-Mail-Bestätigung und OAuth in Supabase https://zzfizez-ux.github.io/Repair-Fix/ als Site URL und erlaubte Weiterleitung verwenden.

## Lokal starten

Node 24, npm ci, npm run dev. Für den Offline-Test npm run build und npm start verwenden. Bei lokaler Ausführung in einer isolierten Umgebung gegebenenfalls npm start -- -H 127.0.0.1 verwenden.

## Daten und Betrieb

Die SQL-Dateien unter supabase wurden im eigenen Projekt Repair-Fix bereits ausgeführt. Bei einer neuen Installation zuerst init.sql, danach example.sql, phase1.sql, mercedes.sql, editor-access.sql, expansion.sql und maintenance.sql anwenden und die URL sowie den öffentlichen Schlüssel in app/db.ts ersetzen. Niemals einen Service-Schlüssel im Frontend einsetzen. Gastdaten bleiben im Browser und werden bei der Anmeldung nicht automatisch übertragen. Der Offline-Cache enthält nur die Anwendung und veröffentlichte Anleitungen. Bei Offline-Nutzung können ältere Fassungen angezeigt werden.

Vor dem Livebetrieb die Site URL und zulässigen Auth-Weiterleitungen im Supabase-Dashboard auf die eigene Domain setzen. Google und Apple benötigen dort Anbieter-Konfiguration und anschließend NEXT_PUBLIC_GOOGLE bzw. NEXT_PUBLIC_APPLE mit Wert 1 beim Build. Für die Redaktion die bestätigte Zieladresse in der privaten Tabelle rf_private.editor_invites reservieren. Beim nächsten Login löst rf_editor_access die Einladung einmalig für das verifizierte E-Mail-Konto ein. Die Rolle bleibt an die Benutzer-UUID gebunden. Kein Konto erhält automatisch diese Rechte. PDFs im privaten Bucket manuals sind nur für die Redaktion bestimmt. Die Redaktion prüft Quellen, Nutzungsrechte, Varianten und alle Schritte vor Freigabe. Der Import liest Textseiten lokal mit PDF.js. Nur die ausdrückliche Archivierung überträgt das PDF in den privaten Bucket. Beim Speichern werden die Zuordnung, der SHA-256-Wert und die Seitenzahl hinterlegt. Keine personenbezogenen Daten in Beiträge eintragen.

## Prüfen

- Mercedes-Benz, C-Klasse, 2016, Wartung auswählen. Vor der Bestätigung der S205-Variante darf kein spezifischer Treffer erscheinen. Beim Heckwischer 2015 darf nur die Variante mit Zündschlüssel erscheinen. Für 2014 darf kein Treffer erscheinen.
- Als Gast Fahrzeug und Kilometerstand speichern. Offline neu laden und Garage öffnen.
- Allgemeine Pflegeanleitung starten, zweiten Schritt aufrufen und nach dem Schließen wieder aufnehmen.
- Vor öffentlicher Freigabe in zwei getrennten Testkonten Isolation der Garagen, E-Mail-Weiterleitung, PDF-Zugriff und Moderation überprüfen.

## Grenzen

14 Mercedes-Abläufe mit 122 Fahrzeugzuordnungen, zehn allgemeine Pkw-Anleitungen und sieben Themen für sechs Opel-Handbuchausgaben. Hinzu kommen Wischer am smart #1 und Filter für ausgewählte Audi-, BMW-, Mercedes-Benz-, Porsche- und VW-Varianten. Die Filteranleitungen sind als Vergleich gekennzeichnet. Die Zuordnungen stehen in [Grundlagen](redaktion/Grundlagen.md). Keine vollständige Fahrzeugdatenbank. Die Oberfläche und die mitgelieferten Anleitungen gibt es auf Deutsch, Englisch, Französisch, Polnisch und Rumänisch. Community-Beiträge, PDF-Auszüge und redaktionelle Eingabefelder bleiben im Original. Neue Texte in app/messages.json mit dem exakten deutschen Ausgangstext als Schlüssel und Übersetzungen in der Reihenfolge EN, FR, PL, RO eintragen. Ohne Übersetzung erscheint der Ausgangstext. npm run check prüft den mitgelieferten Katalog und die Sprachvarianten. Fotos, Audio und Videos bleiben in der lokalen Vorschau. KI, Teilekatalog, vollständige FIN-Decodierung, 3D-Ansicht und Abonnements sind noch offen. Die externe Werkstattsuche öffnet Google Maps.

## Mercedes-Import

Unter [Handbuch durchsuchen](https://zzfizez-ux.github.io/Repair-Fix/#handbuch) lassen sich Text-PDFs bis 80 MB lokal durchsuchen. Das private Archiv ist auf 50 MB pro Datei begrenzt. 16 bekannte Ausgaben werden über den exakten Datei-Hash erkannt. Bei geänderten Dateien ist die automatische Editionszuordnung absichtlich deaktiviert. Die Suche unterstützt deutsche und englische Stichworte. Die Stapelverarbeitung überspringt identische Dateien. Tesseract erkennt deutsche und englische Scans im Browser. Automatik prüft textarme Bildseiten und überspringt die bereits indizierten Originale. Bei gemischten Dokumenten alle Seiten wählen. Der Import ist flüchtig. Beim Schließen der Ansicht gehen ungespeicherte Eingaben verloren.

In der Redaktion eine PDF-Seite auswählen. Vorhandene Verknüpfungen werden über manual_sources gesucht. Treffer aus dem Text sind Vorschläge. Eine bestehende Anleitung lässt sich durch guide_fitments erweitern. Änderungen enthalten nur abweichende Schritte mit Nummerierung ab 1. Die Basisanleitung und die zusätzliche Zuordnung brauchen jeweils eine Freigabe. Die Skizzenserie rear-two-clips passt nur zur gezeigten Befestigung und Schrittfolge. Vor weiteren Freigaben alle Zeichnungen gegen die jeweilige Quelle prüfen.

Regeln erkennen deutsche Handlungsanweisungen und Werkzeugbegriffe. Die Redaktion prüft, ergänzt und formuliert vor der Freigabe. Die Erkennung kann Warnungen auslassen oder Spalten vermischen. Der eindeutige Index vergleicht Schritttexte ohne Leerraum und Großschreibung. Er erkennt keine sinngleichen Umformulierungen. Die offizielle Quelle ist pro Variante hinterlegt. Die lokalen Beispieldaten in app/example.json sind die Offline-Fassung. Bei Änderungen der veröffentlichten Beispiele mit der Datenbank abgleichen.

## Test und Veröffentlichung

npm run check prüft den Textentwurf und die Zuordnungen. npm run pages schreibt auch die lokalen OCR-Module und Sprachdateien in public. Das OCR-Modul benötigt die Apache-2.0-lizenzierten Tesseract.js-Pakete und die deutschen und englischen Daten von tessdata_fast aus den im Lockfile fixierten Sprachpaketen. Das Format der Sprachdateien ist Base64. recognize.js dekodiert sie nur bei Bedarf. npm run build prüft die Next.js-Version. Für GitHub Pages im Hauptordner die Ausgabe von npm run pages veröffentlichen.

Für E-Mail-Bestätigungen die öffentliche Pages-Adresse inklusive Projektpfad und letztem Schrägstrich in app/db.ts und in Supabase unter Authentication → URL Configuration als Site URL und zulässiges Weiterleitungsziel eintragen.

## Katalog erweitern

Für jede neue Ausgabe in app/editions.json SHA-256, exakte Quelle, Baureihe und Ausgabe erfassen. Titelblatt prüfen. Das Jahr bezeichnet die Ausgabe und garantiert keine Kompatibilität. Ausrüstung und Motorvarianten direkt im Handbuch abgleichen. Nur identische Verfahren als weitere guide_fitments anhängen. Änderungen einzelner Schritte in changes mit einsbasierter Nummer erfassen. Die zugehörigen Skizzen müssen weiter passen. Gemeinsame PDF-Seiten dürfen mehrere Anleitungen belegen.

Vor dem Commit die letzte veröffentlichte app/example.json als Vergleich sichern. Mit node scripts/catalog-delta.mjs PFAD_ZUR_VORVERSION die zusätzlichen SQL-Einträge ausgeben, prüfen und als eigene Migration anwenden. Das Skript bricht bei entfernten oder geänderten Bestandsdaten ab. Vor jeder Freigabe die Katalogzahlen und Variantenfälle in scripts/check.mjs aktualisieren und npm run check sowie npm run pages ausführen.

## Mercedes-Recherche

[Modellliste, Quellen und offene Prüfungen](redaktion/README.md)

## Fahrzeugauswahl und Qualitätssicherung

[Arbeitsplan und offene Schritte](redaktion/Plan.md)

Quelle für public/fz2-2026.json: © Kraftfahrt-Bundesamt, Flensburg, [FZ 2, Bestand am 1. Januar 2026](https://www.kba.de/DE/Statistik/Produktkatalog/produkte/Fahrzeuge/fz2_b_uebersicht.html), Tabellen 2.1, 2.2 und 2.5 bis 2.8, [Datenlizenz Deutschland – Namensnennung – Version 2.0](https://www.govdata.de/dl-de/by-2-0). Bearbeitung mit `python scripts/kba.py fz2_2026.xlsx` und openpyxl. Ausgewählte Spalten, gruppierte Schlüssel, bereinigte Namen und ausgelassene Zeilen ohne verwertbare Bezeichnung. Keine amtliche Einzelfahrzeugabfrage. Herstellergruppen können mehrere HSN umfassen oder weitere Schlüssel auslassen. Den ersten drei TSN-Zeichen können mehrere Vorschläge entsprechen.

FIN und Bild bleiben im Browser und werden von der Erkennung nicht in der Garage gespeichert. Bei ausdrücklichem Speichern des Fahrzeugs werden übernommene Schlüssel, Handelsname und Motorisierung wie die übrigen Fahrzeugdaten gespeichert. Keine externe FIN-Abfrage. Die Zuordnung zu Anleitungen verlangt weiterhin Modell, Jahr und ausdrückliche Auswahl der Variante. Die redaktionelle Recherche zeigt statische Fundstellen und verleiht keine Freigabe.

## Gemeinsame Grundlagen

[Modellliste mit Einzelbelegen](redaktion/Grundlagen.md) mit `node scripts/coverage.mjs --write` aktualisieren. Die Grundanleitungen aus app/data.ts und app/care.json werden lokal geladen und je Thema nur einmal gepflegt. app/careCatalog.ts trennt herstellerbezogene Tipps und Handbuchausgaben von allgemeinen Abläufen. Die Auswahl des Baujahres grenzt die Auswahl ein. Baureihe, Ausgabe und Befestigung müssen zum Fahrzeug passen. Freie Fahrzeugangaben sind keine Prüfung des Produktionszeitraums. Die Skizzen sind schematisch. Der Adminzähler erfasst weiterhin den Supabase-Bestand.
