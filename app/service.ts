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
const bmwGuides = (label: string) => [
  cabin(label, bmw, t.bmw, [
    t.fit,
    t.cool,
    t.six,
    t.airflow,
    t.insert,
    t.sixClose,
    t.fan,
  ]),
];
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
) {
  return { brand, model, from, to, label, litres, guides: make(label) };
}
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
];
export function profilesFor(v: Car) {
  const motor = [v.engine, v.variant].join(" ").replaceAll(",", ".");
  const size = motor.match(/\b\d\.\d\b/)?.[0];
  const kw = motor.match(/\b(\d+)\s*kw/i)?.[1];
  return profiles.filter((p) => {
    if (
      p.brand !== v.brand ||
      p.model !== v.model ||
      !/^\d{4}$/.test(v.year) ||
      +v.year < p.from ||
      +v.year > p.to
    )
      return false;
    if (v.power && v.power !== (p.litres ? "Diesel" : "Elektro")) return false;
    if (size && size !== p.litres) return false;
    if (!p.litres) return !/TDI|Diesel|Benzin/i.test(motor);
    if (/TSI|TFSI|Benzin|Hybrid|Elektro/i.test(motor)) return false;
    if (kw && p.label.includes("kW") && !p.label.includes(" " + kw + " kW"))
      return false;
    return (motor.match(/\b(?:E9[0-3]|3\d\d[di])\b/gi) || []).every((token) =>
      p.label.toLowerCase().includes(token.toLowerCase()),
    );
  });
}
