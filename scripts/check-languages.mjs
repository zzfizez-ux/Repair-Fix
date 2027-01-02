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
assert.equal(module.exports.handbooks.Audi, "https://ownersmanual.audi.com/home/");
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
  profilesFor,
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
const expansion = {};
const brazil = [];
const handbook = {},
  counts = {},
  extended = {};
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
      for (const profile of profilesFor(car)) {
        if (
          profile.brand === "Volkswagen" &&
          profile.label.includes(" · Brasil · ")
        )
          brazil.push(profile);
        const selected = careFor(car, profile.label, []);
        const rows = selected.filter((g) => g.variant);
        assert.equal(
          selected.some((g) => g.id === "washer"),
          !rows.some((g) => /^svc-(sm|ft|op|vw|bm|au|p)-wash$/.test(g.id)),
          profile.label,
        );
        assert(
          rows.length &&
            rows.every(
              (g) =>
                g.variant === profile.label && g.source.startsWith("https://"),
            ),
        );
        assert.equal(new Set(rows.map((g) => g.id)).size, rows.length);
        if (profile.scope === "handbook") {
          if (profile.from === y)
            handbook[brand] = (handbook[brand] || 0) + rows.length;
          assert(
            rows.every(
              (g) =>
                !g.source.includes("autodoc") &&
                g.source.includes("#page=") &&
                g.steps.length >= 3 &&
                g.steps.every(Boolean) &&
                g.tools,
            ),
          );
          assert(
            rows.some((g) => g.id === "svc-due") &&
              rows.some((g) => g.id === "svc-fuse"),
          );
          assert(!rows.some((g) => ["svc-cabin", "svc-intake"].includes(g.id)));
          if (brand === "Mercedes-Benz")
            assert(rows.some((g) => g.id === "svc-stick"));
        } else if (profile.scope !== "standard") {
          if (y === profile.from)
            expansion[brand] = (expansion[brand] || 0) + rows.length;
          for (const row of rows) {
            assert(
              row.tools && row.steps.length >= 3 && row.steps.every(Boolean),
              profile.label,
            );
            if (profile.scope === "edition")
              assert(
                [
                  "svc-key",
                  "svc-due",
                  "svc-fuse",
                  "svc-front",
                  "svc-rear",
                  "svc-mat",
                  "svc-stick",
                  ...(brand === "Porsche"
                    ? [
                        "svc-lamp",
                        "svc-p-wash",
                        "svc-p-window",
                        "svc-p-level",
                        "svc-p-side",
                        "svc-p-clean-front",
                      ]
                    : []),
                  ...(brand === "BMW" ? ["svc-bm-wash", "svc-bm-lens"] : []),
                  ...(brand === "Audi"
                    ? ["svc-au-window", "svc-au-clean-front"]
                    : []),
                  ...(brand === "Volkswagen"
                    ? [
                        "svc-vw-dip",
                        "svc-vw-level",
                        "svc-vw-wash",
                        "svc-vw-window",
                        "svc-vw-clean-front",
                        "svc-vw-camera",
                      ]
                    : []),
                  ...(brand === "Smart" && model === "fortwo"
                    ? [
                        "svc-ft-room451",
                        "svc-ft-room453",
                        "svc-ft-side",
                        "svc-ft-wash",
                        "svc-ft-clean-front",
                      ]
                    : []),
                  "svc-sensors",
                  "svc-inlet",
                  ...(brand === "Opel"
                    ? [
                        "svc-repeater",
                        "svc-op-room",
                        "svc-op-boot",
                        "svc-op-door",
                        "svc-op-glove",
                        "svc-op-range",
                        "svc-op-line",
                        "svc-op-mini",
                        "svc-op-wash",
                        "svc-op-camera",
                        "svc-op-light-cover",
                        "svc-op-rim",
                        "svc-op-clean-front",
                        "svc-op-window",
                        "svc-oil",
                      ]
                    : []),
                  ...((brand === "Volkswagen" &&
                    [
                      "up!",
                      "Fox",
                      "Gol",
                      "Voyage",
                      "Saveiro",
                      "CC",
                      "Amarok",
                      "Virtus",
                      "Nivus",
                      "Tera",
                    ].includes(model)) ||
                  (brand === "Smart" && model === "fortwo") ||
                  (brand === "Opel" &&
                    [
                      "Vectra",
                      "Signum",
                      "GT",
                      "Tigra",
                      "Adam",
                      "Agila",
                      "Antara",
                      "Ampera",
                      "Cascada",
                      "Combo",
                      "Frontera",
                      "Karl",
                      "Meriva",
                      "Zafira",
                    ].includes(model))
                    ? ["svc-lamp"]
                    : []),
                ].includes(row.id),
              );
            if (
              row.id === "svc-key" &&
              ["A1", "Q3", "X1", "X5"].includes(model)
            )
              assert(
                row.steps
                  .join(" ")
                  .includes(
                    ["A1", "X1"].includes(model)
                      ? "Plus nach unten"
                      : "Plus nach oben",
                  ),
                model,
              );
          }
        }
        const body = profile.label.split(" · ")[0];
        const b8Dip = rows.filter((g) => g.id === "svc-b8-dip");
        const b8Match = /^Passat B8 (3G2|Variant 3G5) · (1\.4 TSI|1\.6 TDI|2\.0 TDI)$/.exec(profile.label);
        assert.equal(b8Dip.length, b8Match ? 1 : 0);
        if (b8Match) {
          const filters = rows.filter((g) => g.id === "svc-intake");
          assert.equal(filters.length, b8Match[2].endsWith("TDI") ? 1 : 0);
          for (const filter of filters) {
            assert.equal(filter.source, b8Dip[0].source.replace("#page=120", "#page=108"));
            assert(filter.steps[0].startsWith(b8Match[2]));
            assert.doesNotMatch(filter.tools, /T25|T27/);
            assert.match(filter.tools, /1,5 Nm/);
            assert.match(filter.steps[3], /CUAA/);
            assert.match(filter.steps[4], /Nur V1/);
            assert.match(filter.steps[5], /Nur V2/);
            assert.match(filter.steps[6], /12 °C/);
            assert.match(filter.steps[8], /Schneesieb.*Deckelschrauben mit 1,5 Nm/);
          }
        }
        const visual = rows.filter((g) => g.id === "svc-b8-visual");
        assert.equal(visual.length, b8Match ? 1 : 0);
        if (b8Match) {
          const [job] = visual;
          assert.equal(job.source, b8Dip[0].source.replace("#page=120", "#page=116"));
          assert(job.steps[0].startsWith(b8Dip[0].steps[0].split(" · ").slice(1, 3).join(" · ")));
          assert.match(job.tools, /ohne Demontage/);
          assert.match(job.steps[1], /geschlossen lassen/);
          assert.match(job.steps.at(-1), /von oben und unten/);
        }
        const b8Keys = rows.filter((g) => g.id === "svc-b8-key");
        assert.equal(b8Keys.length, b8Match ? 1 : 0);
        if (b8Match) {
          const [key] = b8Keys;
          assert.equal(rows.filter((g) => g.title === key.title).length, 1);
          assert.equal(key.source, "https://www.passatde.com/52/batterie_ersetzen.html");
          assert.match(key.tools, /3 mm/);
          assert.match(key.steps[2], /12 mm.*im Uhrzeigersinn/);
          assert.doesNotMatch([key.tools, ...key.steps].join(" "), /CR\s*\d{4}/i);
        }
        if (b8Match) {
          const [job] = b8Dip;
          assert(y >= 2015 && y <= 2017);
          assert(job.source.endsWith("#page=120"));
          assert(job.steps[0].includes(b8Match[2]));
          assert.match(job.steps[1], /mindestens 3 Minuten/);
          assert.match(job.steps[5], /A = .*B = .*C = /);
        }
        if (profile.label.startsWith("A3 Sportback 8VA · ")) {
          const front = rows.find((g) => g.id === "svc-front");
          assert(front && y >= 2013 && y <= 2016);
          assert(front.tools.includes("8VA"));
          assert.equal(front.comparisonYear, y === 2015 ? 2014 : undefined);
          assert(front.source.includes(String(y === 2015 ? 2014 : y)));
          assert.match(front.steps[2], y === 2016 ? /mindestens 2 Sekunden/ :
            y === 2015 ? /nur zum Vergleich/ : /kurz in Stellung 4/);
          assert.match(front.steps[5], /Verriegelungsknopf.*hörbaren Einrasten/);
        }
        const tsiAir = rows.filter((g) => g.id === "svc-b8-tsi-air");
        const b8Petrol = /^Passat B8 (3G2|Variant 3G5) · 1\.4 TSI$/.test(profile.label);
        assert.equal(tsiAir.length, b8Petrol ? 1 : 0);
        const plugs = rows.filter((g) => g.id === "svc-b8-plugs");
        assert.equal(plugs.length, b8Petrol ? 1 : 0);
        if (b8Petrol) {
          const [job] = plugs;
          assert(job.source.endsWith("#page=196"));
          assert.match(job.tools, /T10530.*3122 B/);
          assert.match(job.steps[0], /CZCA.*CZDA.*CZEA/);
          assert.match(job.steps[3], /Nur bei CZEA/);
          assert.match(job.steps[5], /Kerze mit 22 Nm/);
          assert.match(job.steps[6], /Spulenschraube mit 8 Nm/);
          assert.match(job.steps[7], /Nur bei CZEA/);
        }
        if (b8Petrol) {
          assert(y >= 2015 && y <= 2017);
          assert.match(tsiAir[0].steps[0], /CZCA.*CZDA.*CZEA/);
          assert.match(tsiAir[0].tools, /6499.*6494/);
          assert.match(tsiAir[0].steps[5], /1,5 Nm/);
          assert(tsiAir[0].source.endsWith("#page=104"));
        }
        const recent = [
          "Golf VI 5K1",
          "Golf VIII CD1",
          "Passat B7 362",
          "A6 C7 4G2",
          "F30",
          "F10",
          "W176",
          "W205",
          "W213",
        ].includes(body);
        if (recent && profile.scope === "standard") {
          for (const row of rows) {
            assert(
              row.steps.length >= 3 && row.steps.every(Boolean) && row.tools,
              profile.label,
            );
            if (profile.from === y) extended[body] = (extended[body] || 0) + 1;
          }
        }
        if (
          profile.scope === "standard" &&
          !recent &&
          profile.litres &&
          brand !== "Porsche"
        ) {
          const ids = new Set(rows.map((g) => g.id));
          assert(ids.has("svc-due") && ids.has("svc-fuse"), profile.label);
          assert.equal(
            ids.has("svc-rear"),
            /Golf|Variant|Sportback|Avant|E87|E91|W169/.test(profile.label),
            profile.label,
          );
          assert.equal(
            ids.has("svc-coolant"),
            !profile.label.startsWith("E60"),
          );
          assert.equal(
            ids.has("svc-high"),
            /^(E87|W204|W212)/.test(profile.label),
          );
          for (const row of rows)
            assert.equal(new URL(row.source).protocol, "https:");
        }
        for (const invalid of [
          { year: String(profile.to + 1) },
          { year: String(profile.from - 1) },
          ...(profile.scope === "edition"
            ? [{ engine: "X999" }]
            : [
                { power: profile.fuel === "Benzin" ? "Diesel" : "Benzin" },
                { engine: "4.8" },
              ]),
          { model: "other" },
        ])
          assert(
            !careFor({ ...car, ...invalid }, profile.label, []).some(
              (g) => g.variant,
            ),
          );
        if (
          profile.scope === "standard" &&
          !recent &&
          profile.from === y &&
          profile.litres
        ) {
          for (const g of rows) {
            counts[g.id] = (counts[g.id] || 0) + 1;
            assert(g.steps.length >= 3 && !g.steps.includes(undefined));
            if (g.id === "svc-intake")
              assert(
                profile.fuel === "Diesel"
                  ? profile.label.includes("TDI")
                  : /[13]20i/.test(profile.label),
              );
            if (g.id === "svc-beam")
              assert(
                /^W(204|212)/.test(profile.label) &&
                  g.steps[0].includes("Xenon"),
              );
            if (g.id === "svc-key" && profile.brand === "BMW")
              assert(g.tools.includes("Komfortzugang"));
            if (g.id === "svc-key" && profile.label.startsWith("W169"))
              assert.equal(g.tools, "2 × CR2025");
          }
        }
        allCare.push(...rows);
      }
      for (const [series, edition, url, w, p] of editionsFor(car)) {
        editionsChecked++;
        const specific = careFor(car, url, [])[0];
        assert.equal(specific.variant, series + " · " + edition);
        assert.equal(specific.steps.length, 5);
        assert.equal(specific.source, url + "#page=" + w);
        assert.equal(pressureNote(car, url).url, url + "#page=" + p);
        assert.equal(careFor({ ...car, model: "other" }, url, []).length, 7);
        assert.equal(careFor({ ...car, year: "2001" }, url, []).length, 7);
        const additions = careFor(car, url, []).filter((g) => g.variant);
        const repeaterPage = {
          "Astra K · 2017.5": 264,
          "Astra K · 2018.5": 268,
          "Astra K · 2019": 267,
          "Corsa E · 2017.5": 219,
          "Corsa E · 2019": 179,
        }[specific.variant];
        const electronic = additions.find(
          (g) => g.id === "svc-astra-electronic",
        );
        assert.equal(Boolean(electronic), series === "Astra K");
        if (electronic) {
          assert.equal(electronic.source, url + "#page=25");
          assert.match(electronic.tools, /CR2032/);
          assert.match(
            electronic.steps.join(" "),
            /Rückseite.*Kindern.*6 mm.*Widerstand.*Polmarkierung/,
          );
          const folding = additions.find((g) => g.id === "svc-key");
          assert.equal(folding.source, url + "#page=24");
          assert.notEqual(folding.title, electronic.title);
        }
        const side = additions.find((g) => g.id === "svc-repeater");
        assert.equal(
          side?.source,
          repeaterPage ? url + "#page=" + repeaterPage : undefined,
        );
        assert.equal(
          new Set(additions.map((g) => g.id)).size,
          (repeaterPage ? 17 : 16) + Number(series === "Astra K"),
        );
        assert(additions.every((g) => g.source.startsWith(url + "#page=")));
        allCare.push(...additions);
      }
    }
  }
}
assert.equal(editionsChecked, 6);
const covers = allCare.filter((g) => g.id === "svc-op-light-cover");
const rims = allCare.filter((g) => g.id === "svc-op-rim");
assert.equal(new Set(covers.map((g) => g.variant)).size, 26);
assert.equal(rims.length, covers.length);
for (const cover of covers) {
  const rim = rims.find((g) => g.variant === cover.variant);
  assert.match(cover.steps.join(" "), /Kunststoff.*trocken.*Eiskratzer/);
  assert.match(rim.tools, /pH-neutral/);
  assert.match(rim.steps.join(" "), /Hochdruckreiniger.*Bremsen/);
  assert.equal(cover.source.split("#")[0], rim.source.split("#")[0]);
  assert.equal(cover.category, "Pflege");
  assert.equal(rim.category, "Pflege");
}

