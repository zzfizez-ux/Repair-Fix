import { build } from "esbuild";
import { strict as assert } from "node:assert";
const result = await build({
  stdin: {
    contents:
      'export {series} from "./app/Diagrams";export {draft} from "./app/importer";export {expandGuides} from "./app/data";export {default as examples} from "./app/example.json";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: "esm",
  jsx: "automatic",
  write: false,
});
const { series, draft, expandGuides, examples } = await import(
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
assert.equal(guides.length, 31);
assert.equal(new Set(guides.map((g) => g.id)).size, 7);
assert.equal(new Set(guides.map((g) => g.model)).size, 8);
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
assert.equal(guides.filter((g) => g.model === "A-Klasse").length, 4);
assert(guides.every((g) => g.source.endsWith("#page=" + (g.printed_page + 3))));
assert(
  guides.find((g) => g.year_start === 2015).steps[1].includes("Zündschlüssel"),
);
console.log("Draft and fitment tests passed");
