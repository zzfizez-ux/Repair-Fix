import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const { models, jobs, labels, books, editionModels } = read(
  "redaktion/index.json",
);
const guides = read("app/example.json"),
  editions = read("app/editions.json");
const rows = new Map(),
  ids = new Set(),
  hashes = new Set(editions.map((e) => e.digest)),
  checks = new Set();
for (const [family, list] of Object.entries(models))
  for (const model of list) {
    assert(!rows.has(model), model);
    rows.set(model, { family, live: [], todo: [], proof: [] });
  }
function row(name) {
  assert(rows.has(name), name);
  return rows.get(name);
}
const code = (f) => f.variant.split(" ")[0];
const known = new Set();
const overlaps = new Set();
const crosswalk = {
  "front-slider": "scheibenwischer-vorne",
  "twin-lug": "scheibenwischer-hinten",
  "rear-two-clips": "scheibenwischer-hinten",
  "h7-low": "scheinwerferlampen",
};
for (const g of guides)
  for (const f of [g, ...g.guide_fitments.filter((x) => x.approved)]) {
    if (!g.published) continue;
    const edition = editions.find((e) => e.source === f.source.split("#")[0]);
    assert(edition && edition.model === f.model && code(edition) === code(f));
    row(editionModels[code(f)]).live.push(
      "[" +
        g.title +
        " · " +
        edition.variant.split(" · ")[1] +
        "](" +
        f.source +
        ")",
    );
    if (crosswalk[g.illustration])
      overlaps.add(editionModels[code(f)] + "|" + crosswalk[g.illustration]);
    known.add(g.illustration + "|" + code(f) + "|" + f.year_start);
  }
const anchors = {
  "key-tray": ["CR 2032", "battery compartment", "emergency key"],
  "stud-mat": ["Press studs", "holders", "floor mat"],
  "air-inlet": ["bonnet", "windscreen", "snow or leaves"],
  "twin-lug": ["both tabs", "rear window", "Unclip"],
};
const pdfDir = process.env.MB_PDF_DIR;
for (const b of books) {
  assert.match(b.digest, /^[0-9a-f]{64}$/);
  assert(!hashes.has(b.digest), b.source);
  hashes.add(b.digest);
  const file = join(pdfDir || ".", new URL(b.source).pathname.split("/").pop());
  if (pdfDir)
    assert.equal(
      createHash("sha256").update(readFileSync(file)).digest("hex"),
      b.digest,
    );
  for (const [id, p] of Object.entries(b.pages)) {
    const guide = guides.find((g) => g.illustration === id);
    assert(guide && Number.isInteger(p) && p > 0);
    const k = [id, b.model.match(/\((\w+)\)/)[1], b.edition.slice(-4)].join(
      "|",
    );
    assert(
      !known.has(k) && !checks.has(k),
      "Bereits im Katalog oder doppelt prüfen: " + k,
    );
    checks.add(k);
    if (pdfDir) {
      const text = execFileSync(
        "pdftotext",
        ["-layout", "-f", String(p), "-l", String(p), file, "-"],
        { encoding: "utf8" },
      ).replace(/\s+/g, " ");
      for (const word of anchors[id])
        assert(text.includes(word), k + " " + word);
    }
    row(b.model).proof.push(
      "[" +
        guide.title +
        " · " +
        b.edition +
        " S. " +
        p +
        "](" +
        b.source +
        "#page=" +
        p +
        ")",
    );
  }
}
const tasks = Object.entries(jobs).sort(
  ([a, x], [b, y]) =>
    Object.keys(y).length - Object.keys(x).length || a.localeCompare(b),
);
const topic = [
  "# Arbeiten nach Häufigkeit",
  "",
  "Eine Zeile pro Modellbezeichnung und Arbeit. Jede Nummer öffnet eine eigene Fundstelle. Unterschiedliche Varianten separat prüfen. [Modellliste](Modelle.md)",
  "",
];
let count = 0;
for (const [key, group] of tasks) {
  assert(labels[key]);
  const lines = Object.entries(group);
  topic.push(
    "## " + key,
    "",
    "**" + labels[key] + "** · " + lines.length + " Prüfpositionen",
    "",
  );
  for (const [model, urls] of lines) {
    count++;
    const links = urls.map((url) => {
      assert(
        url.startsWith("https://club.autodoc.de/manuals/anleitung-mercedes-"),
      );
      const id = url.match(/-wechseln-(\d+)$/)[1];
      assert(!ids.has(id) && url.includes("-" + key + "-wechseln-"), url);
      ids.add(id);
      return (
        "[" +
        id +
        (url.match(/-(benzin|diesel|v6)-/)?.[1]?.toUpperCase() || "") +
        "](" +
        url +
        ")"
      );
    });
    const flag = overlaps.has(model + "|" + key)
      ? "**Bestand vergleichen** · "
      : "";
    row(model).todo.push(
      flag + "[" + labels[key] + "](Arbeiten.md#" + key + ")",
    );
    topic.push("- [ ] " + flag + model + " · " + links.join(" / "));
  }
  topic.push("");
}
const list = [...rows].sort(([a], [b]) => a.localeCompare(b, "de"));
const qty = (k) => list.filter(([, r]) => r[k].length).length;
const summary = [
  "# Mercedes-Prüfliste",
  "",
  "[Vorgehen und Grenzen](README.md) · [Nach Arbeit gruppieren](Arbeiten.md)",
  "",
  rows.size +
    " Recherchepositionen · " +
    qty("todo") +
    " mit Fundstellen · " +
    ids.size +
    " Links · " +
    count +
    " Kombinationen · " +
    tasks.length +
    " Arbeiten",
  "",
  list.reduce((n, [, r]) => n + r.live.length, 0) +
    " bestehende Zuordnungen in " +
    qty("live") +
    " Modellpositionen · " +
    checks.size +
    " zusätzliche Handbuchvergleiche in " +
    qty("proof") +
    " Positionen",
  "",
  "Haken gelten ausschließlich für einzelne Katalogeinträge. Das Datum bezeichnet die Ausgabe. Die Modellübersicht ist keine Passfreigabe.",
  "",
];
for (const [model, r] of list) {
  const ref =
    "https://club.autodoc.de/manuals/mercedes-benz" +
    (r.family ? "/" + r.family : "");
  summary.push("## " + model, "", "[Suchübersicht](" + ref + ")", "");
  for (const s of r.live) summary.push("- [x] Im Katalog · " + s);
  for (const s of r.proof)
    summary.push("- [ ] Handbuch verglichen · Freigabe offen · " + s);
  if (r.todo.length)
    summary.push("- [ ] Fundstellen prüfen · " + r.todo.join(" · "));
  if (!r.live.length && !r.proof.length && !r.todo.length)
    summary.push("- [ ] Baureihe abgleichen und Primärquelle finden");
  summary.push("");
}
for (const [name, lines] of [
  ["Modelle", summary],
  ["Arbeiten", topic],
]) {
  const path = "redaktion/" + name + ".md",
    out = lines.join("\n");
  if (process.argv.includes("--write")) writeFileSync(path, out);
  else
    assert(
      readFileSync(path, "utf8") === out,
      "Liste aktualisieren: node scripts/research.mjs --write",
    );
}
console.log(summary[4], summary[6]);