const opLevels = allCare.filter((g) => /^svc-op-(line|range|mini)$/.test(g.id));
assert.equal(new Set(opLevels.map((g) => g.variant)).size, 23);
for (const g of opLevels) {
  assert.match(g.steps[3], /Deckel bleibt zu/);
  assert.match(g.steps[5], /nicht starten/);
  assert.match(g.tools, /Taschenlampe/);
  assert.doesNotMatch(g.variant, /Ampera|Frontera/);
  const [id, rule] = /^(Vivaro|Movano)/.test(g.variant)
    ? ["mini", /knapp über MINI/]
    : g.variant.startsWith("Agila")
      ? ["range", /LOW und FULL/]
      : g.variant.startsWith("Antara")
        ? ["range", /MIN und MAX/]
        : /^(Combo|Grandland|Crossland)/.test(g.variant)
          ? ["range", /über MIN /]
          : ["line", /über der .*Fülllinie/];
  assert.equal(g.id, "svc-op-" + id);
  assert.match(g.steps[4], rule);
}
const lights = allCare.filter((g) =>
  /^svc-op-(room|boot|glove|door)$/.test(g.id),
);
assert.equal(lights.length, 19);
assert.equal(new Set(lights.map((g) => g.variant + g.id)).size, 19);
for (const g of lights) {
  assert.match(g.steps[0], /LED/);
  assert.match(g.tools, /Schlitzschraubendreher/);
  if (g.id === "svc-op-door") assert.match(g.variant, /^Movano B/);
  if (g.id === "svc-op-glove") assert.equal(g.variant, "Vivaro B · 2019");
  if (g.id === "svc-op-boot") {
    assert.equal(
      g.steps.join(" ").includes("Stecker"),
      g.variant.startsWith("Movano"),
    );
    assert.equal(
      g.steps.join(" ").includes("Klemme"),
      g.variant.startsWith("Agila"),
    );
  }
}
const windowGuides = allCare.filter((g) => g.id === "svc-op-window");
assert.equal(windowGuides.length, 20);
assert.equal(new Set(windowGuides.map((g) => g.variant)).size, 20);
for (const g of windowGuides) {
  const text = g.steps.join(" ");
  assert.match(text, /Einklemmschutz/);
  assert.match(g.tools, /kein Werkzeug/);
  const times = [...text.matchAll(/(\d+) Sekunde/g)].map((m) => Number(m[1]));
  assert.deepEqual(
    times,
    g.variant.startsWith("Corsa")
      ? [5, 1]
      : g.variant.startsWith("Cascada")
        ? [4]
        : /^(Astra|Combo|Crossland|Frontera|Grandland|Insignia)/.test(g.variant)
          ? [2, 2]
          : [2],
  );
  assert.equal(text.includes("Verdeck"), g.variant.startsWith("Cascada"));
  assert.equal(
    text.includes("bei eingeschalteter Zündung"),
    g.variant.startsWith("Ampera"),
  );
  assert.doesNotMatch(g.variant, /Antara|Agila|Movano|Vivaro/);
}
const removals = allCare.filter(
  (g) => g.title === "Frontwischerblätter ausbauen",
);
assert.equal(removals.length, 8);
for (const g of removals) {
  assert.equal(g.id, "svc-front");
  assert.equal(
    allCare.filter((other) => other.variant === g.variant && other.id === g.id)
      .length,
    1,
  );
  assert.match(
    g.steps.at(-3),
    g.variant.startsWith("Ampera")
      ? /Knopf in der Mitte/
      : g.variant.startsWith("Agila")
        ? /Halteklammer zum Wischerarm/
        : /Entriegelungshebel/,
  );
  assert.equal(
    g.steps.join(" ").includes("acht Sekunden"),
    /^(Vectra|Signum)/.test(g.variant),
  );
  assert.match(g.steps.at(-2), /Montageanleitung/);
  assert.match(g.tools, /Schutztuch/);
}
const opBlades = allCare.filter((g) => g.id === "svc-op-clean-front");
assert.equal(opBlades.length, 30);
assert.equal(new Set(opBlades.map((g) => g.variant)).size, 30);
for (const g of opBlades) {
  const text = g.steps.join(" ");
  assert.equal(
    text.includes("acht Sekunden"),
    /^(Vectra|Signum)/.test(g.variant),
  );
  assert.equal(
    text.includes("einer Minute"),
    /^(Grandland|Combo|Frontera|Crossland X · 2019)/.test(g.variant),
  );
  assert.equal(
    text.includes("Wartungsposition"),
    g.variant.startsWith("Vivaro"),
  );
  assert.equal(
    text.includes("Kühlerfrostschutz"),
    /^(Vectra|Signum|GT)/.test(g.variant),
  );
  assert.match(g.tools, /Schutztuch/);
}
const rearCameras = allCare.filter((g) => g.id === "svc-op-camera");
assert.equal(rearCameras.length, 20);
assert.equal(new Set(rearCameras.map((g) => g.variant)).size, 20);
for (const camera of rearCameras) {
  assert.match(camera.tools, /Wasser.*Tuch/);
  assert.match(camera.steps.at(-3), /weder Dampf noch Hochdruck/);
  assert.equal(
    camera.steps[1].includes("Sports Tourer"),
    camera.variant.startsWith("Astra K"),
  );
  assert.equal(
    camera.steps.length === 6,
    /^(Combo|Movano|Vivaro)/.test(camera.variant),
  );
  assert.doesNotMatch(camera.variant, /Agila|Antara|Meriva|ADAM|KARL/);
}
const washerGuides = allCare.filter((g) => g.id === "svc-op-wash");
assert.equal(washerGuides.length, 26);
assert.equal(new Set(washerGuides.map((g) => g.variant)).size, 26);
for (const g of washerGuides) {
  const steps = g.steps.join(" ");
  assert.match(steps, /Motorkühlmittel/);
  assert.match(g.tools, /Frostschutz/);
  assert.equal(
    steps.includes("Isopropanol"),
    /^(Vivaro B|Movano B|Cascada)/.test(g.variant),
  );
  assert.equal(steps.includes("MAX"), g.variant === "Combo E · 2019.75");
  assert.equal(
    steps.includes("¾"),
    ["Antara · 2014.5", "Ampera · 2014"].includes(g.variant),
  );
}
const byJob = (brand, model, year, engine, id) =>
  profilesFor({ brand, model, year, engine })
    .flatMap((p) => p.guides)
    .find((g) => g.id === "svc-" + id);
