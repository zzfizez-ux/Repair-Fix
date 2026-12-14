// Generate an insert-only migration. Run against the last committed catalog before committing the new one.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const before = read(process.argv[2]),
  after = read("app/example.json"),
  editions = read("app/editions.json");
const quote = (v) => "'" + String(v).replaceAll("'", "''") + "'";
const fields = (g) =>
  Object.fromEntries(Object.entries(g).filter(([k]) => k !== "guide_fitments"));
for (const g of before) {
  const now = after.find((x) => x.id === g.id);
  assert(now, "Deletion requires review");
  assert.deepEqual(fields(now), fields(g), "Changed master requires review");
  assert.deepEqual(
    now.guide_fitments.slice(0, g.guide_fitments.length),
    g.guide_fitments,
    "Only append new fitments",
  );
}
const sql = [],
  books = new Map();
for (const g of after) {
  const old = before.find((x) => x.id === g.id);
  for (const f of [
    ...(old ? [] : [g]),
    ...g.guide_fitments.slice(old?.guide_fitments.length || 0),
  ]) {
    const [url, page] = f.source.split("#page=");
    const book = editions.find((e) => e.source === url);
    assert(
      book &&
        /^[a-f0-9]{64}$/.test(book.digest) &&
        Number.isInteger(f.printed_page) &&
        String(f.printed_page + 3) === page,
    );
    assert(
      f.model === book.model &&
        f.year_start === book.year &&
        f.year_end === book.year &&
        f.variant.startsWith(book.variant) &&
        f.brand === "Mercedes-Benz",
    );
    assert(g.published && (f === g || f.approved));
    const b = "book" + editions.indexOf(book);
    books.set(b, book);
    const values =
      [
        g.id,
        f.brand,
        f.model,
        f.year_start,
        f.year_end,
        f.variant,
        f.printed_page,
      ]
        .map(quote)
        .join(",") +
      "," +
      b +
      " || '#page=" +
      page +
      "'";
    if (f === g) {
      sql.push(
        "insert into public.guides(id,brand,model,year_start,year_end,variant,printed_page,source,illustration,title,category,tools,steps,published) values (" +
          values +
          "," +
          [g.illustration, g.title, g.category, g.tools].map(quote).join(",") +
          ",array[" +
          g.steps.map(quote).join(",") +
          "],true);",
      );
    } else {
      sql.push(
        "insert into public.guide_fitments(guide_id,brand,model,year_start,year_end,variant,printed_page,source,changes,approved) values (" +
          values +
          "," +
          quote(JSON.stringify(f.changes)) +
          ",true);",
      );
    }
    sql.push(
      "insert into public.manual_sources(digest,page,guide_id) values (" +
        b +
        "_digest," +
        page +
        "," +
        quote(g.id) +
        ");",
    );
  }
}
assert(sql.length > 0);
const body = [
  "declare",
  ...[...books].flatMap(([b, e]) => [
    b + " constant text := " + quote(e.source) + ";",
    b + "_digest constant text := " + quote(e.digest) + ";",
  ]),
  "begin",
  ...sql,
  "end;",
].join("\n");
assert(!body.includes("$catalog$"));
console.log("do $catalog$\n" + body + "\n$catalog$;");
