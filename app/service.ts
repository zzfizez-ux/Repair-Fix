import t from "./service.json";
import type { Guide } from "./data";

const guide = (
  variant: string,
  source: string,
  id: string,
  title: string,
  tools: string,
  steps: string[],
  category = "Wartung",
): Guide => ({
  variant,
  source,
  id: "svc-" + id,
  title,
  tools,
  steps,
  category,
});
const rear = (variant: string, source: string, attach: string) =>
  guide(variant, source, "rear", t.rear, t.rearTool, [
    t.lift,
    t.unclip,
    attach,
    t.lower,
  ]);

// PDF page numbers, including covers. An unknown edition gets no inferred pages.
const pages: Record<string, [number, number, number, number, number]> = {
  "Astra K · 2019": [24, 268, 269, 113, 295],
  "Astra K · 2018.5": [24, 269, 270, 113, 296],
  "Astra K · 2017.5": [24, 265, 266, 114, 292],
  "Astra K · 2019.5": [24, 262, 263, 113, 290],
  "Corsa E · 2017.5": [24, 220, 221, 91, 246],
  "Corsa E · 2019": [23, 180, 181, 76, 206],
};
export function opelServices(
  series: string,
  issue: string,
  url: string,
  wiper: number,
) {
  const name = series + " · " + issue;
  if (!pages[name]) return [];
  const [key, lamp, fuse, oil, jump] = pages[name];
  const page = (p: number) => url + "#page=" + p;
  const astra = series === "Astra K";
  return [
    rear(name, page(wiper), t.angle),
    guide(
      name,
      page(key),
      "key",
      t.key,
      astra ? t.keyTool : "CR2032",
      [
        t.protect,
        astra ? t.pry : t.side,
        t.cell,
        astra ? t.lid : issue === "2019" ? t.syncBook : t.sync,
        t.checkCell,
      ],
      "Elektrik",
    ),
    guide(
      name,
      page(lamp),
      "lamp",
      t.lamp,
      t.lampTool,
      [t.lampOff, t.lampOut, t.lampSwap, t.lampIn],
      "Elektrik",
    ),
    guide(
      name,
      page(fuse),
      "fuse",
      t.fuse,
      t.book,
      [t.off, astra ? t.three : t.two, t.slot],
      "Elektrik",
    ),
    guide(name, page(oil), "oil", t.oil, t.lever, [
      t.menu,
      astra ? t.mid : t.info,
      t.percent,
    ]),
    guide(
      name,
      page(jump),
      "jump",
      t.jump,
      t.book,
      [t.look, astra && issue !== "2019.5" ? t.plusBox : t.plus, t.ground],
      "Elektrik",
    ),
  ];
}

const smart = "https://cdn.manual.smart.com/SMART_HX1_1_de.pdf#page=";
const pdf = (path: string) =>
  "https://club.autodoc.de/pdf-manuals/club/" + path + ".pdf#page=2";