for (const [model, year, job, page, control] of [
  ["Insignia", 2020, "oil", 112, "Lenkrad"],
  ["Zafira", 2014, "oil", 112, "Uplevel"],
  ["Adam", 2018, "oil", 89, "SET/CLR"],
  ["Mokka", 2016, "oil", 84, "Uplevel"],
  ["Meriva", 2011, "oil", 90, "Uplevel"],
  ["Combo", 2019, "due", 106, "CHECK"],
  ["Grandland", 2018, "due", 98, "CHECK"],
  ["Crossland", 2018, "due", 94, "Schraubenschlüssel"],
  ["Crossland", 2019, "due", 84, "linke Taste"],
  ["Vivaro", 2019, "due", 98, "Reststrecke"],
  ["Movano", 2017, "due", 96, "Reststrecke"],
  ["Movano", 2020, "due", 100, "Reststrecke"],
  ["Ampera", 2012, "oil", 78, "SELECT"],
  ["Ampera", 2014, "oil", 87, "SELECT"],
  ["Cascada", 2017, "oil", 92, "SET/CLR"],
  ["Karl", 2019, "oil", 69, "SET/CLR"],
]) {
  const item = byJob("Opel", model, String(year), "", job);
  assert(item.source.endsWith("#page=" + page), model);
  assert(item.steps.join(" ").includes(control), model);
  assert.match(item.steps.at(-1), /Nichts zurücksetzen/);
  assert.equal(
    byJob("Opel", model, String(year), "", job === "due" ? "oil" : "due"),
    undefined,
  );
}
assert.match(
  byJob("Opel", "Movano", "2020", "", "due").steps[1],
  /Keine Taste gedrückt halten/,
);
for (const [model, year, page, detail] of [
  ["Zafira", 2014, 252, "Feder"],
  ["Adam", 2018, 190, "Stoßfänger"],
  ["Meriva", 2011, 169, "neue Fassung"],
  ["Combo", 2019, 242, "Aussparung"],
  ["Ampera", 2012, 154, "linke Seite"],
  ["Ampera", 2014, 170, "linke Seite"],
  ["Antara", 2014, 177, "vier Schrauben"],
  ["Agila", 2011, 106, "Lampenträger"],
  ["Agila", 2012, 107, "Lampenträger"],
  ["Cascada", 2017, 214, "Stoßfänger"],
  ["Frontera", 2025, 161, "Aussparung"],
  ["Karl", 2019, 147, "beide Schrauben"],
]) {
  const lamp = byJob("Opel", model, String(year), "", "lamp");
  assert(lamp.source.endsWith("#page=" + page), model);
  assert(
    lamp.steps[0].includes("LED") && lamp.steps.join(" ").includes(detail),
    model,
  );
  assert.equal(
    lamp.tools.includes("Schraubendreher"),
    !["Ampera", "Agila"].includes(model),
  );
  assert.equal(lamp.title.includes("Fassung"), model === "Meriva");
}
for (const [model, year] of [
  ["Insignia", 2020],
  ["Grandland", 2018],
  ["Crossland", 2018],
  ["Crossland", 2019],
])
  assert.equal(byJob("Opel", model, String(year), "", "lamp"), undefined);
for (const [model, year, front, rear, word] of [
  ["Insignia", 2020, 259, 259, "Halteclip an"],
  ["Zafira", 2014, 243, 244, "Taste"],
  ["Adam", 2018, 181, 181, "Taste"],
  ["Meriva", 2011, 160, 160, "Taste"],
  ["Combo", 2019, 234, 234, "senkrecht"],
  ["Grandland", 2018, 224, 224, "senkrecht"],
  ["Vivaro", 2019, 186, 187, "Wartungsposition"],
  ["Crossland", 2018, 207, 208, "Taste"],
  ["Crossland", 2019, 191, 191, "senkrecht"],
  ["Frontera", 2025, 159, 160, "senkrecht"],
  ["Karl", 2019, 141, 141, "Entriegelungshebel"],
  ["Movano", 2017, 196, null, "zum Wischerarm"],
  ["Movano", 2020, 299, null, "zum Wischerarm"],
  ["Antara", 2014, 172, null, "Halteclip"],
]) {
  const get = (id) => byJob("Opel", model, String(year), "", id);
  const f = get("front"),
    r = get("rear");
  assert(
    f.source.endsWith("#page=" + front) && f.steps.join(" ").includes(word),
    model,
  );
  if (model === "Insignia") {
    assert(!f.title.includes("Taste") && !f.steps.join(" ").includes("Taste"));
    assert(r.steps.join(" ").includes("Country Tourer"));
  }
  if (rear)
    assert(
      r.source.endsWith("#page=" + rear) &&
        r.steps.join(" ").includes("nasser Scheibe"),
      model,
    );
  else assert.equal(r, undefined);
}
for (const [model, year] of [
  ["Mokka", 2016],
  ["Agila", 2011],
  ["Agila", 2012],
  ["Cascada", 2017],
])
  assert.equal(byJob("Opel", model, String(year), "", "rear"), undefined);
