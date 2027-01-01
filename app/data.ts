export const vehicles: Record<string, string> = {
  "Alfa Romeo": "Giulia|Giulietta|Stelvio",
  Alpina: "B3|B4|B5|B6|B7|B8|D3|D4|D5|XD3|XD4|XB7",
  Audi: "A1|A2|A3|A4|A5|A6|A7|A8|Q2|Q3|Q4 e-tron|Q5|Q7|Q8|Q6 e-tron|Q8 e-tron|TT|R8|e-tron|e-tron GT|80|90|100|200|Cabriolet|Coupé|quattro|S3|S4|S5|S6|S7|S8|RS 3|RS 4|RS 5|RS 6|RS 7|RS Q3|RS Q8",
  BMW: "1er|2er|3er|4er|5er|6er|7er|8er|X1|X2|X3|X4|X5|X6|X7|i3|i4|i5|i7|i8|iX1|iX2|iX3|iX|Z1|Z3|Z4|Z8|M2|M3|M4|M5|M6|M8|XM|R 1250 GS|S 1000 RR",
  Citroën: "C1|C3|C4|C5|Berlingo|Jumper",
  Cupra: "Born|Formentor|Leon",
  Dacia: "Duster|Logan|Sandero|Spring",
  Ducati: "Monster|Panigale|Multistrada",
  Fiat: "500|Panda|Ducato|Tipo",
  Ford: "Fiesta|Focus|Transit|Kuga|Mondeo",
  Jaguar: "XE|XF|I-Pace",
  KTM: "Duke|Adventure",
  "Land Rover": "Defender|Discovery|Range Rover",
  "Mercedes-Benz":
    "A-Klasse|B-Klasse|C-Klasse|E-Klasse|G-Klasse|S-Klasse|V-Klasse|190|CLA|CLK|CLS|GLA|GLB|GLC|GLE|SL|SLC|SLK|EQA|EQB|EQC|EQS|EQE|EQV|EQT|AMG GT|CLE|CLC|GL|GLK|GLS|ML|R-Klasse|T-Klasse|X-Klasse|SLS|SLR|Sprinter|eSprinter|Vito|eVito|Viano|Citan|Vaneo|Marco Polo|Vario",
  Maybach: "57|62",
  MINI: "Cooper|Countryman",
  Opel: "Astra|Corsa|Insignia|Zafira|Adam|Mokka|Meriva|Vectra|Combo|Grandland|Vivaro|Movano|Ampera|Antara|Agila|Ascona|Calibra|Cascada|Crossland|Frontera|GT|Kadett|Karl|Manta|Omega|Rekord|Signum|Tigra",
  Peugeot: "206|207|208|308|508|2008|3008|Boxer",
  Porsche:
    "911|Boxster|Cayman|Panamera|Cayenne|Macan|Taycan|718|924|928|944|968|356",
  Renault: "Clio|Mégane|Twingo|Zoe|Master|Trafic",
  SEAT: "Ibiza|Leon|Ateca",
  Škoda: "Fabia|Octavia|Superb|Enyaq",
  Smart: "fortwo|forfour|Roadster|#1|#3|#5",
  Trabant: "500|600|601|1.1",
  Wartburg: "311|312|353|1.3",
  Triumph: "Bonneville|Tiger",
  Vespa: "GTS|Primavera",
  Volkswagen:
    "Golf|T-Roc|T-Cross|Arteon|Sharan|Multivan|Amarok|Polo|Passat|Tiguan|Touareg|Touran|Caddy|Transporter|Crafter|ID.3|ID.4|ID.5|ID.7|ID. Buzz|up!|Arteon Shooting Brake|Beetle|Bora|California|CC|Corrado|Eos|Fox|Jetta|Käfer|Lupo|New Beetle|Phaeton|Scirocco|Taigo|Tayron|Vento|Gol|Nivus|Saveiro|Taos|Tera|Virtus|Voyage",
  Volvo: "V40|V60|V70|XC40|XC60|XC90",
};
export const langs = ["DE", "EN", "FR", "PL", "RO"];
const strings = [
  "Startseite|Anleitungen|Meine Garage|Werkzeuge|Anmelden|Dein Auto.|Deine Reparatur.|Finde die passende Reparaturanleitung für dein Fahrzeug.|Fahrzeug auswählen|Fotoscanner|Marke|Modell|Baujahr|Auswählen|Anleitungen finden|Reparaturbereiche|Alle anzeigen|Wartung|Motor|Bremsen|Elektrik|Fahrwerk|Karosserie|Innenraum|Kühlung|Diagnose|Pflege|Speichern|Zurück|Weiter|Werkstattmodus|Fertig|Keine geprüfte Anleitung für diese Auswahl.|Als Gast fortfahren|Registrieren|Passwort|Anderes Modell|Fahrzeug hinzufügen|Schließen|Allgemeine Anleitungen|Werkzeugfinder|Kostenrechner|Werkstattfinder|Fehlercodes|Autolexikon|Suche|Material|Gesamt|Vorlesen|Löschen|Abmelden",
  "Home|Guides|My garage|Tools|Sign in|Your car.|Your repair.|Find the right repair guide for your vehicle.|Select vehicle|Photo scanner|Make|Model|Year|Select|Find guides|Repair categories|View all|Maintenance|Engine|Brakes|Electrical|Suspension|Bodywork|Interior|Cooling|Diagnostics|Care|Save|Back|Next|Workshop mode|Done|No verified guide for this selection.|Continue as guest|Sign up|Password|Other model|Add vehicle|Close|General guides|Tool finder|Cost calculator|Find a workshop|Fault codes|Glossary|Search|Materials|Total|Read aloud|Delete|Sign out",
  "Accueil|Guides|Mon garage|Outils|Connexion|Ta voiture.|Ta réparation.|Trouve le guide adapté à ton véhicule.|Choisir un véhicule|Scanner photo|Marque|Modèle|Année|Choisir|Trouver un guide|Catégories|Tout voir|Entretien|Moteur|Freins|Électricité|Suspension|Carrosserie|Intérieur|Refroidissement|Diagnostic|Nettoyage|Enregistrer|Retour|Suivant|Mode atelier|Terminé|Aucun guide vérifié pour cette sélection.|Continuer en invité|Inscription|Mot de passe|Autre modèle|Ajouter un véhicule|Fermer|Guides généraux|Trouver un outil|Calcul des coûts|Trouver un garage|Codes défaut|Lexique|Recherche|Matériel|Total|Lire à voix haute|Supprimer|Déconnexion",
  "Start|Instrukcje|Mój garaż|Narzędzia|Zaloguj|Twoje auto.|Twoja naprawa.|Znajdź instrukcję naprawy dla swojego pojazdu.|Wybierz pojazd|Skaner zdjęć|Marka|Model|Rok|Wybierz|Znajdź instrukcje|Kategorie napraw|Pokaż wszystko|Serwis|Silnik|Hamulce|Elektryka|Zawieszenie|Karoseria|Wnętrze|Chłodzenie|Diagnostyka|Pielęgnacja|Zapisz|Wstecz|Dalej|Tryb warsztatu|Gotowe|Brak zweryfikowanej instrukcji.|Kontynuuj jako gość|Rejestracja|Hasło|Inny model|Dodaj pojazd|Zamknij|Ogólne instrukcje|Wyszukaj narzędzia|Kalkulator kosztów|Znajdź warsztat|Kody błędów|Słownik|Szukaj|Materiały|Razem|Czytaj|Usuń|Wyloguj",
  "Acasă|Ghiduri|Garajul meu|Unelte|Conectare|Mașina ta.|Reparația ta.|Găsește ghidul potrivit pentru vehiculul tău.|Alege vehiculul|Scaner foto|Marcă|Model|An|Alege|Caută ghiduri|Categorii|Vezi tot|Întreținere|Motor|Frâne|Electricitate|Suspensie|Caroserie|Interior|Răcire|Diagnostic|Îngrijire|Salvează|Înapoi|Înainte|Mod atelier|Gata|Niciun ghid verificat pentru această selecție.|Continuă ca oaspete|Înregistrare|Parolă|Alt model|Adaugă vehicul|Închide|Ghiduri generale|Caută unelte|Calculator costuri|Caută service|Coduri de eroare|Dicționar|Caută|Materiale|Total|Citește|Șterge|Deconectare",
];
export const labels = strings.map((s) => s.split("|"));
export type Guide = {
  comparisonYear?: number;
  illustration?: string | null;
  printed_page?: number | null;
  guide_fitments?: Fitment[];
  id: string;
  title: string;
  tools: string;
  steps: string[];
  category: string;
  source: string;
  brand?: string;
  model?: string;
  variant?: string;
  year_start?: number;
  year_end?: number;
  published?: boolean;
};
export const basics: Guide[] = [
  {
    id: "glass",
    title: "Innenscheiben streifenfrei reinigen",
    tools: "Zwei saubere Mikrofasertücher · geeigneter Autoglasreiniger",
    category: "Pflege",
    source: "Allgemeine Pflege · ca. 10 Minuten",
    steps: [
      "Fahrzeug abstellen. Die Scheiben im Schatten abkühlen lassen. Bei Folien die Pflegehinweise des Herstellers beachten.",
      "Reiniger sparsam auf das erste Tuch geben. So gelangt kein Sprühnebel auf Displays oder Armaturen.",
      "Glas in überlappenden Bahnen abwischen. An den Rändern das Tuch falten und Dichtungen aussparen.",
      "Mit dem zweiten Tuch trocknen. Die Sicht aus der Sitzposition bei schrägem Lichteinfall prüfen.",
    ],
  },
  {
    id: "trim",
    title: "Innenraum und Ablagen entstauben",
    tools: "Weicher Pinsel · Mikrofasertuch",
    category: "Innenraum",
    source: "Allgemeine Pflege · ca. 15 Minuten",
    steps: [
      "Fahrzeug abstellen und lose Gegenstände aus den Ablagen nehmen.",
      "Staub in Fugen mit einem weichen Pinsel lösen. Displays und empfindliche Oberflächen aussparen.",
      "Ablagen mit einem trockenen Mikrofasertuch auswischen und Gegenstände wieder sicher verstauen.",
    ],
  },
  {
    id: "records",
    title: "Wartungsplan aus dem Serviceheft übernehmen",
    tools: "Serviceheft · letzte Wartungsrechnung",
    category: "Wartung",
    source: "Organisation · ca. 5 Minuten",
    steps: [
      "Im Serviceheft die Angaben zur Fahrzeugvariante mit deinem Fahrzeug vergleichen.",
      "Letzte Wartung mit Datum und Kilometerstand suchen. Den nächsten Termin laut Herstellerunterlagen ablesen.",
      "Den nächsten Termin in „Meine Garage“ eintragen. Bei widersprüchlichen Angaben den Servicebetrieb fragen.",
    ],
  },
];

export type Fitment = {
  id?: string;
  brand: string;
  model: string;
  variant: string;
  year_start: number;
  year_end: number;
  source: string;
  printed_page?: number | null;
  approved: boolean;
  changes: Record<string, string | undefined>;
};
export function expandGuides(guides: Guide[]): Guide[] {
  return guides
    .filter((g) => g.published)
    .flatMap((g) => [
      g,
      ...(g.guide_fitments || [])
        .filter((f) => f.approved)
        .map((f) => ({
          ...g,
          brand: f.brand,
          model: f.model,
          variant: f.variant,
          year_start: f.year_start,
          year_end: f.year_end,
          source: f.source,
          printed_page: f.printed_page,
          steps: g.steps.map((s, i) => f.changes[String(i + 1)] || s),
        })),
    ]);
}
