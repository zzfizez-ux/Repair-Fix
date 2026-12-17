import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { outputFiles } = await build({
  stdin: {
    contents: `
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
