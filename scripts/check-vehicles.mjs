import { build } from "esbuild";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const bundle = await build({
  stdin: {
    contents:
      'export * from "./app/vehicleSearch"; export * from "./app/audit"',
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: "esm",
  write: false,
});
const { findTypes, vinBrand, parseCard, reference, audit, backlog } =
  await import(
    "data:text/javascript;base64," +
      Buffer.from(bundle.outputFiles[0].contents).toString("base64")
  );
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const db = read("public/fz2-2026.json"),
  guides = read("app/example.json"),
  research = read("redaktion/index.json");
assert.equal(
  db.reduce((n, r) => n + r[3].length, 0),
  23100,
);
assert.equal(findTypes(db, "1313", "BQB", "")[0].model, "C-Klasse");
assert.equal(findTypes(db, "0005", "BQB", "")[0].model, "5er");
assert.equal(findTypes(db, "005", "BQB", "").length, 0);
assert.equal(findTypes(db, "1313", "000", "").length, 0);
assert.equal(
  findTypes(db, "", "", "C 220").some((x) => x.kw === "120"),
  true,
);
assert.equal(vinBrand("WBA12345678912345"), "BMW");
assert.equal(vinBrand("WBAI2345678912345"), "");
assert.deepEqual(parseCard("2.1  0005   2.2 bqb01234"), {
  hsn: "0005",
  tsn: "BQB",
  vin: "",
});
assert.equal(backlog.length, 624);
for (const book of research.books)
  for (const [id, p] of Object.entries(book.pages))
    assert.equal(reference(book.digest, p).illustration, id);
assert.equal(reference("unknown", 166), undefined);
assert(audit(guides).every((x) => x.status === 0));
const g = { ...guides[0], guide_fitments: [] };
assert(
  audit([
    g,
    { ...g, variant: g.variant.toUpperCase().replaceAll(" ", "-") },
  ]).every((x) => x.duplicate),
);
assert.deepEqual(
  audit([
    { ...g, published: false },
    { ...g, variant: "" },
    { ...g, year_start: 2000, year_end: 2001, tools: "" },
  ]).map((x) => x.status),
  [1, 3, 2],
);
console.log("Vehicle suggestions, source pages, overlaps and review states OK");