for (const [model, year, page, word] of [
  ["Zafira", 2014, 251, "Fahrtrichtung"],
  ["Adam", 2018, 190, "nach links"],
  ["Grandland", 2018, 229, "im Uhrzeigersinn heraus"],
  ["Vivaro", 2019, 190, "Clips"],
  ["Movano", 2017, 202, "Vierteldrehung"],
  ["Movano", 2020, 304, "Vierteldrehung"],
  ["Antara", 2014, 177, "Schraubendreher"],
  ["Cascada", 2017, 214, "nach links"],
  ["Crossland", 2018, 215, "nach links"],
  ["Karl", 2019, 146, "Fahrzeugfront"],
]) {
  const side = byJob("Opel", model, String(year), "", "repeater");
  assert(
    side.source.endsWith("#page=" + page) &&
      side.steps.join(" ").includes(word),
    model,
  );
  assert(
    side.steps[0].includes("Spiegelblinker") &&
      side.steps.at(-1).includes("teste den Blinker"),
  );
  if (model === "Adam") assert(side.steps[2].includes("Fassung nach links"));
  if (model === "Grandland")
    assert(side.steps[2].includes("gegen den Uhrzeigersinn"));
}
for (const [model, year] of [
  ["Mokka", 2016],
  ["Meriva", 2011],
  ["Insignia", 2020],
  ["Combo", 2019],
  ["Crossland", 2019],
  ["Ampera", 2014],
])
  assert.equal(byJob("Opel", model, String(year), "", "repeater"), undefined);
assert.match(
  byJob("Opel", "Vivaro", "2019", "", "stick").steps[0],
  /zehn Minuten/,
);
assert.match(
  byJob("Opel", "Adam", "2018", "", "stick").steps[0],
  /fünf Minuten/,
);
assert.match(
  byJob("Mercedes-Benz", "A-Klasse", "2016", "A180d", "beam").tools,
  /90°/,
);
assert.match(
  byJob("Mercedes-Benz", "E-Klasse", "2018", "E350d", "stick").steps[3],
  /drei Sekunden/,
);
assert.match(
  byJob("Volkswagen", "Sharan", "2013", "2.0 TDI", "intake").tools,
  /T27/,
);
assert.equal(
  byJob("Mercedes-Benz", "C-Klasse", "2012", "C 250 CDI", "cabin"),
  undefined,
);
assert.equal(
  byJob("Mercedes-Benz", "A-Klasse", "2016", "A180d 1.6", "stick"),
  undefined,
);

assert.match(
  byJob("Opel", "Movano", "2017", "Movano B", "stick").steps[0],
  /zehn Minuten/,
);
for (const year of ["2018", "2019"])
  assert.equal(
    byJob("Opel", "Crossland", year, "Crossland X", "front").steps.some((x) =>
      x.includes("senkrecht"),
    ),
    year === "2019",
  );
assert.equal(byJob("Opel", "Frontera", "2025", "Electric", "stick"), undefined);
assert.ok(byJob("Opel", "Frontera", "2025", "Electric", "inlet"));
for (const [model, front, back, mat, fuse] of [
  ["#1", 94, 95, 83, 254],
  ["#3", 91, 92, 81, 250],
]) {
  for (const [job, page] of Object.entries({ front, rear: back, mat, fuse })) {
    const item = byJob("Smart", model, "2026", model + " · 202602U01", job);
    assert(item.source.endsWith("#page=" + page));
    assert(
      item.source.includes(
        model === "#1" ? "SMART_HX1_1_de" : "smartHC11_1_de",
      ),
    );
  }
  assert.equal(
    Boolean(byJob("Smart", model, "2026", "", "round-key")),
    model === "#3",
  );
}
for (const [model, year, pages, invalid] of [
  ["GT", "2009", [21, 141, 148, 155, 156, 151], "2.0 CDTI"],
  ["Tigra", "2009", [25, 142, 150, 153, 169, 165], "Tigra A"],
  ["Vectra", "2007", [33, 252, 265, 281, 282, 276], "Vectra B"],
  ["Signum", "2007", [33, 249, 261, 277, 278, 272], "Vectra C"],
]) {
  const car = { brand: "Opel", model, year };
  const [p] = profilesFor(car);
  assert.deepEqual(
    p.guides.map((g) => g.id),
    ["svc-key", "svc-fuse", "svc-lamp", "svc-op-clean-front", "svc-front", "svc-stick"],
  );
  assert.deepEqual(
    p.guides.map((g) => Number(g.source.split("#page=")[1])),
    pages,
  );
  assert(p.guides.every((g) => g.source.startsWith("https://www.opel.at/")));
  const dip = p.guides.at(-1);
  assert.match(dip.steps[0], /mindestens fünf Minuten/);
  assert.equal(dip.steps.at(-1).includes("halbe Umdrehung"), model === "Tigra");
  assert.equal(dip.steps.some(s => s.includes("17780 J")), ["Vectra", "Signum"].includes(model));
  const engine = {GT:"Z20NHH", Tigra:"Z 13 DT", Vectra:"Z16XEP", Signum:"Z30DT"}[model];
  assert.equal(profilesFor({ ...car, engine }).length, 1);
  assert.equal(profilesFor({ ...car, engine: "Z99XYZ" }).length, 0);
  assert.equal(profilesFor({ ...car, variant: p.label, engine }).length, 1);
  assert.equal(profilesFor({ ...car, engine: "1.8 CDTI" }).length, 0);
  assert.equal(profilesFor({ ...car, engine: "4.0L" }).length, 0);
  assert.equal(profilesFor({ ...car, engine: "Z16XEP" }).length, Number(model === "Vectra"));
  assert.equal(profilesFor({ ...car, engine: "Z 30 DT", power: "Benzin" }).length, 0);
  for (const mismatch of [
    { engine: invalid },
    { power: "Elektro" },
    { engine: "MY 7.5" },
    { year: String(+year + 1) },
  ])
    assert.equal(profilesFor({ ...car, ...mismatch }).length, 0);
}
const hy = {
  brand: "Smart",
  model: "#5",
  year: "2026",
  engine: "HY11",
  power: "Elektro",
};
for (const [model, sourcePage] of [
  ["#1", 230],
  ["#3", 226],
  ["#5", 272],
]) {
  const [p] = profilesFor({
    brand: "Smart",
    model,
    year: "2026",
    power: "Elektro",
  });
  for (const id of ["svc-sm-wash", "svc-sm-level"]) {
    const found = p.guides.filter((g) => g.id === id);
    assert.equal(found.length, 1);
    const [g] = found;
    assert.ok(g.source.endsWith("#page=" + sourcePage));
    const steps = g.steps.join(" ");
    assert.match(steps, /vollständig abkühlen/);
    if (id === "svc-sm-level") {
      assert.match(steps, /MAX.*MIN.*Druckverschluss nicht/);
      assert.equal(steps.includes("Kühlmittelabbildung"), model === "#5");
    } else {
      assert.match(steps, /Mische keine verschiedenen/);
      assert.match(
        steps,
        model === "#5" ? /gerade nach oben/ : /Clip zur Seite/,
      );
    }
  }
}
const [hyProfile] = profilesFor(hy);
assert.equal(hyProfile.guides.length, 6);
for (const [job, page] of Object.entries({
  front: 109,
  rear: 110,
  mat: 97,
  fuse: 294,
  "sm-wash": 272,
  "sm-level": 272,
})) {
  const item = byJob("Smart", "#5", "2026", hyProfile.label, job);
  assert.equal(
    item.source,
    "https://cdn.manual.smart.com/smart_HY11_1_de.pdf#page=" + page,
  );
  assert(item.steps[0].includes("QAPSSP5220676") && item.tools);
}
for (const mismatch of [
  { power: "Hybrid" },
  { year: "2025" },
  { year: "2027" },
  { model: "#1" },
  { model: "#3" },
  ...["HC11", "HX1", "#3", "PHEV", "202602U01", "202502", "QAPSSP5220675"].map(
    (engine) => ({ engine }),
  ),
])
  assert.equal(profilesFor({ ...hy, ...mismatch }).length, 0);
