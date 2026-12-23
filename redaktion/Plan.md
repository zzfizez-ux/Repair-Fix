# Arbeitsplan für Repair&Fix

Jede Änderung folgt dem Ablauf **Planen → Machen → Prüfen**. Vor dem Start Ziel, Datenquelle, Kosten und Abnahmekriterien festhalten. Pro Abschnitt nur zusammengehörige Änderungen umsetzen. Vor Veröffentlichung normale Fälle, unvollständige Angaben, Sprachwechsel, Mobilansicht und Zugriffsrechte testen. Den veröffentlichten Stand anschließend vergleichen.

## Stand vom 21. Dezember 2026

| Abschnitt | Umgesetzt | Grenze |
| --- | --- | --- |
| Fahrzeugauswahl | Manuelle Eingabe, Motorisierung, KBA-Suche, lokale FIN-Hinweise und Foto-OCR | Auswahl bestätigen, Baujahr selbst ergänzen. Motorisierung ist Zusatzinformation. |
| Redaktion | Vier Prüfzustände, Abgleich gleicher Zuordnungen, Recherche nach Modell und Arbeit, Fortschritt je Marke | Der Balken misst den Anteil veröffentlichter Einträge am erfassten Bestand. |
| Import | Mehrere PDFs per Drag-and-drop, Abgleich von Prüfsumme und Seite, elf zusätzliche Seitenhinweise | Jeder Vorschlag bleibt ein Entwurf bis zur Prüfung. |

## Nächste Abschnitte

1. **Herstellerübergreifende Pkw-Grundlagen.** Die privaten Mercedes-Dateien stehen nicht zur Verfügung. Die [Modellliste](Grundlagen.md) aus dem gemeinsamen Katalog aktualisieren. Öffentliche Handbücher nach Modelljahr und Ausführung vergleichen. Neue Befestigungen getrennt führen und identische Schritte teilen. Zunächst Sicht, Reifen, Pflege, Licht und kleine Wechselarbeiten abdecken. Motorreparaturen folgen später.
2. **Garage und Nachweise.** Vorhandene Mehrfahrzeug-Garage um strukturierte Reparatureinträge und Belege ergänzen. Gast und Konto getrennt testen, private Dateien mit Zugriffsprüfung und Löschfunktion absichern. Vorher verbleibenden kostenlosen Speicher prüfen.
3. **Symptomsuche.** Lokale Rückfragen zu Beobachtungen entwickeln und nur bestätigte, passende Anleitungen verlinken. Unklare oder sicherheitskritische Fälle separat behandeln. Testfälle mit fehlenden Angaben und widersprüchlichen Symptomen vorbereiten.
4. **Werkstattmodus.** Vorhandenes Vorlesen und gespeicherte Schritte um optionale Sprachbefehle und größere Bedienelemente ergänzen. Browserunterstützung, Mikrofon und Datenschutz prüfen. Bedienung ohne Sprache erhalten.
5. **Bildmaterial.** Eigene oder freigegebene, fahrzeugspezifische Fotos mit Markierungen bevorzugen. Bestehende Skizzen bei fehlendem Bildmaterial verwenden. Interaktive 3D-Modelle erst mit geeigneten Vorlagen und geprüften Nutzungsrechten.
6. **Statistik.** Zunächst klären, welche anonymen Besuchszahlen sinnvoll und kostenfrei messbar sind. Keine FIN, Bilder oder Suchbegriffe erfassen.

Kostenpflichtige Dienste bleiben deaktiviert. Vor einer kostenpflichtigen Änderung Aufwand und kostenlose Alternative angeben und die Entscheidung abwarten.

## Ausbau der Grundlagen

Sechs Opel-Ausgaben und sieben weitere Ausführungen sind in der [Modellliste](Grundlagen.md) verlinkt. Starthilfe beschränkt sich auf das Erkennen der Anschlüsse. Filter mit AUTODOC als Vergleichsquelle bleiben separat gekennzeichnet. Als Nächstes Herstellerbelege für die Filter suchen und weitere Befestigungsvarianten anhand der Originalabbildungen prüfen. Gemeinsame Schritte in app/service.json pflegen, Unterschiede in app/service.ts zuordnen und die Liste mit `node scripts/coverage.mjs --write` aktualisieren.

### Innenraumfilter

34 zusätzliche Ausführungen in zehn Modellreihen. Gemeinsame Zugänge werden in app/service.ts gruppiert. Separate Abläufe gelten unter anderem für die zwei Gehäuse im E60 und den Zugang über die Einstiegsleiste bei W204 und W212. Die Varianten sind Vergleichsfälle mit manueller Bestätigung. Neue Zuordnungen brauchen einen eigenen Bildvergleich, einen Test für widersprüchliche Fahrzeugdaten und einen Eintrag in der generierten Liste.

### Schlüssel, Frontwischer, Luftfilter und Licht

Im Bestand der 40 Filtervarianten gibt es jetzt 33 Zuordnungen für Schlüssel, 36 für Frontwischer, 13 für Motorluftfilter (davon zwei bereits vorhanden), sieben für Kennzeichenlampen und drei für das rechte Halogen-Abblendlicht. Nicht als Anzahl eigenständiger Anleitungen zählen. Bei BMW gilt der Batteriewechsel nur für Komfortzugang mit Batteriedeckel. Quellen anderer Handbuchjahre dienen ausschließlich zum Abgleich der abgebildeten Bauart.

Offen bleiben insbesondere der Passat-B8-Schlüssel wegen widersprüchlicher Zelltypen, A3-Sportback-Frontwischer, weitere Motorcodes und Lampenfassungen. Vor Freigabe Ausstattung und Befestigung vergleichen. Keine Übernahme der 204.006/007-Filteranleitung auf den 204.001 allein wegen der gleichen Verkaufsbezeichnung.

### Serviceanzeigen, Sicherungen, Flüssigkeiten, Heckwischer und Fernlicht

Die Übersicht in [Grundlagen](Grundlagen.md) zählt Ausführungen pro Thema. Die Zuordnungen stammen aus der Funktion maintenance in app/service.ts. Zuerst Quelle und Abbildung der genauen Ausführung vergleichen. Den Zählerstand niemals als Nachweis einer vollständigen Baureihe verwenden.

- VW-Stromlaufpläne sind Beispiele. Für exakte Belegungen die zum Produktionsmonat passende Ausgabe ergänzen. Sicherungen werden nur identifiziert.
- Der E60 braucht noch einen passenden Beleg zur Kühlmittelkontrolle. Weitere Lampenfassungen erst nach Abgleich aufnehmen.
- Beim nächsten Ausbau die fünf Themen auf neue Baureihen übertragen und abweichende Halter oder Menüfolgen getrennt testen.
