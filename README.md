# Repair&Fix

Next.js und TypeScript mit Supabase. Frühe Beta für Fahrzeugauswahl, Serviceheft und Schrittansicht. Die Zahl der Modellvorschläge ist unabhängig von der Anzahl verfügbarer Anleitungen.

## GitHub Pages

[Repair&Fix öffnen](https://zzfizez-ux.github.io/Repair-Fix/)

GitHub Pages veröffentlicht den Hauptordner von main. Nach Änderungen an der Anwendung mit Node 24 erst npm ci und dann npm run pages ausführen. Die erzeugten Dateien index.html, pages.css, pages.js, fonts-LICENSE.txt und sw.js zusammen mit den Quellen committen. Die Datei .nojekyll bleibt im Hauptordner. Die Bilder liegen in public. Das Frontend läuft vollständig statisch, die Datenbank und Anmeldung verwenden weiterhin Supabase.

Für E-Mail-Bestätigung und OAuth in Supabase https://zzfizez-ux.github.io/Repair-Fix/ als Site URL und erlaubte Weiterleitung verwenden.

## Lokal starten

Node 24, npm ci, npm run dev. Für den Offline-Test npm run build und npm start verwenden. Bei lokaler Ausführung in einer isolierten Umgebung gegebenenfalls npm start -- -H 127.0.0.1 verwenden.

## Daten und Betrieb

Die SQL-Dateien unter supabase wurden im eigenen Projekt Repair-Fix bereits ausgeführt. Bei einer neuen Installation zuerst init.sql, dann example.sql anwenden und die URL sowie den öffentlichen Schlüssel in app/db.ts ersetzen. Niemals einen Service-Schlüssel im Frontend einsetzen. Gastdaten bleiben im Browser und werden bei der Anmeldung nicht automatisch übertragen. Der Offline-Cache enthält nur die Anwendung und veröffentlichte Anleitungen. Bei Offline-Nutzung können ältere Fassungen angezeigt werden.

Vor dem Livebetrieb die Site URL und zulässigen Auth-Weiterleitungen im Supabase-Dashboard auf die eigene Domain setzen. Google und Apple benötigen dort Anbieter-Konfiguration und anschließend NEXT_PUBLIC_GOOGLE bzw. NEXT_PUBLIC_APPLE mit Wert 1 beim Build. Für die Redaktion nach Bestätigung der Identität die Benutzer-UUID manuell in public.editors eintragen. Kein Konto erhält automatisch diese Rechte. PDFs im privaten Bucket manuals sind nur für die Redaktion bestimmt. Die Redaktion prüft Quellen, Nutzungsrechte, Varianten und alle Schritte vor Freigabe. Der Upload extrahiert keine Texte. Keine personenbezogenen Daten in Beiträge eintragen.

## Prüfen

- Mercedes-Benz, C-Klasse, 2016, Wartung auswählen. Vor der Bestätigung der S205-Variante darf kein spezifischer Treffer erscheinen. Bei 2015 darf diese Anleitung nicht erscheinen.
- Als Gast Fahrzeug und Kilometerstand speichern. Offline neu laden und Garage öffnen.
- Allgemeine Pflegeanleitung starten, zweiten Schritt aufrufen und nach dem Schließen wieder aufnehmen.
- Vor öffentlicher Freigabe in zwei getrennten Testkonten Isolation der Garagen, E-Mail-Weiterleitung, PDF-Zugriff und Moderation überprüfen.

## Grenzen

Ein Herstellerbeispiel und drei allgemeine Checklisten. Keine vollständige Fahrzeugdatenbank. Die Sprachwahl übersetzt die Hauptnavigation und wichtige Bedienelemente. Fachinhalte sind deutsch. Fotos, Audio und Videos bleiben in der lokalen Vorschau. KI, Teilekatalog, automatische Fahrzeugidentifikation, 3D-Ansicht und Abonnements sind noch offen. Die externe Werkstattsuche öffnet Google Maps.