assert.equal(brazil.length, 23);
assert.equal(byJob("Volkswagen", "Taos", "2024", "", "front"), undefined);
for (const [model, year, issue, pages] of [
  [
    "Gol",
    "2023",
    "23A.5B1.GOL.66",
    [191, 191, 57, 203, 215, 200, 219, 214, 67, 191, 253],
  ],
  [
    "Voyage",
    "2023",
    "23A.5B1.VOY.66",
    [192, 57, 205, 217, 203, 221, 216, 67, 193, 255],
  ],
  [
    "Saveiro",
    "2023",
    "23A.5B1.SAV.66",
    [207, 55, 221, 233, 218, 237, 232, 69, 208, 276],
  ],
  [
    "Virtus",
    "2024",
    "24B.5B1.VIR.66",
    [220, 69, 224, 239, 222, 243, 237, 82, 220, 279, 279, 279],
  ],
  [
    "Nivus",
    "2024",
    "24C.5B1.NIV.66",
    [215, 216, 67, 222, 237, 220, 241, 235, 80, 216, 275, 275, 275],
  ],
  [
    "Taos",
    "2024",
    "2GK012766AB",
    [218, 56, 223, 239, 243, 236, 68, 217, 283, 283, 283],
  ],
  [
    "Tera",
    "2026",
    "26A.5B1.TER.66",
    [176, 177, 64, 183, 196, 179, 200, 194, 76, 177, 232, 232, 232],
  ],
]) {
  const [p] = profilesFor({ brand: "Volkswagen", model, year, engine: issue });
  assert.deepEqual(
    p.guides.map((g) => Number(g.source.split("#page=")[1])),
    pages,
  );
  assert(
    p.guides.every((g) =>
      g.source.includes("/manual-" + model.toLowerCase() + "/"),
    ),
  );
}
const vwPlates = new Map([
  ["up! 2017", 224],
  ["up! 2020", 163],
  ["up! 2021", 160],
  ["Fox 2018", 191],
  ["Fox 2020", 174],
  ["Gol 2023", 200],
  ["Saveiro 2023", 218],
  ["Voyage 2023", 203],
  ["Amarok 2025", 187],
  ["Amarok 2026", 191],
  ["CC 2016", 418],
  ["Nivus 2024", 220],
  ["Virtus 2024", 222],
  ["Tera 2026", 179],
]);
const opticsPages = new Map(
  Object.entries({
    "T-Cross 2020": 236,
    "T-Cross 2021": 248,
    "T-Cross 2023": 311,
    "Amarok 2025": 249,
    "Amarok 2026": 253,
    "Fox 2018": 136,
    "Fox 2020": 117,
    "Jetta 2023": 280,
    "Jetta 2024": 291,
    "Nivus 2024": 275,
    "Taos 2024": 283,
    "Tera 2026": 232,
    "Virtus 2024": 279,
  }),
);
for (const p of brazil) {
  const opticsPage = opticsPages.get(p.model + " " + p.from);
  const cam = p.guides.find((g) => g.id === "svc-vw-camera");
  const park = p.guides.find((g) => g.id === "svc-sensors");
  const fox = p.model === "Fox";
  assert.equal(Boolean(cam), Boolean(opticsPage), p.label);
  assert.equal(Boolean(park), Boolean(opticsPage) && !fox, p.label);
  if (cam) {
    assert(cam.source.endsWith("#page=" + opticsPage));
    assert.match(cam.tools, fox ? /Alkoholbasis/ : /lösemittelfreier/);
    assert.equal(cam.steps.join(" ").includes("Alkoholbasis"), fox);
    assert.match(cam.steps.join(" "), /frei zugängliche Linse/);
  }
  if (park) {
    assert.equal(park.source, cam.source);
    assert.match(
      park.steps.join(" "),
      /Ultraschallsensoren.*Radar.*lösemittelfreien/,
    );
  }
  const lamps = p.guides.filter((g) => g.id === "svc-lamp");
  const target = vwPlates.get(p.model + " " + p.from);
  assert.equal(lamps.length, target ? 1 : 0);
  if (target) {
    const [lamp] = lamps;
    assert(lamp.source.endsWith("#page=" + target));
    assert.match(lamp.steps[2], /LED/);
    if (p.model === "CC" || p.model === "Amarok") {
      assert.match(lamp.steps[4], p.model === "CC" ? /Schrauben/ : /Kerbe/);
      assert.match(lamp.steps[5], /Entriegle den Stecker/);
      assert.match(
        lamp.steps.at(-2),
        p.model === "CC" ? /beiden Schrauben/ : /einrastet/,
      );
    } else if (["Nivus", "Virtus", "Tera"].includes(p.model)) {
      assert.match(lamp.steps[4], /Rastnase/);
      assert.match(
        lamp.steps[5],
        p.model === "Tera" ? /Steckerverriegelung/ : /nach links/,
      );
      assert.match(
        lamp.steps[6],
        p.model === "Tera" ? /Kabelstecker/ : /Pfeil A/,
      );
    } else {
      const spring = lamp.steps.find((s) => s.includes("Feder"));
      if (["Saveiro", "Voyage"].includes(p.model))
        assert.equal(spring, undefined);
      else assert.match(spring, p.model === "Fox" ? /links/ : /rechts/);
      assert.match(
        lamp.steps[4],
        ["Saveiro", "Voyage"].includes(p.model)
          ? /Pfeilrichtung/
          : p.model === "Fox"
            ? /rechts/
            : /links/,
      );
      assert.match(
        lamp.steps.at(-2),
        ["Saveiro", "Fox"].includes(p.model) ? /zuerst rechts/ : /zuerst links/,
      );
    }
  }
  const clean = p.guides.filter((g) => g.id === "svc-vw-clean-front");
  assert.equal(clean.length, 1);
  const aero = ["Saveiro", "Voyage", "Gol"].includes(p.model);
  const single = p.model === "Taos" || (p.model === "Jetta" && p.from >= 2023);
  assert.equal(
    clean[0].tools.includes("Schwamm"),
    !aero && !["Fox", "up!"].includes(p.model),
  );
  assert.match(
    clean[0].steps[2],
    aero ? /Aerowischer/ : single ? /beide Vordertüren/ : /kurz nach unten/,
  );
  assert.match(clean[0].steps[6], /beide Arme/);
  const cowls = p.guides.filter((g) => g.id === "svc-inlet");
  assert.equal(cowls.length, 1);
  const [cowl] = cowls;
  assert.match(cowl.steps[0], /brasilianische Ausführung/);
  assert.match(cowl.tools, /Staubsauger/);
  assert.match(cowl.steps[2], /nicht an/);
  assert.match(cowl.steps.at(-1), /keinen Hochdruckreiniger/);
  assert.equal(
    cowl.source.split("#")[0],
    p.guides.find((g) => g.id === "svc-vw-dip").source.split("#")[0],
  );
  const windows = p.guides.filter((g) => g.id === "svc-vw-window");
  assert.equal(windows.length, Number(p.model !== "up!"));
  if (windows.length) {
    const [reset] = windows;
    const one = ["Fox", "Gol", "Voyage", "Saveiro"].includes(p.model);
    const two =
      (p.model === "Jetta" && p.from === 2017) ||
      (p.model === "CC" && p.from === 2016);
    assert.match(reset.steps[2], /Einklemmschutz/);
    assert.equal(reset.steps[3].includes("Zündung"), !one);
    assert.match(
      reset.steps[4],
      one
        ? /mindestens 1 Sekunde/
        : two
          ? /länger als 2 Sekunden/
          : /einige Sekunden/,
    );
    assert.match(reset.steps[5], /erneut nach oben/);
  }
  const wash = p.guides.filter((g) => g.id === "svc-vw-wash");
  assert.equal(wash.length, 1);
  const text = wash[0].steps.join(" ");
  assert.match(text, /brasilianische Ausführung/);
  assert.match(text, /Motorkühlmittel/);
  assert.equal(
    text.includes("destilliertes"),
    ["Amarok", "CC", "Jetta", "Taos"].includes(p.model),
  );
  const alcohol =
    p.model === "Taos" || (p.model === "Jetta" && p.from === 2024);
  assert.equal(text.includes("Alkoholbasis"), alcohol);
  assert.equal(wash[0].tools.includes("Alkoholbasis"), alcohol);
  const levels = p.guides.filter((g) => g.id === "svc-vw-level");
  assert.equal(levels.length, 1);
  const [level] = levels;
  assert.match(level.steps[1], /Sichtprüfung/);
  assert.match(level.steps[2], /Umgebungstemperatur/);
  assert.match(level.steps[4], /Deckel bleibt zu/);
  assert.match(level.steps[5], /nicht starten/);
  assert.match(level.tools, /Taschenlampe/);
  assert(
    !level.steps.some((step) =>
      /Deckel abnehmen|nachfüllen|aufschrauben/.test(step),
    ),
  );
  const dip = p.guides.find((g) => g.id === "svc-vw-dip");
  assert.equal(level.source.split("#")[0], dip.source.split("#")[0]);
  assert.notEqual(level.source, dip.source);
  const five =
    ["Amarok", "Taos"].includes(p.model) ||
    (p.model === "Jetta" && p.from >= 2023);
  assert.match(
    dip.steps[1],
    five ? /mindestens fünf Minuten/ : /einige Minuten/,
  );
  assert.equal(
    dip.steps[5].includes("D ="),
    p.model === "Jetta" && p.from <= 2018,
  );
  assert.equal(dip.steps[5].includes("B = normal"), five);
  assert.match(dip.steps[1], /passendem Motor mit Messstab/);
  assert.equal(p.from, p.to);
  assert(
    p.guides.every(
      (g) =>
        g.steps[0].includes("brasilianische") &&
        g.source.startsWith("https://www.vw.com.br/idhub/"),
    ),
  );
  assert.equal(
    p.guides.some((g) => g.id === "svc-rear"),
    ["T-Cross", "Nivus", "Taos", "Tera", "Gol"].includes(p.model),
  );
  assert.equal(
    p.guides.some((g) => g.id === "svc-fuse"),
    [
      "T-Cross",
      "up!",
      "Fox",
      "Nivus",
      "Taos",
      "Tera",
      "Gol",
      "Saveiro",
      "Virtus",
      "Voyage",
    ].includes(p.model),
  );
  assert(
    p.guides
      .filter((g) => g.id === "svc-key")
      .every((g) => g.title.includes("VW-Service")),
  );
}
assert.equal(byJob("Volkswagen", "Jetta", "2024", "GLI", "front"), undefined);
assert(byJob("Volkswagen", "T-Cross", "2023", "23A.5B1.TCR.66", "front"));
for (const [model, year, engine, power] of [
  ["iX2", "2024", "X2 U10", ""],
  ["iX3", "2021", "G08", "Diesel"],
  ["i5", "2023", "G61 Touring", ""],
  ["2er", "2024", "F45", ""],
  ["M2", "2023", "G87", "Diesel"],
  ["4er", "2020", "Gran Coupé", ""],
  ["i4", "2021", "G26 06/2022", ""],
  ["iX", "2022", "I01", ""],
  ["X2", "2024", "U10", "Elektro"],
])
  assert.equal(
    profilesFor({ brand: "BMW", model, year, engine, power }).length,
    0,
    model,
  );