const golf = pdf(
  "golf/vii-5g1/pollen-filter/pdf/DE-anleitung-vw-golf-7-innenraumfilter-wechseln",
);
const audi = pdf(
  "audi/a3-sportback-8va-8vf/pollen-filter/pdf/DE-anleitung-audi-a3-sportback-8va-8vf-innenraumfilter-wechseln",
);
const bmw = pdf(
  "e-90/saloon/cabin-air-filter/pdf/DE-anleitung-bmw-e90-innenraumfilter-wechseln",
);
const cayenne = pdf(
  "porsche/cayenne-9pa/pollen-filter/pdf/DE-anleitung-porsche-cayenne-9pa-innenraumfilter-wechseln",
);
const underDash = [
  t.fit,
  t.glove,
  t.unhook,
  t.airflow,
  t.insert,
  t.gloveClose,
  t.fan,
];
const cabin = (
  label: string,
  url: string,
  tools = t.filterTool,
  steps = underDash,
) => guide(label, url, "cabin", t.cabin, tools, steps, "Innenraum");
const vwGuides = (label: string) => [
  cabin(label, golf),
  guide(
    label,
    "https://club.autodoc.de/manuals/anleitung-vw-golf-7-luftfilter-wechseln-24082",
    "intake",
    t.intake,
    t.intakeTool,
    [t.fit, t.cool, t.hose, t.clean, t.seal, t.reconnect],
    "Motor",
  ),
];
const bmwGuides = (label: string) => [cabin(label, bmw, t.bmw, sixBolts)];
type Car = {
  brand: string;
  model: string;
  year: string;
  power?: string;
  engine?: string;
  variant?: string;
};
function profile(
  brand: string,
  model: string,
  from: number,
  to: number,
  label: string,
  litres: string,
  make: (label: string) => Guide[],
  fuel = litres ? "Diesel" : "Elektro",
) {
  return { fuel, brand, model, from, to, label, litres, guides: make(label) };
}
const footwell = [t.fit, t.a4Open, t.airflow, t.insert, t.a4Close, t.fan];
const sill = [
  t.fit,
  t.mbOpen,
  t.mbSlide,
  t.airflow,
  t.insert,
  t.mbClose,
  t.fan,
];
const sixBolts = [t.fit, t.cool, t.six, t.airflow, t.insert, t.sixClose, t.fan];
const pair = [
  t.fit,
  t.cool,
  t.pairOpen,
  t.pairOut,
  t.pairClean,
  t.insert,
  t.pairClose,
  t.fan,
];
const bonnet = [
  t.fit,
  t.cool,
  t.unhook,
  t.aLift,
  t.airflow,
  t.insert,
  t.aClose,
  t.fan,
];

