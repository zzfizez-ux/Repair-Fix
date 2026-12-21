import { build } from "esbuild";
import { strict as assert } from "node:assert";
const result = await build({
  stdin: {
    contents:
      'export {series} from "./app/Diagrams";export {draft} from "./app/importer";export {vehicles,expandGuides} from "./app/data";export {default as examples} from "./app/example.json";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: "esm",
  jsx: "automatic",
  write: false,
});
const { vehicles, series, draft, expandGuides, examples } = await import(
  "data:text/javascript;base64," +
    Buffer.from(result.outputFiles[0].contents).toString("base64")
);
const t = draft(
  "Filter wechseln\nÖffnen Sie die Abdeckung. Entfernen Sie den Filter.\nSetzen Sie den neuen Filter ein.\nSchließen Sie die Abdeckung.",
);
assert.deepEqual(t.steps, [
  "Öffne die Abdeckung.",
  "Entferne den Filter.",
  "Setze den neuen Filter ein.",
  "Schließe die Abdeckung.",
]);
assert.equal(draft("Airbag\nLösen Sie die Schraube.").steps.length, 0);
assert.equal(
  draft("Drehen Sie die Schraube nicht weiter.").steps[0],
  "Drehe die Schraube nicht weiter.",
);
const guides = expandGuides(examples);
assert.equal(guides.length, 122);
assert.equal(new Set(guides.map((g) => g.id)).size, 14);
assert.equal(new Set(guides.map((g) => g.model)).size, 13);
assert.equal(
  new Set(guides.map((g) => [g.id, g.model, g.variant, g.year_start].join("|")))
    .size,
  guides.length,
);
for (const g of guides)
  assert.equal(
    g.steps.length,
    g.illustration === "rear-two-clips" ? 6 : series[g.illustration].length,
  );
assert(!guides.some((g) => g.model === "CLA" && g.illustration === "twin-lug"));
assert(!guides.some((g) => g.model === "GLC" && g.illustration === "h7-low"));
assert.equal(guides.filter((g) => g.model === "A-Klasse").length, 10);
assert(guides.every((g) => g.source.endsWith("#page=" + (g.printed_page + 3))));
assert(
  guides.find((g) => g.year_start === 2015).steps[1].includes("Zündschlüssel"),
);
console.log("Draft and fitment tests passed");

import { readFileSync } from "node:fs";
const editions = JSON.parse(readFileSync("app/editions.json", "utf8"));
assert.equal(new Set(editions.map((e) => e.digest)).size, 16);
for (const g of guides) {
  const e = editions.find((e) => g.source.startsWith(e.source + "#page="));
  assert(
    e &&
      g.model === e.model &&
      g.year_start === e.year &&
      g.year_end === e.year &&
      g.variant.startsWith(e.variant),
    g.source,
  );
  assert(vehicles[g.brand].split("|").includes(g.model));
  if (g.illustration === "oil-stick")
    assert.equal(
      g.steps[3].includes("drei Sekunden"),
      ["C-Klasse", "E-Klasse", "GLC"].includes(g.model),
    );
  if (g.illustration.startsWith("key-"))
    assert.equal(g.tools.includes("CR2025"), g.year_start <= 2016);
}
await import("./check-languages.mjs");
await import("./research.mjs");
await import("./check-vehicles.mjs");
await import("./coverage.mjs");
