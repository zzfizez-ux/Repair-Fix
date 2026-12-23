import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const built = await build({
  stdin: {
    contents:
      'export * from "./app/careCatalog"; export * from "./app/data"; export {default as catalog} from "./app/example.json"',
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: "esm",
  write: false,
});
const {
  vehicles,
  editionsFor,
  profilesFor,
  careFor,
  handbooks,
  carBasics,
  basics,
  catalog,
  expandGuides,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(built.outputFiles[0].contents).toString("base64")
);
const checked = expandGuides(catalog);
const matrix = new Map();
const topics = ["due", "fuse", "coolant", "rear", "high"];
const report = [
  "# Pkw-Grundlagen nach Marke",
  "",
  "Ein Haken bedeutet, dass die gemeinsame Sammlung erreichbar ist. Die Jahreszahlen rechts nennen ausschließlich vorhandene Einzelbelege. Leere Felder bleiben für die Handbuchprüfung offen. Freie Eingaben werden nicht mitgezählt.",
  "",
  "Die Zeiträume sind Suchfenster. Auch bei Handbüchern sind abweichende Ausstattungen möglich. Externe Vergleichsquellen sind mit ihrer Domain angegeben. Ausführung und Zugang müssen am Fahrzeug bestätigt werden. Die Links führen zur jeweiligen Quelle.",
  "",
  "## Gemeinsam gepflegte Anleitungen",
  "",
  ...basics.map((g) => "- " + g.title),
  ...carBasics.map((g) => "- [" + g.title + "](" + g.source + ")"),
  "",
];
for (const brand of [
  "Audi",
  "BMW",
  "Mercedes-Benz",
  "Opel",
  "Porsche",
  "Smart",
  "Volkswagen",
  "Alpina",
  "Maybach",
  "Trabant",
  "Wartburg",
]) {
  const models = vehicles[brand]
    .split("|")
    .filter((m) => !["R 1250 GS", "S 1000 RR"].includes(m));
  report.push("## " + brand + " · " + models.length, "");
  if (handbooks[brand])
    report.push("[Herstellerportal](" + handbooks[brand] + ")", "");
  for (const model of models) {
    const years = [
      ...new Set(
        checked
          .filter((g) => g.brand === brand && g.model === model)
          .map((g) => g.year_start),
      ),
    ].sort();
    const refs = [];
    const links = (rows) =>
      rows.map((g) => "[" + g.title + "](" + g.source + ")").join(" ");
    for (let y = 1886; y <= new Date().getFullYear(); y++) {
      for (const p of profilesFor({ brand, model, year: String(y) })) {
        if (p.from !== y) continue;
        if (p.litres) {
          const key = brand + " " + model + " · " + p.label.split(" · ")[0];
          const counts = matrix.get(key) || [0, ...topics.map(() => 0)];
          counts[0]++;
          topics.forEach((topic, i) => {
            if (p.guides.some((g) => g.id === "svc-" + topic)) counts[i + 1]++;
          });
          matrix.set(key, counts);
        }
        refs.push(
          p.label +
            " (" +
            (p.from === p.to ? p.from : p.from + "–" + p.to) +
            ") " +
            (p.litres ? "AUTODOC · Vergleich " : "") +
            links(p.guides.slice(0, 1)) +
            p.guides
              .slice(1)
              .map(
                (g) =>
                  " · [" +
                  g.title +
                  " · " +
                  new URL(g.source).hostname +
                  "](" +
                  g.source +
                  ")",
              )
              .join(""),
        );
      }
    }
    for (let year = 1886; year <= new Date().getFullYear(); year++)
      for (const [series, issue, url, w, p] of editionsFor({
        brand,
        model,
        year: String(year),
      })) {
        refs.push(
          series +
            " " +
            issue +
            " " +
            links(
              careFor({ brand, model, year: String(year) }, url, []).filter(
                (g) => g.variant,
              ),
            ) +
            " [Reifendruck](" +
            url +
            "#page=" +
            p +
            ")",
        );
      }
    report.push(
      "- [x] " +
        model +
        (years.length ? " · Katalog " + years.join(", ") : "") +
        (refs.length ? "\n  - " + refs.join("\n  - ") : ""),
    );
  }
  report.push("");
}
const totals = [0, ...topics.map(() => 0)];
const summary = [
  "## Wartung und Elektrik nach Ausführung",
  "",
  "Die Zahlen zählen Fahrzeugvarianten im Filterkatalog, jede einmal für den angegebenen Zeitraum. Ein Strich bedeutet, dass es keine Zuordnung gibt. Bei Limousinen fehlt der Heckwischer häufig bauartbedingt. Die Spalte Sicherungen enthält auch Hinweise zum Auffinden des fahrzeugeigenen Plans.",
  "",
  "| Baureihe | Varianten | Serviceanzeige | Sicherungen | Kühlmittel | Heckwischer | Fernlicht |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
];
for (const [name, counts] of matrix) {
  counts.forEach((count, i) => (totals[i] += count));
  summary.push(
    "| " + name + " | " + counts.map((n) => n || "–").join(" | ") + " |",
  );
}
summary.push("| **Gesamt** | " + totals.join(" | ") + " |", "");
report.splice(
  report.indexOf("## Gemeinsam gepflegte Anleitungen"),
  0,
  ...summary,
);
const file = "redaktion/Grundlagen.md";
if (process.argv.includes("--write")) writeFileSync(file, report.join("\n"));
else
  assert(
    readFileSync(file, "utf8") === report.join("\n"),
    "node scripts/coverage.mjs --write",
  );
