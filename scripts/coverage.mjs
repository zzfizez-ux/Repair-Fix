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
const inventory = checked.map((g) => ({
  brand: g.brand,
  model: g.model,
  from: g.year_start,
  to: g.year_end,
  label: g.variant,
  guides: [g],
  kind: "Mercedes-Handbuch",
}));
const matrix = new Map();
const topics = ["due", "fuse", "coolant", "rear", "high"];
const report = [
  "# Pkw-Grundlagen nach Marke",
  "",
  "Ein Haken bedeutet, dass die gemeinsame Sammlung erreichbar ist. Die Zahlen rechts nennen Handbuchjahre oder Suchfenster für einzelne Ausführungen. Leere Felder bleiben für die Handbuchprüfung offen. Freie Eingaben werden nicht mitgezählt.",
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
        if (p.from !== y) {
          if (p.yearlySources) {
            refs.push(
              p.label +
                " (" +
                y +
                ") " +
                p.guides
                  .map((g) => "[" + g.title +
                    (g.comparisonYear ? " · Vergleich " + g.comparisonYear : "") +
                    "](" + g.source + ")")
                  .join(" · "),
            );
          }
          continue;
        }
        inventory.push({
          ...p,
          kind:
            p.scope === "handbook"
              ? "Motorvariante mit Handbuch"
              : p.scope === "edition"
                ? "Handbuchausgabe"
                : p.scope === "comparison"
                  ? "Vergleich nach Bauart und Motor"
                  : "Ausführungsprofil",
        });
        if (p.litres || p.scope === "edition") {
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
            (p.from === p.to || p.yearlySources
              ? p.from
              : p.from + "–" + p.to) +
            ") " +
            p.guides
              .map(
                (g) =>
                  "[" +
                  g.title +
                  " · " +
                  new URL(g.source).hostname +
                  "](" +
                  g.source +
                  ")",
              )
              .join(" · "),
        );
      }
    }
    for (let year = 1886; year <= new Date().getFullYear(); year++)
      for (const [series, issue, url, w, p] of editionsFor({
        brand,
        model,
        year: String(year),
      })) {
        inventory.push({
          brand,
          model,
          from: year,
          to: year,
          label: series + " · " + issue,
          kind: "Opel-Handbuch",
          guides: careFor({ brand, model, year: String(year) }, url, []).filter(
            (g) => g.variant,
          ),
        });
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
  "Die Zahlen zählen Fahrzeugvarianten im Ausführungskatalog, jede einmal für den angegebenen Zeitraum. Ein Strich bedeutet, dass es keine Zuordnung gibt. Bei Limousinen fehlt der Heckwischer häufig bauartbedingt. Die Spalte Sicherungen enthält auch Hinweise zum Auffinden des fahrzeugeigenen Plans.",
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

// Both exports use the same assignments as the vehicle selector.
const makes = Object.keys(vehicles);
const list = Object.entries(vehicles).flatMap(([brand, names]) =>
  names.split("|").map((model) => ({ brand, model })),
);
const rowsFor = ({ brand, model }) =>
  inventory.filter((p) => p.brand === brand && p.model === model);
const covered = list.filter((m) => rowsFor(m).length);
const lines = [
  [
    "Marke",
    "Modell",
    "Baujahr",
    "Ausführung",
    "Antrieb",
    "Zuordnung",
    "Bereich",
    "Arbeit",
    "Werkzeug / Material",
    "Quelle",
    "Druckseite",
  ],
];
const table = [];
const unique = new Set();
const annualGuides = new Map();
for (const brand of makes) {
  const models = covered.filter((m) => m.brand === brand);
  if (!models.length) continue;
  table.push(
    "## " + brand,
    "",
    "| Modell | Baujahr | Ausführung | Arbeiten |",
    "| --- | --- | --- | --- |",
  );
  for (const model of models) {
    const groups = new Map();
    for (const p of rowsFor(model).sort(
      (a, b) => a.from - b.from || a.label.localeCompare(b.label, "de"),
    )) {
      assert(p.from && p.from <= p.to && p.guides.length);
      const years = p.from === p.to ? p.from : p.from + "–" + p.to;
      const key = [p.model, years, p.label].join(" | ");
      if (!groups.has(key)) groups.set(key, new Set());
      for (const g of p.guides) {
        groups.get(key).add(g.title);
        for (let year = p.from; year <= p.to; year++) {
          const id = JSON.stringify([brand, p.model, year, p.label, g.title]);
          assert(!unique.has(id), id);
          unique.add(id);
          const yearly = p.yearlySources
            ? profilesFor({ brand, model: p.model, year: String(year) })
                .find((a) => a.label === p.label)
                ?.guides.find((item) => item.id === g.id)
            : g;
          assert(yearly && yearly.title === g.title);
          if (p.yearlySources) {
            if (!annualGuides.has(g)) annualGuides.set(g, []);
            annualGuides.get(g).push({ year, guide: yearly });
          }
          lines.push([
            brand,
            p.model,
            year,
            p.label,
            p.fuel || "",
            yearly.comparisonYear ? p.kind + " · Vergleichsausgabe " + yearly.comparisonYear : p.kind,
            g.category,
            g.title,
            g.tools,
            yearly.source,
            yearly.printed_page || "",
          ]);
        }
      }
    }
    for (const [key, titles] of groups)
      table.push("| " + key + " | " + [...titles].join(" · ") + " |");
  }
  table.push("", "[Zur Übersicht](#fahrzeugkatalog)", "");
}
assert.equal(
  inventory.reduce((n, p) => n + p.guides.length * (p.to - p.from + 1), 0),
  unique.size,
);
const assigned = inventory.reduce((n, p) => n + p.guides.length, 0);
assert(assigned >= 1000, "Katalog unter 1.000 Zuordnungen");
const assignments = new Set();
const categories = new Map();
// Opt in by procedure, including the six fixed catalogue templates.
const replacementIds = new Set([
  "svc-astra-electronic",
  "svc-round-key",
  "svc-a4-reverse",
  "svc-a4-fog",
  "svc-e90-reverse",
  "svc-e90-fog",
  "svc-cabin",
  "svc-intake",
  "svc-b8-key",
  "svc-b8-tsi-air",
  "svc-b8-plugs",
  "svc-rear",
  "push",
  "tabs",
  "svc-lamp",
  "svc-high",
  "svc-beam",
  "svc-repeater",
  "svc-p-side",
  "svc-op-room",
  "svc-op-boot",
  "svc-op-glove",
  "svc-op-door",
  "svc-ft-room451",
  "svc-ft-room453",
  "svc-ft-side",
  "d3a99755-d6a0-4070-a88c-0e99137cacac",
  "2565f81a-e773-57f1-9b67-52ac450b4796",
  "165e0f46-1d07-583d-83be-af2292b3fdd9",
  "ab741812-c823-50af-ab1e-4de59fe74f50",
  "436a276a-01dd-56a2-a5ff-0e8191739f4c",
  "1220b36c-2aec-5432-8325-238d52a2a38a",
]);
const texts = JSON.parse(readFileSync("app/service.json", "utf8"));
function isReplacement(guide) {
  if (guide.id === "svc-key") return !guide.steps.includes(texts.brTech);
  if (guide.id === "svc-front")
    return !guide.steps.includes(texts.opRemoveMount);
  return replacementIds.has(guide.id);
}
const changesByBrand = new Map();
let changes = 0;
for (const profile of inventory) {
  for (const guide of profile.guides) {
    const key = JSON.stringify([
      profile.brand,
      profile.model,
      profile.label,
      guide.title,
    ]);
    assert(!assignments.has(key), "Doppelte Zuordnung ohne Baujahr: " + key);
    assignments.add(key);
    if (isReplacement(guide)) {
      changes++;
      changesByBrand.set(
        profile.brand,
        (changesByBrand.get(profile.brand) ?? 0) + 1,
      );
    }
    categories.set(guide.category, (categories.get(guide.category) ?? 0) + 1);
  }
}
assert.equal(assignments.size, assigned);
// Compare published German content. Never create fitments from a text match.
const work = new Map();
for (const p of inventory) {
  for (const g of p.guides) {
    if (!work.has(g.title)) work.set(g.title, new Map());
    const variants = work.get(g.title);
    const contentKey = (item) =>
      JSON.stringify([item.tools, item.steps, item.illustration ?? item.id]);
    const editions = annualGuides.get(g) ?? [];
    const varies = editions.some(({ guide }) => contentKey(guide) !== contentKey(g));
    const signature = varies
      ? JSON.stringify(editions.map(({ year, guide }) => [year, contentKey(guide)]))
      : contentKey(g);
    if (!variants.has(signature)) variants.set(signature, []);
    variants.get(signature).push({ p, g, differingYears: varies ? editions : [] });
  }
}
const byName = (a, b) => a.localeCompare(b, "de");
const comparison = [
  "# Verfahrensvergleich",
  "",
  "[Fahrzeugkatalog](Gesamtuebersicht.md) · [Jahresgenaue Quellen](Fahrzeuge.csv) · [Arbeitsplan](Plan.md)",
  "",
  "Suche zuerst nach der Arbeit. Eine Gruppe bündelt Einträge mit gleichem deutschem Titel, identischen Werkzeugangaben und Schritten sowie gleicher Skizzen- oder Anleitungskennung. Abweichende Texte bleiben getrennt. Auch unterschiedlich benannte Arbeiten können verwandt sein.",
  "",
  "**Ein Texttreffer belegt keine Passform.** Vor einer Übertragung die Quelle jeder Ausführung prüfen. Bauzeit, Karosserie, Motor, Ausstattung, Zugang, Befestigung, technische Werte und Warnungen müssen passen. Die Zeiträume sind Suchfenster. Bei wechselnden Handbuchausgaben die Jahresliste nutzen.",
  "",
  "| Arbeit | Marken | Modelle | Zuordnungen | Gruppen | Davon markenübergreifend |",
  "| --- | ---: | ---: | ---: | ---: | ---: |",
];
const details = [];
let compared = 0;
let workNumber = 0;
const brandsIn = (rows) => new Set(rows.map(({ p }) => p.brand)).size;
const vehicle = ({ p }) => p.brand + " " + p.model;
for (const title of [...work.keys()].sort(byName)) {
  const groups = [...work.get(title).values()].sort(
    (a, b) => brandsIn(b) - brandsIn(a) || b.length - a.length,
  );
  const anchor = "arbeit-" + (++workNumber);
  const rows = groups.flat();
  const shared = groups.filter((group) => brandsIn(group) > 1).length;
  compared += rows.length;
  comparison.push(
    `| [${title}](#${anchor}) | ${brandsIn(rows)} | ${new Set(rows.map(vehicle)).size} | ${rows.length} | ${groups.length} | ${shared} |`,
  );
  details.push("", `<a name="${anchor}"></a>`, "", "## " + title, "");
  for (const [i, group] of groups.entries()) {
    const { g } = group[0];
    details.push(
      `**Gruppe ${i + 1} · Marken: ${brandsIn(group)} · Zuordnungen: ${group.length}**`,
      "",
      "Werkzeug und Material · " + (g.tools || "Keine Angabe"),
      "",
    );
    for (const row of group.sort((a, b) => byName(vehicle(a), vehicle(b)))) {
      const { p, g } = row;
      const years = p.from === p.to ? p.from : p.from + "–" + p.to;
      assert(g.source && g.steps?.length);
      const evidence = row.differingYears.length
        ? "Ablauf nach Baujahr · " + row.differingYears
            .map(({ year, guide }) => {
              const label = guide.comparisonYear ? year + " · Vergleich " + guide.comparisonYear : year;
              return `[${label}](${guide.source})`;
            })
            .join(" · ")
        : `[Quelle](${g.source})`;
      details.push(`- ${vehicle(row)} · ${years} · ${p.label} · ${evidence}`);
    }
    details.push("");
  }
}
assert.equal(compared, assignments.size);
comparison.push(...details);

const overview = [
  "# Fahrzeugkatalog",
  "",
  "[Repair&Fix öffnen](https://zzfizez-ux.github.io/Repair-Fix/) · [Nach Baujahr und Arbeit filtern (CSV)](Fahrzeuge.csv) · [Quellen nach Baureihe](Grundlagen.md) · [Verfahrensvergleich](Verfahrensvergleich.md)",
  "",
  "**" +
    makes.length +
    " Marken und " +
    list.length +
    " Modellnamen** stehen zur Auswahl. Für **" +
    covered.length +
    " Modelle** gibt es mindestens eine fahrzeugspezifische Zuordnung. Die Tabelle nennt nur die erfassten Ausführungen und Jahre.",
  "",
  "**" +
    assigned +
    " Zuordnungen** ergeben **" +
    unique.size +
    " Zeilen** in der Jahresliste. Dieselbe Anleitung kann für mehrere Ausführungen und Baujahre gelten. Die CSV enthält zusätzlich Werkzeug, Material und Quellen. Leere Felder bedeuten, dass die Angabe fehlt.",
  "",
  "**" +
    changes +
    " Zuordnungen zum Teilewechsel** umfassen Lampen, Schlüsselbatterien, Wischerblätter, Filter und Zündkerzen. Gezählt werden ausgewählte Wechselanleitungen einschließlich Wartungsteilen. Reine Ausbauanleitungen und Werkstattverweise bleiben außen vor.",
  "",
  "### Zuordnungen nach Bereich",
  "",
  "Jede Kombination aus Marke, Modell, Ausführung und Arbeit zählt einmal. Die Gesamtzahl umfasst auch Pflege, Wartung und Prüfungen.",
  "",
  "| Bereich | Zuordnungen |",
  "| --- | ---: |",
  ...[...categories]
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => "| " + category + " | " + count + " |"),
  "",
  "„Handbuchausgabe“ gilt für die gezeigte Ausstattung. Bei „Motorvariante mit Handbuch“ wurden nur Arbeiten aus dem Bordbuch zugeordnet. Ein passender Motor allein bestätigt weder einen Lampentyp noch einen Filterzugang. Kürzel wie en-ca kennzeichnen die Sprach- und Regionsversion der Quelle. Vergleiche die Bedienelemente mit den Abbildungen der verlinkten Ausgabe. Bei den VW-Vergleichsanleitungen muss zusätzlich der Motor passen.",
  "",
  "Die Jahresbereiche sind Suchfenster im ausgelieferten Katalog. Sie belegen weder die komplette Bauzeit noch die Passform für jedes Fahrzeug. Vor dem Start Baureihe, Karosserie, Motor und Abbildungen mit dem eigenen Fahrzeug abgleichen. Auch bei einer passenden Jahreszahl kann die Ausstattung abweichen.",
  "",
  "**Direkt zur Marke** · " +
    [...new Set(covered.map((m) => m.brand))]
      .map((b) => "[" + b + "](#" + b.toLowerCase() + ")")
      .join(" · ") +
    " · [Weitere Modelle](#weitere-modelle)",
  "",
  "## Zuordnungen nach Marke",
  "",
  "| Marke | Modelle mit Einträgen | Zuordnungen | Davon Teilewechsel | Einzelne Jahreszeilen |",
  "| --- | ---: | ---: | ---: | ---: |",
  ...makes.flatMap((brand) => {
    const items = inventory.filter((p) => p.brand === brand);
    return items.length
      ? [
          "| " +
            brand +
            " | " +
            new Set(items.map((p) => p.model)).size +
            " | " +
            items.reduce((n, p) => n + p.guides.length, 0) +
            " | " +
            (changesByBrand.get(brand) ?? 0) +
            " | " +
            items.reduce(
              (n, p) => n + p.guides.length * (1 + p.to - p.from),
              0,
            ) +
            " |",
        ]
      : [];
  }),
  "",
  "## Gemeinsame Anleitungen",
  "",
  "Diese Themen werden zentral gepflegt und zählen in der Jahresliste nicht mehrfach. Spezifische Anleitungen können allgemeine Hinweise ersetzen.",
  "",
  ...basics.map((g) => "- " + g.title),
  ...carBasics.map((g) => "- [" + g.title + "](" + g.source + ") (Pkw)"),
  "",
  ...table,
  "## Weitere Modelle",
  "",
  "Für diese auswählbaren Modelle fehlen fahrzeugspezifische Einträge. Frei eingebbare Baujahre sind kein Nachweis für eine Anleitung.",
  "",
  "| Marke | Noch ohne eigene Zuordnung |",
  "| --- | --- |",
  ...makes.flatMap((b) => {
    const names = list
      .filter((m) => m.brand === b && !rowsFor(m).length)
      .map((m) => m.model);
    return names.length ? ["| " + b + " | " + names.join(", ") + " |"] : [];
  }),
  "",
  "## Belege für weitere Motorvarianten",
  "",
  "Die Motorangaben ergänzen die Arbeitsschritte aus den Handbüchern. Für den BMW E90 stehen die Motordaten auf PDF-Seite 203, für den Audi A4 B8 auf den PDF-Seiten 325 bis 329. Die Handbücher sind bei den jeweiligen Arbeiten verlinkt.",
  "",
  "[W169](https://assets.adac.de/image/upload/Autodatenbank/GWInfo/gw0123-mercedes-benz-a-klasse-2004-2012-bericht.pdf) · [W176](https://www.rkg.de/fileadmin/user_upload/A-Class_W176_catalogue_UP_0317_00_DEU_eMB.pdf) · [W204](https://www.gefahrgut-online.de/fm/3576/Preisliste_C_Klasse_Limousine_110211.pdf) · [W205](https://assets.adac.de/image/upload/Autodatenbank/GWInfo/gw0358-mercedes-benz-c-klasse-2014-2023-diesel-bericht.pdf#page=5) · [W212](https://www.car-mbenz.com/content/media_library/retailer/product/pc/e-class-w212/e-class_w212_blueefficiency_de_6946_07-2011.pdf) · [W213](https://www.mercedes-fans.de/load/file/43142/3004982/preisliste-e-klasse-limousine-w213-160118.pdf)",
  "",
  "## Quellen zu VW-Baujahren und Motoren",
  "",
  "Diese Modellprofile und ADAC-Berichte helfen beim Einordnen der Suchfenster. Die Quellen für die Arbeitsschritte stehen separat in der [Jahresliste](Fahrzeuge.csv).",
  "",
  "[Polo](https://www.volkswagen-newsroom.com/en/vehicle-data-polo-5-profile-20046) · [Tiguan](https://www.adac.de/rund-ums-fahrzeug/autokatalog/marken-modelle/vw/tiguan/ii/294926/) · [Touran](https://www.volkswagen-newsroom.com/en/vehicle-data-touran-1-profile-19720) · [Caddy](https://assets.adac.de/Autodatenbank/GWInfo/gw0251-vw-caddy-2003-2020-diesel-bericht.pdf) · [Sharan Benzin](https://assets.adac.de/image/upload/Autodatenbank/GWInfo/gw0294-vw-sharan-2010-2022-benziner-bericht.pdf) · [Sharan Diesel](https://assets.adac.de/Autodatenbank/GWInfo/gw0295-vw-sharan-2010-2022-diesel-bericht.pdf) · [Touareg](https://www.volkswagen-newsroom.com/en/vehicle-data-touareg-1-profile-19718) · [Scirocco](https://www.volkswagen-newsroom.com/en/vehicle-data-scirocco-3-profile-19655)",
  "",
  "## Recherche und Pflege",
  "",
  "Die [Mercedes-Prüfliste](Modelle.md) und die [Recherche nach Arbeit](Arbeiten.md) enthalten auch offene Fundstellen. Sie zählen erst nach Übernahme in den ausgelieferten Katalog. Private Garagen, Community-Beiträge und unveröffentlichte Entwürfe bleiben außen vor.",
  "",
  "Mit `node scripts/coverage.mjs --write` die Übersichten aktualisieren. `npm run check` prüft, ob die Dateien zum Katalog passen.",
  "",
];
for (const [path, content] of [
  ["redaktion/Verfahrensvergleich.md", comparison.join("\n")],
  ["redaktion/Gesamtuebersicht.md", overview.join("\n")],
  [
    "redaktion/Fahrzeuge.csv",
    lines
      .map((row) =>
        row
          .map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"')
          .join(","),
      )
      .join("\n") + "\n",
  ],
]) {
  if (process.argv.includes("--write")) writeFileSync(path, content);
  else
    assert(readFileSync(path, "utf8") === content, "Veraltete Datei " + path);
}