// Each body has its own reference. Share only the verified access sequence.
function family(
  brand: string,
  model: string,
  body: string,
  from: number,
  to: number,
  engines: string[],
  url: string,
  tools = t.filterTool,
  steps = underDash,
) {
  return engines.map((engine) => {
    const litres = engine.match(/\d\.\d/)![0];
    const fuel = /TSI|TFSI|\d{3}i\b/.test(engine) ? "Benzin" : "Diesel";
    return profile(
      brand,
      model,
      from,
      to,
      body + " · " + engine,
      litres,
      (label) => [cabin(label, url, tools, steps)],
      fuel,
    );
  });
}
const passat = ["1.4 TSI", "1.6 TDI", "2.0 TDI"];
const a4 = ["1.8 TFSI 170 PS", "2.0 TDI 177 PS"];
const additions = [
  ...family(
    "Volkswagen",
    "Passat",
    "Passat B8 3G2",
    2015,
    2017,
    passat,
    "https://club.autodoc.de/manuals/anleitung-vw-passat-b8-limousine-3g2-cb2-innenraumfilter-wechseln-23846",
  ),
  ...family(
    "Volkswagen",
    "Passat",
    "Passat B8 Variant 3G5",
    2015,
    2017,
    passat,
    "https://club.autodoc.de/manuals/anleitung-vw-passat-b8-variant-3g5-cb5-innenraumfilter-wechseln-23847",
  ),
  ...family(
    "Volkswagen",
    "Golf",
    "Golf VII Variant BA5",
    2014,
    2016,
    ["1.2 TSI", "1.4 TSI", "1.6 TDI", "2.0 TDI"],
    "https://club.autodoc.de/manuals/anleitung-vw-golf-vii-variant-ba5-bv5-innenraumfilter-wechseln-23845",
  ),
  ...family(
    "Volkswagen",
    "Golf",
    "Golf VII 5G1",
    2014,
    2016,
    ["1.2 TSI", "1.4 TSI"],
    golf,
  ),
  ...family(
    "Audi",
    "A3",
    "A3 8VS",
    2014,
    2016,
    ["1.4 TFSI", "1.6 TDI", "2.0 TDI"],
    "https://club.autodoc.de/pdf-manuals/club/audi/a3-limousine-8vs-8vm/pollen-filter/pdf/DE-anleitung-audi-a3-limousine-8vs-8vm-innenraumfilter-wechseln.pdf#page=3",
  ),
  ...family(
    "Audi",
    "A3",
    "A3 Sportback 8VA",
    2014,
    2016,
    ["1.4 TFSI", "2.0 TDI"],
    audi,
  ),
  ...family(
    "Audi",
    "A4",
    "A4 B8 8K2",
    2012,
    2014,
    a4,
    "https://club.autodoc.de/manuals/anleitung-audi-a4-b8-innenraumfilter-wechseln-12848",
    t.filterTool,
    footwell,
  ),
  ...family(
    "Audi",
    "A4",
    "A4 B8 Avant 8K5",
    2012,
    2014,
    a4,
    "https://club.autodoc.de/manuals/anleitung-audi-a4-avant-8k5-b8-innenraumfilter-wechseln-17517",
    t.filterTool,
    footwell,
  ),
  ...family(
    "BMW",
    "1er",
    "E87",
    2008,
    2010,
    ["118d 2.0", "120d 2.0", "120i 2.0"],
    "https://club.autodoc.de/manuals/anleitung-bmw-1-schraegheck-e87-innenraumfilter-wechseln-14979",
    t.bmw,
    sixBolts,
  ),
  ...family(
    "BMW",
    "3er",
    "E90",
    2008,
    2010,
    ["320d 2.0", "320i 2.0"],
    bmw,
    t.bmw,
    sixBolts,
  ),
  ...family(
    "BMW",
    "5er",
    "E60",
    2004,
    2004,
    ["530d 3.0 218 PS", "530i 3.0 231 PS"],
    "https://club.autodoc.de/manuals/anleitung-bmw-e60-innenraumfilter-wechseln-13157",
    t.pairTool,
    pair,
  ),
  ...family(
    "BMW",
    "5er",
    "E60",
    2006,
    2009,
    ["530d 3.0"],
    "https://club.autodoc.de/manuals/anleitung-bmw-e60-innenraumfilter-wechseln-13157",
    t.pairTool,
    pair,
  ),
  ...family(
    "Mercedes-Benz",
    "A-Klasse",
    "W169",
    2006,
    2011,
    ["A 180 CDI 2.0", "A 200 CDI 2.0"],
    "https://club.autodoc.de/manuals/anleitung-mercedes-w169-innenraumfilter-wechseln-10909",
    t.aTool,
    bonnet,
  ),
  ...family(
    "Mercedes-Benz",
    "C-Klasse",
    "W204",
    2011,
    2013,
    ["C 180 CDI 2.1 (204.000)", "C 200 CDI 2.1 (204.001)"],
    "https://club.autodoc.de/manuals/anleitung-mercedes-w204-innenraumfilter-wechseln-25757",
    t.mbTool,
    sill,
  ),
  ...family(
    "Mercedes-Benz",
    "E-Klasse",
    "W212",
    2012,
    2013,
    ["E 250 CDI 4MATIC 2.1 (212.082)"],
    "https://club.autodoc.de/manuals/anleitung-mercedes-benz-e-klasse-limousine-w212-innenraumfilter-wechseln-26109",
    t.mbTool,
    sill,
  ),
];
const profiles = [
  profile(
    "Volkswagen",
    "Golf",
    2013,
    2014,
    "Golf VII 5G1 · 1.6 TDI 77 kW",
    "1.6",
    vwGuides,
  ),
  profile(
    "Volkswagen",
    "Golf",
    2013,
    2019,
    "Golf VII 5G1 · 2.0 TDI 110 kW",
    "2.0",
    vwGuides,
  ),
  profile(
    "Audi",
    "A3",
    2013,
    2016,
    "A3 Sportback 8VA · 1.6 TDI",
    "1.6",
    (label) => [cabin(label, audi)],
  ),
  profile("BMW", "3er", 2008, 2010, "E90 · 318d 2.0", "2.0", bmwGuides),
  profile("BMW", "3er", 2008, 2010, "E91 Touring · 318d 2.0", "2.0", bmwGuides),
  profile(
    "Porsche",
    "Cayenne",
    2009,
    2010,
    "Cayenne 9PA · 3.0 TDI",
    "3.0",
    (label) => [
      cabin(label, cayenne, t.cayenne, [
        t.fit,
        t.foot,
        t.socket,
        t.airflow,
        t.insert,
        t.footClose,
        t.fan,
      ]),
    ],
  ),
  profile("Smart", "#1", 2026, 2026, "#1 · 202602U01", "", (label) => [
    guide(
      label,
      smart + 94,
      "front",
      t.smartWiper,
      "Passende Frontwischer · dickes Handtuch",
      [t.smartOn, t.towel, t.smartClip, t.smartOff],
    ),
    rear(label, smart + 95, t.twin),
  ]),
  ...additions,
];
export function profilesFor(v: Car) {
  const motor = [v.engine, v.variant]
    .join(" ")
    .replaceAll(",", ".")
    .toLowerCase()
    .replace(/\b([ace])\s*(\d{3})\s*cdi/g, "$1 $2 cdi")
    .replace(/\b(\d{3})\s+([di])\b/g, "$1$2");
  const sizes = motor.match(/\b\d\.\d\b/g) || [];
  const codes =
    motor.match(
      /\b(?:[efgws]\d{2,3}|b[6789]|8[vp]|5g1|[135]\d\d[di]|[ace] \d{3}|\d{3}\.\d{3}|8v[a-z]|8k\d|3g\d|5g1|ba5|avant|touring|sportback|variant|4matic|quattro|4motion|xdrive)\b/g,
    ) || [];
  return profiles.filter((p) => {
    if (
      p.brand !== v.brand ||
      p.model !== v.model ||
      !/^\d{4}$/.test(v.year) ||
      +v.year < p.from ||
      +v.year > p.to
    )
      return false;
    if (v.power && v.power !== p.fuel) return false;
    if (/cabrio|coupé|coupe|hybrid|g-tron|e-tron|tgi/.test(motor)) return false;
    if (/tsi|tfsi|benzin|petrol/.test(motor) && p.fuel !== "Benzin")
      return false;
    if (/tdi|cdi|diesel/.test(motor) && p.fuel !== "Diesel") return false;
    if (/elektro|electric/.test(motor) && p.fuel !== "Elektro") return false;
    const label = p.label.toLowerCase();
    if (
      /\b(?:golf|passat)\s+(?:[45678]|v|vi|vii|viii)\b/.test(motor) &&
      !/golf (?:7|vii)\b|passat 8\b/.test(motor)
    )
      return false;

    if (
      /limousine|sedan/.test(motor) &&
      /variant|avant|touring|sportback|5g1|e87/.test(label)
    )
      return false;
    if (/kombi|estate/.test(motor) && !/variant|avant|touring/.test(label))
      return false;
    if (
      /schrägheck|hatchback/.test(motor) &&
      !/sportback|5g1|e87|w169/.test(label)
    )
      return false;
    if (!sizes.every((size) => size === p.litres)) return false;
    for (const [, value, unit] of motor.matchAll(/\b(\d+)\s*(kw|ps)\b/g)) {
      const rated = label.match(/(\d+) (kw|ps)/);
      if (
        rated &&
        Math.abs(
          +rated[1] -
            +value * (rated[2] === unit ? 1 : unit === "kw" ? 1.35962 : 0.7355),
        ) > 0.6
      )
        return false;
    }
    return codes.every((code) =>
      code === "8v"
        ? label.includes("8v")
        : label.split(/[^a-z0-9.]+/).includes(code) ||
          (/^[ace] /.test(code) && label.includes(code)),
    );
  });
}