assert.equal(byJob("BMW", "iX", "2022", "I20", "front"), undefined);
for (const [model, year, engine, polarity] of [
  ["iX2", "2024", "U10", "unten"],
  ["i4", "2021", "G26 Gran Coupé", "oben"],
  ["Z4", "2020", "G29 Roadster", "oben"],
  ["2er", "2024", "F44 Gran Coupé", "oben"],
]) {
  assert(
    byJob("BMW", model, year, engine, "key")
      .steps.join(" ")
      .includes("Plus nach " + polarity),
  );
}
const bmwPages = allCare.filter(
  (g) =>
    g.source.includes("kfz-handbuch.de/bmw/") &&
    / · (?:[24]er|i[3457]|i?X[2467M]?|iX[13]|Z4|M2) · /.test(g.variant || ""),
);
assert.equal(bmwPages.length, 88);
const lenses = bmwPages.filter((g) => g.id === "svc-bm-lens");
assert.equal(lenses.length, 16);
assert.equal(new Set(lenses.map((g) => g.variant.split(" · ")[1])).size, 16);
for (const g of lenses) {
  assert.doesNotMatch(g.variant, / · i5 · /);
  assert.match(g.tools, /Glasreiniger/);
  assert.match(g.steps.join(" "), /Keine Sensoren oder Laserscanner/);
}
const bmwWash = bmwPages.filter((g) => g.id === "svc-bm-wash");
assert.equal(bmwWash.length, 17);
assert.equal(new Set(bmwWash.map((g) => g.variant.split(" · ")[1])).size, 17);
for (const g of bmwWash) {
  const model = g.variant.split(" · ")[1];
  const two = ["i5", "i7", "iX", "iX1", "iX2", "X2", "XM", "M2"].includes(
    model,
  );
  assert.match(g.steps[3], two ? /2 Liter/ : /1 Liter/);
  const steps = g.steps.join(" ");
  assert.equal(steps.includes("BMW-Emblem"), model === "iX");
  assert.equal(
    steps.includes("Öffne und sichere die Frontklappe"),
    model !== "iX",
  );
  assert.equal(steps.includes("mit geschlossenem Deckel"), model === "i7");
}
for (const g of bmwPages) assert.match(g.source, /\?p=\d+$/);
const audiRows = allCare.filter(
  (g) =>
    g.variant?.endsWith(" · en-GB") && g.source.includes("manualesaudi.com/"),
);
assert.equal(audiRows.length, 93);
const cleanFront = audiRows.filter((g) => g.id === "svc-au-clean-front");
assert.equal(cleanFront.length, 16);
assert.equal(new Set(cleanFront.map((g) => g.variant)).size, 16);
for (const g of cleanFront) {
  const front = audiRows.find(
    (x) => x.variant === g.variant && x.id === "svc-front",
  );
  assert.equal(g.steps[1], front.steps[0]);
  assert.match(g.tools, /Glasreiniger/);
  assert.match(g.steps[2], /Servicestellung/);
  if (/^(TT|R8|Q2)/.test(g.variant))
    assert.equal(g.steps[5], front.steps.at(-1));
  else assert.match(g.steps[5], /selben Menü/);
}
const audiWindows = audiRows.filter((g) => g.id === "svc-au-window");
assert.equal(audiWindows.length, 16);
assert.equal(new Set(audiWindows.map((g) => g.source)).size, 16);
for (const g of audiWindows) {
  const due = audiRows.find(
    (x) => x.variant === g.variant && x.id === "svc-due",
  );
  assert.equal(
    new URL(g.source).pathname.split("/").slice(0, -1).join("/"),
    new URL(due.source).pathname.split("/").slice(0, -1).join("/"),
  );
  const failure =
    /^(A5 · 201[67]|TT Coupé · 2017|TT Roadster · 2016|Q2 ·)/.test(g.variant);
  assert.equal(g.steps[0].includes("Batterietrennung"), !failure);
  assert.match(g.steps[1], /Einklemmschutz/);
  assert.match(g.steps[3], /mindestens 1 Sekunde/);
  if (g.variant.startsWith("Q2")) assert(g.source.endsWith("#page=49"));
}
assert.equal(new Set(audiRows.map((g) => g.variant)).size, 16);
assert(
  audiRows.every((g) =>
    /\/en_GB\/(ba|onboard)\/.*\.htm$|\.pdf#page=\d+$/.test(g.source),
  ),
);
for (const [model, year, engine] of [
  ["TT", "2016", "Coupé"],
  ["TT", "2017", "Roadster"],
  ["R8", "2015", "Spyder"],
  ["RS 6", "2015", "TDI"],
  ["A7", "2010", "A8"],
  ["A5", "2014", "2017"],
]) {
  assert.equal(profilesFor({ brand: "Audi", model, year, engine }).length, 0);
}
assert.equal(
  profilesFor({ brand: "Audi", model: "A5", year: "2014", engine: "Cabriolet" })
    .length,
  1,
);
assert(
  byJob("Audi", "TT", "2014", "Coupé", "key").steps.join(" ").includes("Kappe"),
);
assert(
  byJob("Audi", "TT", "2017", "Coupé", "key")
    .steps.join(" ")
    .includes("Notschlüssel"),
);
assert(
  byJob("Audi", "Q2", "2016", "", "key")
    .steps.join(" ")
    .includes("Plus nach oben"),
);
const p911 = (engine = "", power = "Benzin", year = "2010") =>
  profilesFor({ brand: "Porsche", model: "911", year, engine, power });
assert.equal(p911().length, 10);
assert.equal(p911("3,6").length, 5);
assert.equal(p911("Targa 4S 3.8").length, 1);
assert.equal(p911("Carrera Cabriolet").length, 1);
for (const invalid of [
  "Turbo",
  "GT3",
  "997.1",
  "EU",
  "Carrera 4 3.8",
  "Targa 4 Coupé",
  "Carrera 4S 3.6",
  "991",
  "GTS",
  "X999",
])
  assert.equal(p911(invalid).length, 0);
assert.equal(p911("", "Diesel").length, 0);
for (const p of p911()) {
  assert.deepEqual(
    p911(p.label).map((x) => x.label),
    [p.label],
  );
  assert.deepEqual(
    p.guides.map((g) => Number(g.source.split("#page=")[1])),
    [268, 261, 279, 222, 135, 28, 155, 278, 225],
  );
  assert.ok(p.guides.every((g) => g.steps[0].includes("WKD 997 021 10")));
  assert.match(p.guides[0].tools, /CR2032/);
  assert.match(p.guides[2].tools, /C5W/);
  assert.match(p.guides[4].steps.join(" "), /INFO.*Service/);
  const win = p.guides[5].steps.join(" ");
  assert.match(win, /10 Sekunden/);
  assert.equal(win.includes("Schalter C"), p.label.includes("Cabriolet"));
  assert.match(p.guides[6].steps.join(" "), /60 °C.*OIL.*Minimum/);
  assert.match(p.guides[7].tools, /WY5W/);
  assert.match(
    p.guides[7].steps.join(" "),
    /Hochspannung.*Haltefeder.*Bajonett.*Nasen A.*Feder B/,
  );
  assert.match(
    p.guides[8].steps.join(" "),
    /Regensensor.*auftauen.*fest.*Wachsreste.*freier Sicht/,
  );
}
const fortwo = (year, engine = "", power = "") =>
  profilesFor({
    brand: "Smart",
    model: "fortwo",
    year: String(year),
    engine,
    power,
  });
