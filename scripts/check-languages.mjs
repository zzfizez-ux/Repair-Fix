import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { outputFiles } = await build({
  stdin: {
    contents: `
    export {CareSketch} from "./app/CareSketch"
    export * from "./app/careCatalog"
    export {vehicles} from "./app/data"
    export {locales, Language} from "./app/locale"
    export {labels, basics, expandGuides} from "./app/data"
    export {Illustrated} from "./app/Wiper"
    export {Toolbox} from "./app/tools"
    export {ManualReader, Admin} from "./app/Manuals"
  `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: "cjs",
  platform: "node",
  jsx: "automatic",
  packages: "external",
  write: false,
});
const module = { exports: {} };
new Function("module", "require", outputFiles[0].text)(module, require);
const {
  locales,
  Language,
  labels,
  basics,
  expandGuides,
  Illustrated,
  Toolbox,
  ManualReader,
  Admin,
} = module.exports;
const { createElement: h } = require("react"),
  { renderToStaticMarkup: render } = require("react-dom/server");
const read = (file) =>
  JSON.parse(readFileSync("app/" + file + ".json", "utf8"));
const examples = read("example"),
  words = read("messages"),
  catalog = expandGuides(examples);
const has = (s) => Object.hasOwn(words, s) || labels[0].includes(s);
for (const [key, row] of Object.entries(words)) {
  assert.equal(row.length, 4, key);
  assert(
    row.every((v) => v.trim().length),
    key,
  );
}
for (const f of [
  "Wiper.tsx",
  "Identify.tsx",
  "Review.tsx",
  "Manuals.tsx",
  "tools.tsx",
  "page.tsx",
  "importer.ts",
]) {
  for (const [, s] of readFileSync("app/" + f, "utf8").matchAll(
    /\btr\(\s*"([^"]+)"/g,
  ))
    assert(has(s), f + " missing " + s);
}
for (const lang of locales) {
  const { index, localGuide, tr } = lang;
  assert.equal(labels[index].length, labels[0].length);
  const view = (component, props) =>
    render(h(Language.Provider, { value: lang }, h(component, props)));
  for (const g of [...basics, ...catalog]) {
    for (const s of [
      g.title,
      g.tools,
      ...g.steps,
      ...(!g.brand ? [g.source] : []),
    ])
      assert(has(s), s);
    const local = localGuide(g);
    assert.equal(local.id, g.id);
    if (g.brand) assert.equal(local.source, g.source);
    if (index) {
      assert.notEqual(local.title, g.title);
      assert(
        !/Handbuch|Schrägheck|Messstab|ohne |mit zwei|Kühlmittel|Ölstand|T-Modell|Zündschlüssel|Radhausdeckel/.test(
          local.variant || "",
        ),
        local.variant,
      );
      g.steps.forEach((s, i) => assert.notEqual(local.steps[i], s));
    }
  }
  const html = [
    ...examples.map((guide) =>
      view(Illustrated, { guide, step: 0, work: false }),
    ),
    ...[40, 41, 42, 43, 44].map((initialTab) =>
      view(Toolbox, { t: labels[index], all: basics, initialTab }),
    ),
    view(ManualReader, { guides: examples, open: () => {} }),
    view(Admin, { guides: examples }),
  ].join(" ");
  if (index) {
    for (const [key, row] of Object.entries(words)) {
      if (
        key.length > 6 &&
        row[index - 1] !== key &&
        !row[index - 1].includes(key) &&
        html.includes(">" + key + "<")
      )
        assert.fail(lang.voice + " leaked " + key);
    }
    assert(html.includes(tr("Handbuch durchsuchen")));
  }
  console.log(
    lang.voice,
    "catalog, illustrations, tools, reader and editor OK",
  );
}

const {
  vehicles,
  careFor,
  carBasics,
  handbooks,
  editionsFor,
  pressureNote,
  CareSketch,
} = module.exports;
const core = [
  "Audi",
  "BMW",
  "Mercedes-Benz",
  "Opel",
  "Porsche",
  "Volkswagen",
  "Smart",
];
let models = 0,
  editionsChecked = 0;
const allCare = [...carBasics];
for (const brand of core) {
  assert.match(handbooks[brand], /^https:/);
  const list = vehicles[brand].split("|");
  assert.equal(new Set(list).size, list.length);
  for (const model of list) {
    if (["R 1250 GS", "S 1000 RR"].includes(model)) continue;
    models++;
    for (let y = 1886; y <= new Date().getFullYear(); y++) {
      const car = { brand, model, year: String(y) };
      const general = careFor(car, "", []);
      assert.equal(new Set([...basics, ...general].map((g) => g.id)).size, 10);
      assert(general.every((g) => !g.variant));
      for (const [series, edition, url, w, p] of editionsFor(car)) {
        editionsChecked++;
        const specific = careFor(car, url, [])[0];
        assert.equal(specific.variant, series + " · " + edition);
        assert.equal(specific.steps.length, 5);
        assert.equal(specific.source, url + "#page=" + w);
        assert.equal(pressureNote(car, url).url, url + "#page=" + p);
        assert.equal(careFor({ ...car, model: "other" }, url, []).length, 7);
        assert.equal(careFor({ ...car, year: "2001" }, url, []).length, 7);
        allCare.push(specific);
      }
    }
  }
}
assert.equal(editionsChecked, 6);
assert(
  !careFor({ brand: "Mercedes-Benz" }, "", [
    { illustration: "wash-fill" },
  ]).some((g) => g.id === "washer"),
);
for (const g of allCare) {
  assert(render(h(CareSketch, { id: g.id })).includes("svg"));
  for (const text of [g.title, g.tools, ...g.steps]) assert(has(text), text);
}
console.log(
  models,
  "car model labels,",
  editionsChecked,
  "Opel editions, shared basics, illustrations and translations OK",
);