for (const equipment of ["mit Subwoofer", "sub-woofer", "caisson de basses"]) {
  const [car] = fortwo(2016, equipment);
  assert.deepEqual(car.guides, fortwo(2016)[0].guides.filter(g => g.id !== "svc-stick"));
}
assert(fortwo(2016, "ohne Subwoofer")[0].guides.some(g => g.id === "svc-stick"));
for (let year = 2009; year <= 2018; year++) {
  const profiles = fortwo(year);
  const bodies = year === 2016 ? 1 : 2;
  assert.equal(
    profiles.length,
    bodies * (year >= 2013 && year <= 2015 ? 2 : 1),
  );
  for (const p of profiles) {
    const body = p.label.split(" · ")[1];
    const cabrio = body === "Cabrio";
    assert.equal(
      p.guides.length,
      (year === 2016 ? 4 : cabrio ? 4 : 5) +
        (year <= 2015 ? 4 : 1) +
        Number(year <= 2016) + Number(year <= 2016 && p.fuel === "Benzin"),
    );
    const room = p.guides.find(
      (g) => g.id === (year <= 2015 ? "svc-ft-room451" : "svc-ft-room453"),
    );
    const oil = p.guides.filter((g) => g.id === "svc-stick");
    assert.equal(oil.length, Number(year <= 2016 && p.fuel === "Benzin"));
    if (year === 2016) {
      const [job] = oil;
      assert(job.source.endsWith("2016/owners_manual.pdf#page=151"));
      const text = job.steps.join(" ");
      assert.match(text, /ohne Subwoofer.*5 Minuten.*30 Minuten.*von Hand.*MIN und MAX.*Abgase/);
      assert.doesNotMatch(text, /eine Minute|Laschen|18V273/);
      assert(!job.tools.includes("Deckelschraube"));
    } else if (oil.length) {
      const [job] = oil;
      assert(job.source.endsWith(year + "/owners_manual.pdf#page=" + [113,109,121,119,119,119,119][year-2009]));
      const text = job.steps.join(" ");
      assert.equal(text.includes("18V273"), year === 2009);
      assert.match(text, /fünf Minuten.*vollständig abgekühlt.*Gepäckraumboden.*eine Minute.*beiden Seiten.*Laschen/);
      assert.match(job.tools, /Deckelschraube/);
    }
    const wash = p.guides.find((g) => g.id === "svc-ft-wash");
    const washPage =
      p.fuel === "Elektro"
        ? { 2013: 122, 2014: 128, 2015: 128 }[year]
        : [118, 114, 126, 124, 125, 125, 125, 155][year - 2009];
    assert.equal(Boolean(wash), Boolean(washPage));
    if (wash) {
      assert(wash.source.endsWith("#page=" + washPage));
      assert.match(wash.steps[1], /entzündlich/);
      assert.match(wash.tools, /Mischbehälter/);
      assert.equal(wash.steps.join(" ").includes("SummerFit"), year === 2016);
      assert.equal(wash.steps.join(" ").includes("Fahrerseite"), year <= 2015);
      assert.match(wash.steps.at(-1), /nicht fahren/);
    }
    const clean = p.guides.find((g) => g.id === "svc-ft-clean-front");
    assert.equal(Boolean(clean), year <= 2015);
    if (clean) {
      const ev = p.fuel === "Elektro";
      const due = p.guides.find((g) => g.id === "svc-due");
      const duePage = ev
        ? [91, 95, 95][year - 2013]
        : [94, 90, 93, 93, 92, 92, 92][year - 2009];
      assert(due.source.endsWith("#page=" + duePage));
      assert.match(due.steps[1], ev ? /Minuszeichen/ : /Motorstart/);
      assert.equal(
        clean.source,
        p.guides.find((g) => g.id === "svc-front").source,
      );
      assert.match(
        clean.steps.join(" "),
        /Schlüssel ab.*Schwamm.*Gummieinsatz.*freier Sicht/,
      );
    }
    const side = p.guides.find((g) => g.id === "svc-ft-side");
    const [roomPage, sidePage] =
      p.fuel === "Elektro"
        ? {
            2013: [180, 178],
            2014: [187, 185],
            2015: [187, 185],
            2017: [164],
            2018: [175],
          }[year]
        : {
            2009: [176, 174],
            2010: [172, 170],
            2011: [188, 186],
            2012: [186, 184],
            2013: [186, 184],
            2014: [186, 184],
            2015: [186, 184],
            2016: [76],
          }[year];
    assert(room.source.endsWith("#page=" + roomPage));
    assert.match(room.tools, year <= 2015 ? /12 V \/ 10 W/ : /W5W/);
    assert.equal(
      room.steps.some((s) => s.includes("Beifahrerseite")),
      year <= 2015,
    );
    assert.equal(Boolean(side), year <= 2015);
    if (side) {
      assert(side.source.endsWith("#page=" + sidePage));
      assert.match(side.tools, /WY5W/);
      assert.equal(
        side.steps.some((s) => s.includes("schließe die Tür")),
        year >= 2011,
      );
      assert.match(side.steps.at(-2), /verriegele die Serviceklappe/);
    }
    const lamp = p.guides.find((g) => g.id === "svc-lamp");
    assert.equal(Boolean(lamp), year !== 2016);
    if (lamp) {
      const bulb = year < 2016 ? "C5W" : "W5W";
      assert(
        lamp.tools.includes(bulb) &&
          lamp.steps.some((step) => step.includes(bulb)),
      );
      assert.equal(
        lamp.steps.some((step) => step.includes("Verbrennungsgefahr")),
        p.fuel === "Benzin",
      );
    }
    assert.equal(
      p.guides.some((g) => g.id === "svc-rear"),
      !cabrio,
    );
    assert.deepEqual(
      fortwo(year, body, p.fuel).map((x) => x.label),
      [p.label],
    );
    assert(
      p.guides.every(
        (g) =>
          g.source.includes("/manuals/" + year + "/") &&
          g.steps[0].includes("US-" + body),
      ),
    );
    assert.equal(fortwo(year, "", p.fuel).length, bodies);
  }
}
for (const [year, engine] of [
  [2014, "453"],
  [2016, "cabrio"],
  [2016, "1.0L"],
  [2016, "132.910"],
  [2014, "Coupé Cabrio"],
  [2015, "convertible diesel"],
  [2017, "EQ"],
  [2015, "EU"],
  [2016, "electric"],
  [2017, "petrol"],
  [2018, "forfour"],
  [2013, "CDI"],
  [2015, "1.0 turbo"],
  [2014, "0.9L"],
])
  assert.equal(fortwo(year, engine).length, 0);
assert.equal(
  fortwo(2015, "electric")[0]
    .guides.find((g) => g.id === "svc-fuse")
    .source.split("#page=")[1],
  "210",
);
assert.equal(
  fortwo(2015, "petrol")[0]
    .guides.find((g) => g.id === "svc-fuse")
    .source.split("#page=")[1],
  "209",
);
for (const year of ["2005", "2006", "2008", "2009", "2010"]) {
  const profiles = profilesFor({
    brand: "BMW",
    model: "3er",
    year,
    engine: "",
  });
  const early = Number(year) <= 2006;
  if (early) assert.equal(profiles.length, 4);
  for (const p of profiles) {
    const jobs = p.guides.filter((g) => g.steps[0].includes("01 40 0 159 215"));
    assert.deepEqual(
      jobs.map((g) => g.source.split("#page=")[1]),
      early ? ["191", "55", "191", "191"] : [],
    );
    if (early) {
      assert.match(jobs[0].tools, /WY5W-ST/);
      assert.match(jobs[0].steps.join(" "), /Vorderkante zum Fahrzeugheck/);
      assert.match(jobs[1].steps.join(" "), /6 Liter.*Position 3/);
      assert.equal(jobs[2].id, "svc-e90-reverse");
      assert.match(jobs[2].tools, /P21W/);
      assert.equal(jobs[3].id, "svc-e90-fog");
      assert.match(jobs[3].tools, /^H21W/);
      assert.equal(jobs[3].steps[3], jobs[2].steps[3]);
      assert.match(jobs[3].steps[2], /Position 6.*H21W.*Position 4.*P21W/);
      assert.match(jobs[3].steps[4], /H21W/);
      assert.match(jobs[3].steps[5], /Abblendlicht/);
      assert.match(
        jobs[2].steps.join(" "),
        /Position 4.*Position 6.*H21W.*hörbar/,
      );
    }
  }
}
for (const year of ["2008", "2009", "2013"]) {
  const profiles = profilesFor({
    brand: "Audi",
    model: "A4",
    year,
    engine: "",
  });
  const early = year === "2008";
  const matching = profiles.filter((p) =>
    p.guides.some((g) => g.id === "svc-au-wash"),
  );
  assert.equal(matching.length, early ? 5 : 0);
  for (const p of matching) {
    assert.match(p.label, /^A4 B8 8K2 .*kW$/);
    const jobs = p.guides.filter((g) => g.steps[0].includes("09/2007"));
    assert.deepEqual(
      jobs.map((g) => g.source.split("#page=")[1]),
      ["57", "70", "269", "316", "316"],
    );
    assert.match(
      jobs[0].steps.join(" "),
      /Batterietrennung.*mindestens 1 Sekunde/,
    );
    assert.match(jobs[1].steps.join(" "), /CAR.*Servicestellung.*Glasreiniger/);
    assert.match(jobs[2].steps.join(" "), /Kühlerfrostschutz.*Abb. 260/);
    assert.equal(jobs[3].id, "svc-a4-reverse");
    assert.equal(jobs[4].id, "svc-a4-fog");
    assert.match(jobs[3].tools, /^W16W/);
    assert.match(jobs[4].tools, /^H21W/);
    assert.match(jobs[3].steps[4], /W16W.*ohne zu drehen/);
    assert.match(jobs[4].steps[4], /H21W.*nach links.*nach rechts/);
  }
}
assert.deepEqual(handbook, { "Mercedes-Benz": 334, Audi: 55, BMW: 40 });
assert.deepEqual(expansion, {
  Audi: 101,
  Porsche: 90,
  Smart: 58,
  BMW: 96,
  "Mercedes-Benz": 37,
  Opel: 306,
  Volkswagen: 268,
});
for (const [brand, model, year, engine] of [
  ["Volkswagen", "Polo", "2012", "Polo VI"],
  ["Volkswagen", "Tiguan", "2018", "Allspace"],
  ["Volkswagen", "Caddy", "2018", "2.0 TDI Maxi"],
  ["Mercedes-Benz", "GLA", "2016", "H247"],
  ["Mercedes-Benz", "CLA", "2016", "Shooting Brake"],
  ["Opel", "Ampera", "2014", "Ampera-e"],
  ["Opel", "Agila", "2011", "Agila A"],
  ["Opel", "Movano", "2020", "Movano C"],
  ["Opel", "Movano", "2020", "Electric"],
  ["Opel", "Frontera", "2025", "Frontera B"],
  ["Opel", "Grandland", "2018", "Grandland B"],
  ["Smart", "#3", "2026", "202502U01"],
  ["Smart", "#3", "2026", "Smart #1"],
  ["Smart", "#1", "2026", "HC11"],
  ["Smart", "#3", "2026", "PHEV"],
  ["Volkswagen", "T-Cross", "2023", "EU"],
  ["Volkswagen", "Fox", "2018", "CrossFox"],
  ["Volkswagen", "Gol", "2023", "Golf"],
  ["Volkswagen", "Gol", "2023", "Last Edition"],
  ["Volkswagen", "Nivus", "2024", "Taigo"],
  ["Volkswagen", "Taos", "2024", "USA"],
  ["Volkswagen", "Virtus", "2024", "24A.5B1.VIR.66"],
  ["Volkswagen", "Voyage", "2023", "MY2022"],
  ["Volkswagen", "Tera", "2026", "Diesel"],
  ["Volkswagen", "Saveiro", "2023", "EU"],
  ["Volkswagen", "Amarok", "2025", "Amarok II"],
  ["Volkswagen", "Jetta", "2024", "1.4 TSI"],
  ["Volkswagen", "up!", "2021", "e-up!"],
  ["Volkswagen", "T-Cross", "2023", "21C.5B1.TCR.66"],
  ["BMW", "X1", "2022", "F48"],
  ["Audi", "Q5", "2018", "8R"],
])
  assert.equal(profilesFor({ brand, model, year, engine }).length, 0, engine);

assert.deepEqual(extended, {
  "Golf VI 5K1": 9,
  "Golf VIII CD1": 3,
  "Passat B7 362": 8,
  "A6 C7 4G2": 10,
  F30: 12,
  F10: 6,
  W176: 22,
  W205: 20,
  W213: 16,
});
assert.deepEqual(counts, {
  "svc-stick": 5,
  "svc-mat": 5,
  "svc-inlet": 5,
  "svc-sensors": 5,
  "svc-cabin": 40,
  "svc-intake": 14,
  "svc-b8-key": 6,
  "svc-b8-tsi-air": 2,
  "svc-b8-plugs": 2,
  "svc-b8-visual": 6,
  "svc-b8-dip": 6,
  "svc-key": 33,
  "svc-front": 39,
  "svc-lamp": 7,
  "svc-beam": 3,
  "svc-high": 6,
  "svc-due": 39,
  "svc-fuse": 39,
  "svc-rear": 22,
  "svc-coolant": 36,
});
assert.equal(
  new Set(allCare.filter((g) => g.id.startsWith("svc-")).map((g) => g.variant))
    .size,
  234,
);
const golf = { brand: "Volkswagen", model: "Golf", year: "2014" };
assert.equal(profilesFor(golf).length, 8);
assert.equal(profilesFor({ ...golf, engine: "5G1 1,6 TDI 110 kW" }).length, 0);
assert.equal(profilesFor({ ...golf, engine: "Variant 2.0 TDI" }).length, 1);
assert(
  !careFor({ brand: "Mercedes-Benz" }, "", [
    { illustration: "wash-fill" },
  ]).some((g) => g.id === "washer"),
);
for (const [brand, model, year, engine, code] of [
  ["Mercedes-Benz", "C-Klasse", "2015", "C 250 BlueTEC 4MATIC", "W205"],
  ["Mercedes-Benz", "A-Klasse", "2008", "A 200 Turbo", "W169"],
  ["Mercedes-Benz", "A-Klasse", "2016", "A180d", "W176"],
  ["BMW", "3er", "2005", "325i 160 kW", "E90"],
  ["Audi", "A4", "2008", "2.7 TDI", "8K2"],
  ["Volkswagen", "Polo", "2011", "1.2 TDI", "6R1"],
  ["Volkswagen", "Golf", "2010", "Golf 6 1.4 TSI", "5K1"],
  ["Volkswagen", "Golf", "2022", "Golf 8 2.0 TDI", "CD1"],
  ["Volkswagen", "Passat", "2012", "B7 1.6 TDI", "362"],
  ["Mercedes-Benz", "C-Klasse", "2016", "W205 C200", "W205"],
  ["Mercedes-Benz", "E-Klasse", "2017", "E220d", "W213"],
  ["Volkswagen", "Passat", "2016", "Variant 1,4 TSI", "3G5"],
  ["Audi", "A4", "2013", "Avant 2.0 TDI 177 PS", "8K5"],
  ["Audi", "A3", "2016", "Sportback 1.4 TFSI", "8VA"],
  ["BMW", "1er", "2008", "118d", "E87"],
  ["BMW", "3er", "2009", "320 i", "E90"],
  ["BMW", "5er", "2004", "530i", "E60"],
  ["Mercedes-Benz", "A-Klasse", "2009", "A180 CDI", "W169"],
  ["Mercedes-Benz", "C-Klasse", "2012", "C 200 CDI", "204.001"],
  ["Mercedes-Benz", "E-Klasse", "2012", "E250 CDI 4MATIC", "212.082"],
]) {
  const hits = profilesFor({ brand, model, year, engine });
  assert.equal(hits.length, 1, engine);
  assert(hits[0].label.includes(code));
}
assert.equal(
  profilesFor({ ...golf, engine: "Variant 2.0 TDI", power: "Benzin" }).length,
  0,
);
for (const engine of [
  "Golf 6",
  "Golf VIII",
  "Variant 1.6 TSI",
  "5G1 2.0 TDI 90 kW",
  "5G1 Variant",
])
  assert.equal(profilesFor({ ...golf, engine }).length, 0, engine);
assert.equal(
  profilesFor({ brand: "BMW", model: "3er", year: "2009", engine: "F30 320d" })
    .length,
  0,
);
assert.equal(
  profilesFor({
    brand: "Audi",
    model: "A4",
    year: "2013",
    engine: "B9 2.0 TDI",
  }).length,
  0,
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
