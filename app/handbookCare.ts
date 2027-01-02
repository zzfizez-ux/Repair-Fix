import type { OilReading } from "./vwBrasil";
import templates from "./example.json";
import care from "./care.json";
import t from "./service.json";
import type { Guide } from "./data";

// Reuse only the procedure, never the source, identifiers or fitments of the original car.
function procedure(illustration: string) {
  const match = templates.find(
    (g) => g.published && g.illustration === illustration,
  );
  if (!match) throw new Error("Missing procedure " + illustration);
  const { title, tools, category, steps } = match;
  return { title, tools, category, steps };
}
const stick = procedure("oil-stick"),
  inlet = procedure("air-inlet"),
  mat = procedure("stud-mat"),
  h7 = procedure("h7-low"),
  clips = procedure("rear-two-clips");
type Text = Pick<Guide, "title" | "tools" | "category" | "steps">;
function attach(variant: string, url: string) {
  return (id: string, page: number, content: Text): Guide => ({
    ...content,
    variant,
    source: url + "#page=" + page,
    id: "svc-" + id,
  });
}

// VW Maintenance 11/2020, §4.38, printed pp. 116–117. Only the A/B/C dipsticks.
export function passatOil(label: string, book: string, scope: string) {
  return attach(label, book)("b8-dip", 120, {
    ...stick,
    tools: t.brDipTools,
    steps: [
      scope, t.p8Wait, stick.steps[1], stick.steps[2], stick.steps[3],
      t.brRange, t.p8Limit, t.brEnd,
    ],
  });
}

// US edition A-2016, pp. 149–150. No second waiting period after wiping.
export function fortwo453Oil(label: string, source: string): Guide {
  return {
    ...stick, id: "svc-stick", variant: label, source, tools: t.brDipTools,
    steps: [
      t.usFortwo, t.ft453Park, t.ft453Wait, t.ft453Safe, t.ft453Open,
      stick.steps[2], stick.steps[3], t.ft453Level, t.ft453Close,
    ],
  };
}

// Only the two-mark illustration and title match. The 451 has rear access.
export function fortwoOil(label: string, source: string, market: string, year: number): Guide {
  return {
    ...stick, id: "svc-stick", variant: label, source, tools: t.ftOilKit,
    steps: [
      market, ...(year === 2009 ? [t.ftOilRecall] : []),
      t.ftOilPark, t.ftOilCool, t.ftOilOpen, t.ftOilRead, t.ftOilBoth, t.ftOilClose,
    ],
  };
}

export function brazilOil(label: string, book: string, oil: OilReading) {
  const ranges = { four: t.brFour, high: t.brHigh, noFill: t.brRange };
  return attach(label, book)("vw-dip", oil.page, {
    ...stick,
    tools: t.brDipTools,
    steps: [
      oil.wait === "five" ? t.warm5 : t.brWait,
      stick.steps[1],
      stick.steps[2],
      t.brInsert,
      ranges[oil.scale],
      t.brEnd,
    ],
  });
}

// German 202602U01 and HY11 202601 manuals show a two-eyelet push fit on the driver mat.
export function smartMat(label: string, book: string, page: number) {
  return attach(label, book)("mat", page, mat);
}

// PDF page indices including covers. An empty field means that the procedure is not assigned.
const mercedes: Record<
  string,
  [dipstick: number, inlet: number | null, mat: number, sensors: number | null]
> = {
  W169: [176, 140, 168, 199],
  W176: [327, 156, 322, 336],
  W204: [340, 165, 334, 347],
  W205: [395, 180, 390, 404],
  W212: [350, 158, 344, 357],
  W213: [396, null, 130, 404],
  X156: [302, 141, 299, 309],
  X204: [340, 159, 337, 349],
  X253: [342, 151, 339, 350],
  C117: [285, 133, 282, 292],
  W246: [291, 140, 289, 299],
};
export function mercedesCare(label: string, book: string) {
  const body = label.split(" · ")[0];
  const [dip, air, floor, sensor] = mercedes[body];
  const add = attach(label, book);
  const steps = [...stick.steps];
  if (body === "W169") steps[0] = t.warm5;
  if (body === "X253" || body === "W213") steps[3] = t.dipThree;
  const list = [add("stick", dip, { ...stick, steps }), add("mat", floor, mat)];
  if (air) list.push(add("inlet", air, inlet));
  if (sensor)
    list.push(
      add("sensors", sensor, {
        category: "Pflege",
        title: t.sensorTitle,
        tools: t.sensorTool,
        steps: [t.sensorLocate, t.sensorWash, t.sensorEnd],
      }),
    );
  if (body === "X156" || body === "X253")
    list.push(add("rear", body === "X156" ? 127 : 135, clips));
  if (body === "W176")
    list.push(
      add("front", 134, {
        title: t.clipFront,
        tools: care.wiperCommon.text[0],
        category: "Wartung",
        steps: [t.park, t.clipOnly, t.offArm, t.hold, t.twoClip, t.clipTest],
      }),
    );
  if (body === "W176")
    list.push(
      add("beam", 130, {
        ...h7,
        tools: t.archTool,
        steps: [h7.steps[0], t.archOpen, ...h7.steps.slice(2, 5), t.archClose],
      }),
    );
  if (body === "W205")
    list.push(
      add("beam", 146, {
        category: "Elektrik",
        title: t.beam,
        tools: t.beamTool,
        steps: [t.beamSafe, t.beamOpen, t.beamIn],
      }),
    );
  return list;
}
const opel: Record<
  string,
  [dipstick: number, inlet: number, buttonWiper?: number]
> = {
  "Insignia B · 2020": [253, 162],
  "Zafira Tourer C · 2014": [238, 166, 243],
  "Mokka A · 2016": [176, 129, 181],
  "Meriva B · 2011.5": [156, 130, 160],
  "ADAM · 2018.5": [177, 133, 181],
  "Vivaro B · 2019": [179, 136],
  "Combo E · 2019.75": [228, 151],
  "KARL · 2019": [136, 109],
  "Antara · 2014.5": [164, 129],
  "Cascada · 2017": [203, 142, 207],
  "Astra K · 2019": [252, 166],
  "Astra K · 2018.5": [253, 166],
  "Astra K · 2017.5": [249, 166],
  "Astra K · 2019.5": [246, 164],
  "Corsa E · 2017.5": [207, 140],
  "Corsa E · 2019": [167, 123],
};
type OpelBook = {
  model: string;
  label: string;
  year: number;
  book: string;
  air: number;
  dip?: number;
  remote?: number;
  button?: number;
  plan?: number;
};
export const opelBooks: OpelBook[] = [
  {
    model: "Agila",
    label: "Agila B · 2011",
    year: 2011,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Agila_B/2011_2016/2011/manual_user/Agila_7_de.pdf",
    air: 83,
    dip: 100,
    remote: 19,
  },
  {
    model: "Agila",
    label: "Agila B · 2012.5",
    year: 2012,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Agila_B/2011_2016/2012_5/manual_user/om_agila_kta-2668_6-de_eu_my13_ed0512_9_de_de_online%5Bagila%5D.pdf",
    air: 83,
    dip: 100,
    remote: 21,
  },
  {
    model: "Ampera",
    label: "Ampera · 2012.5",
    year: 2012,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Ampera/2012_2017/2012_5/manual_user/om_ampera_kta-2724_2-de_eu_my12_ed0212_12_de_de_online.pdf",
    air: 108,
    remote: 25,
  },
  {
    model: "Ampera",
    label: "Ampera · 2014",
    year: 2014,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Ampera/2012_2017/2014/manual_user/om_ampera_kta-2724_4-de_eu_my14_ed1213_16_de_de_online%5BAmpera%5D.pdf",
    air: 110,
    remote: 26,
  },
  {
    model: "Crossland",
    label: "Crossland X · 2018.5",
    year: 2018,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Crossland_X/2017_2022/2018_5/manual_user/ID-OCDAOLSE1801-de_7_online.pdf",
    air: 137,
    dip: 203,
    remote: 24,
    button: 207,
  },
  {
    model: "Crossland",
    label: "Crossland X · 2019.75",
    year: 2019,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Crossland_X/2017_2022/2019_75/manual_user/ID-OCDAOLSE1905-de_11_online.pdf",
    air: 126,
    dip: 186,
    remote: 24,
    button: 191,
  },
  {
    model: "Grandland",
    label: "Grandland X · 2018.75",
    year: 2018,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Grandland_X/2018_2023/2018_75/manual_user/ID-OGDAOLSE1804-de_10_online.pdf",
    air: 141,
    dip: 219,
    remote: 26,
    button: 224,
    plan: 230,
  },
  {
    model: "Movano",
    label: "Movano B · 02/2017",
    year: 2017,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Movano_B/2016_2021/2017_02/manual_user/ID-OMVBOLSE1702-de_22_online.pdf",
    air: 137,
    dip: 189,
    remote: 24,
    plan: 205,
  },
  {
    model: "Movano",
    label: "Movano B · 2020",
    year: 2020,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Movano_B/2016_2021/2020/manual_user/ID-OMVBOLSE1907-de_30_online.pdf",
    air: 240,
    dip: 294,
    remote: 24,
    plan: 307,
  },
  {
    model: "Frontera",
    label: "Frontera C · 03/2025",
    year: 2025,
    book: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Frontera/2024_2029/2025_03/manual_user/OFRONCO2503de-1_online.pdf",
    air: 98,
  },
];
// PDF indices include the cover. Match the exact edition before sharing a mounting method.
const plateMethods = {
  cover: [t.opLtCover, t.opLtStraight, t.opLtRefit],
  springCover: [t.opLtSpring, t.opLtStraight, t.opLtRefit],
  bumper: [t.lampOut, t.lampSwap, t.lampIn],
  holder: [t.opLtTwist, t.opLtStraight, t.opLtReturn],
  assembly: [t.opLtSpring, t.opLtUnplug, t.opLtConnect],
  two: [t.opLtTwo, t.atSwap, t.atScrews],
  four: [t.opLtFour, t.atSwap, t.opLtCloseFour],
  clip: [t.opLtRight, t.opLtClip, t.opLtLeft],
};
const opelPlates: Record<string, [number, keyof typeof plateMethods]> = {
  "Zafira Tourer C · 2014": [252, "springCover"],
  "ADAM · 2018.5": [190, "bumper"],
  "Meriva B · 2011.5": [169, "assembly"],
  "Combo E · 2019.75": [242, "cover"],
  "Ampera · 2012.5": [154, "clip"],
  "Ampera · 2014": [170, "clip"],
  "Antara · 2014.5": [177, "four"],
  "Agila B · 2011": [106, "holder"],
  "Agila B · 2012.5": [107, "holder"],
  "Cascada · 2017": [214, "bumper"],
  "Frontera C · 03/2025": [161, "cover"],
  "KARL · 2019": [147, "two"],
};
// The front and rear mounts can differ even on the same car.
// These pages include the PDF cover. Some procedures continue on the next page.
const frontMounts: Record<
  string,
  { page: number; release?: string; park?: string; straight?: boolean }
> = {
  "Insignia B · 2020": { page: 259, release: t.opWLift },
  "Combo E · 2019.75": { page: 234, park: t.verticalPark, straight: true },
  "Vivaro B · 2019": { page: 186, park: t.opWPark },
  "Movano B · 02/2017": { page: 196, release: t.opWTowards },
  "Movano B · 2020": { page: 299, release: t.opWTowards },
  "Antara · 2014.5": { page: 172, release: t.opWPress },
  "Frontera C · 03/2025": { page: 159, park: t.verticalPark, straight: true },
  "KARL · 2019": { page: 141, release: t.opWLever },
};
const rearMounts: Record<string, [number, release?: string]> = {
  "Insignia B · 2020": [259, t.opWBody],
  "Zafira Tourer C · 2014": [244],
  "ADAM · 2018.5": [181],
  "Meriva B · 2011.5": [160],
  "Combo E · 2019.75": [234],
  "Grandland X · 2018.75": [224],
  "Vivaro B · 2019": [187, t.opWRearVan],
  "Crossland X · 2018.5": [208],
  "Crossland X · 2019.75": [191],
  "Frontera C · 03/2025": [160],
  "KARL · 2019": [141, t.opWDown],
};
// Side repeaters on the wing only. Housing movement and socket rotation
// are independent, even when the outside of the lamp looks the same.
const sideMethods = {
  slide: [t.opSideLeft, t.atSwap, t.opSideLeftIn],
  reverse: [t.opSideLeft, t.opSideReverse, t.opSideLeftIn],
  handed: [t.opSideZafira, t.atSwap, t.opSideZafiraIn],
  forward: [t.opSideFront, t.atSwap, t.opSideFrontIn],
  pry: [t.opSidePry, t.atSwap, t.opSideIn],
  clips: [t.opSideClips, t.opSideSocket, t.opSideIn],
  plug: [t.opSideVan, t.opSideQuarter, t.opSideVanIn],
};
const wingRepeaters: Record<string, [number, keyof typeof sideMethods]> = {
  "Zafira Tourer C · 2014": [251, "handed"],
  "ADAM · 2018.5": [190, "slide"],
  "Grandland X · 2018.75": [229, "reverse"],
  "Vivaro B · 2019": [190, "clips"],
  "Movano B · 02/2017": [202, "plug"],
  "Movano B · 2020": [304, "plug"],
  "Antara · 2014.5": [177, "pry"],
  "Cascada · 2017": [214, "slide"],
  "Crossland X · 2018.5": [215, "slide"],
  "KARL · 2019": [146, "forward"],
  "Astra K · 2017.5": [264, "slide"],
  "Astra K · 2018.5": [268, "slide"],
  "Astra K · 2019": [267, "slide"],
  "Corsa E · 2017.5": [219, "slide"],
  "Corsa E · 2019": [179, "slide"],
};
// Only the cold, closed-cap reading. Keep the handbook's exact scale.
const opelScales = {
  line: ["op-line", t.opLine],
  min: ["op-range", t.opMin],
  mini: ["op-mini", t.opMini],
  range: ["op-range", t.opRange],
  lowFull: ["op-range", t.opLowFull],
} as const;
const opelLevels: Record<
  string,
  [page: number, scale: keyof typeof opelScales]
> = {
  "Insignia B · 2020": [255, "line"],
  "Zafira Tourer C · 2014": [240, "line"],
  "ADAM · 2018.5": [178, "line"],
  "Mokka A · 2016": [178, "line"],
  "Meriva B · 2011.5": [158, "line"],
  "Combo E · 2019.75": [230, "min"],
  "Grandland X · 2018.75": [221, "min"],
  "Vivaro B · 2019": [181, "mini"],
  "Movano B · 02/2017": [190, "mini"],
  "Movano B · 2020": [295, "mini"],
  "Antara · 2014.5": [166, "range"],
  "Agila B · 2011": [102, "lowFull"],
  "Agila B · 2012.5": [102, "lowFull"],
  "Cascada · 2017": [204, "line"],
  "Crossland X · 2018.5": [204, "min"],
  "Crossland X · 2019.75": [187, "min"],
  "KARL · 2019": [138, "line"],
  "Astra K · 2017.5": [250, "line"],
  "Astra K · 2018.5": [255, "line"],
  "Astra K · 2019": [254, "line"],
  "Astra K · 2019.5": [248, "line"],
  "Corsa E · 2017.5": [208, "line"],
  "Corsa E · 2019": [169, "line"],
};
// Read-only service displays. A remaining oil life percentage is not a service distance.
const oilDisplay = (steps: string[], tools = t.display) => ({
  id: "oil",
  title: t.oil,
  tools,
  steps,
});
const serviceDisplay = (button: string) => ({
  id: "due",
  title: t.due,
  tools: t.display,
  steps: [t.parked, button, t.opDueRead, t.record],
});
const opelDisplays = {
  upper: oilDisplay(
    [t.opUpper, t.menu, t.opNoReset, t.info, t.percent],
    t.lever,
  ),
  lever: oilDisplay([t.menu, t.opNoReset, t.info, t.percent], t.lever),
  wheel: oilDisplay([t.parked, t.opWheelOil, t.opOilRead]),
  select: oilDisplay([t.opDIC, t.opSelectOil, t.opOilRead]),
  check: serviceDisplay(t.opCheck),
  spanner: serviceDisplay(t.opSpanner),
  left: serviceDisplay(t.opLeftCheck),
  auto: {
    id: "due",
    title: t.due,
    tools: t.display,
    steps: [t.parked, t.opAutoDue, t.opDueMissing, t.record],
  },
};
const opelReadouts: Record<
  string,
  [page: number, method: keyof typeof opelDisplays]
> = {
  "Insignia B · 2020": [112, "wheel"],
  "Zafira Tourer C · 2014": [112, "upper"],
  "ADAM · 2018.5": [89, "lever"],
  "Mokka A · 2016": [84, "upper"],
  "Meriva B · 2011.5": [90, "upper"],
  "Combo E · 2019.75": [106, "check"],
  "Grandland X · 2018.75": [98, "check"],
  "Vivaro B · 2019": [98, "auto"],
  "Movano B · 02/2017": [96, "auto"],
  "Movano B · 2020": [100, "auto"],
  "Ampera · 2012.5": [78, "select"],
  "Ampera · 2014": [87, "select"],
  "Cascada · 2017": [92, "lever"],
  "Crossland X · 2018.5": [94, "spanner"],
  "Crossland X · 2019.75": [84, "left"],
  "KARL · 2019": [69, "lever"],
};
const lightMethods = {
  switch: [t.ftRoom, t.opRoomSwitch, t.opRoomSwap, t.opRoomBack],
  front: [t.opFront, t.opRoomLever, t.opRoomSwap, t.opRoomBack],
  boot: [t.opBoot, t.opRoomLever, t.opRoomSwap, t.opRoomBack],
  spring: [t.opBoot, t.opRoomLever, t.opRoomSpring, t.opRoomSwap, t.opRoomBack],
  headlining: [t.opFront, t.opRoomAgila, t.opRoomAgilaBack],
  reading: [t.opRead, t.opRoomRoof, t.opRoomSwap, t.opRoomLensBack],
  lens: [t.opBoot, t.opRoomLens, t.opRoomSwap, t.opRoomLensBack],
  clips: [t.ftRoom, t.opRoomViv, t.opRoomSwap, t.opRoomUnitBack],
  cover: [t.opBoot, t.opRoomCover, t.opRoomSwap, t.opRoomCoverBack],
  glove: [t.opGlove, t.opRoomUnit, t.opRoomSwap, t.opRoomUnitBack],
  plug: [
    t.opBoot,
    t.opRoomLever,
    t.opRoomPlug,
    t.opRoomSwap,
    t.opRoomPlugBack,
    t.opRoomBack,
  ],
  door: [t.opDoor, t.opRoomLever, t.opRoomDoor, t.opRoomSwap, t.opRoomDoorBack],
};
type LightJob = [
  id: "op-room" | "op-boot" | "op-door" | "op-glove",
  page: number,
  method: keyof typeof lightMethods,
];
const agilaLights = (page: number): LightJob[] => [
  ["op-room", page, "headlining"],
  ["op-boot", page, "spring"],
];
const movanoLights = (page: number, door: number): LightJob[] => [
  ["op-room", page, "front"],
  ["op-boot", page, "plug"],
  ["op-door", door, "door"],
];
const opelLights: Record<string, LightJob[]> = {
  "Agila B · 2011": agilaLights(107),
  "Agila B · 2012.5": agilaLights(108),
  "Movano B · 02/2017": movanoLights(204, 205),
  "Movano B · 2020": movanoLights(306, 306),
  "Antara · 2014.5": [
    ["op-room", 178, "reading"],
    ["op-boot", 179, "lens"],
  ],
  "Vivaro B · 2019": [
    ["op-room", 193, "clips"],
    ["op-boot", 193, "cover"],
    ["op-glove", 194, "glove"],
  ],
  "KARL · 2019": [
    ["op-room", 147, "switch"],
    ["op-boot", 147, "boot"],
  ],
  "Mokka A · 2016": [
    ["op-room", 189, "switch"],
    ["op-boot", 189, "boot"],
  ],
};

// PDF start page and any additional restriction from this edition.
const washerPages: Record<string, [page: number, warning?: string]> = {
  "ADAM · 2018.5": [179],
  "Agila B · 2011": [102],
  "Agila B · 2012.5": [102],
  "Ampera · 2012.5": [149],
  "Ampera · 2014": [165, t.opWashExtreme],
  "Antara · 2014.5": [167, t.opWashCold],
  "Astra K · 2017.5": [251],
  "Astra K · 2018.5": [255],
  "Astra K · 2019": [254],
  "Astra K · 2019.5": [248],
  "Cascada · 2017": [204, t.opWashIso],
  "Combo E · 2019.75": [230, t.opWashMax],
  "Corsa E · 2017.5": [209],
  "Corsa E · 2019": [169],
  "Crossland X · 2018.5": [205],
  "Crossland X · 2019.75": [188],
  "Frontera C · 03/2025": [157],
  "Grandland X · 2018.75": [221],
  "Insignia B · 2020": [255],
  "KARL · 2019": [138],
  "Meriva B · 2011.5": [158],
  "Mokka A · 2016": [179],
  "Movano B · 02/2017": [191, t.opWashIso],
  "Movano B · 2020": [295, t.opWashIso],
  "Vivaro B · 2019": [182, t.opWashIso],
  "Zafira Tourer C · 2014": [240],
};

// Only normal relearning after power loss. Never override pinch protection.
const windowSteps = {
  close: [t.opWindowStart, t.opWindowUp],
  both: [t.opWindowStart, t.opWindowUp, t.opWindowDown],
  ampera: [t.opWindowAmp, t.opWindowUp],
  corsa: [t.opWindowStart, t.opWindowFive, t.opWindowOne],
  cascada: [t.opWindowRoof, t.opWindowStart, t.opWindowNotch, t.opWindowAuto],
};
const windowPages: Record<
  string,
  [page: number, method: keyof typeof windowSteps]
> = {
  "ADAM · 2018.5": [33, "close"],
  "Ampera · 2012.5": [36, "ampera"],
  "Ampera · 2014": [39, "ampera"],
  "Astra K · 2017.5": [47, "both"],
  "Astra K · 2018.5": [46, "both"],
  "Astra K · 2019": [46, "both"],
  "Astra K · 2019.5": [46, "both"],
  "Cascada · 2017": [37, "cascada"],
  "Combo E · 2019.75": [46, "both"],
  "Corsa E · 2017.5": [34, "corsa"],
  "Corsa E · 2019": [32, "corsa"],
  "Crossland X · 2018.5": [40, "both"],
  "Crossland X · 2019.75": [41, "both"],
  "Frontera C · 03/2025": [18, "both"],
  "Grandland X · 2018.75": [45, "both"],
  "Insignia B · 2020": [47, "both"],
  "KARL · 2019": [32, "close"],
  "Meriva B · 2011.5": [32, "close"],
  "Mokka A · 2016": [34, "close"],
  "Zafira Tourer C · 2014": [36, "close"],
};

// Rear lens only. Cite the cleaning instructions, with the position from the same edition.
const rearCameras: Record<
  string,
  [page: number, position: string, checkReach?: boolean]
> = {
  "Ampera · 2012.5": [132, t.opCamAbove],
  "Ampera · 2014": [138, t.opCamAbove],
  "Astra K · 2017.5": [228, t.opCamAstra],
  "Astra K · 2018.5": [231, t.opCamAstra],
  "Astra K · 2019": [230, t.opCamAstra],
  "Astra K · 2019.5": [225, t.opCamAstra],
  "Cascada · 2017": [185, t.opCamPlate],
  "Combo E · 2019.75": [212, t.opCamCombo, true],
  "Corsa E · 2017.5": [185, t.opCamPlate],
  "Corsa E · 2019": [153, t.opCamPlate],
  "Crossland X · 2018.5": [187, t.opCamAbove],
  "Crossland X · 2019.75": [170, t.opCamPlate],
  "Frontera C · 03/2025": [143, t.opCamPlate],
  "Grandland X · 2018.75": [203, t.opCamHatch],
  "Insignia B · 2020": [232, t.opCamPlate],
  "Mokka A · 2016": [157, t.opCamHandle],
  "Movano B · 02/2017": [177, t.opCamVan, true],
  "Movano B · 2020": [281, t.opCamVan, true],
  "Vivaro B · 2019": [171, t.opCamHigh, true],
  "Zafira Tourer C · 2014": [217, t.opCamHandle],
};

const bladeCleaning: Record<
  string,
  { page: number; fluid?: boolean; park?: string; reach?: boolean }
> = {
  "Astra K · 2017.5": { page: 296 },
  "Astra K · 2018.5": { page: 300 },
  "Astra K · 2019": { page: 299 },
  "Astra K · 2019.5": { page: 294 },
  "Corsa E · 2017.5": { page: 250 },
  "Corsa E · 2019": { page: 210 },
  "Insignia B · 2020": { page: 298 },
  "Zafira Tourer C · 2014": { page: 279 },
  "ADAM · 2018.5": { page: 223 },
  "Mokka A · 2016": { page: 215 },
  "Meriva B · 2011.5": { page: 194 },
  "Combo E · 2019.75": { page: 265, reach: true },
  "Grandland X · 2018.75": { page: 254 },
  "Vivaro B · 2019": { page: 217, reach: true },
  "Movano B · 02/2017": { page: 231, reach: true },
  "Movano B · 2020": { page: 334, reach: true },
  "Ampera · 2012.5": { page: 183 },
  "Ampera · 2014": { page: 198 },
  "Antara · 2014.5": { page: 207 },
  "Agila B · 2011": { page: 125 },
  "Agila B · 2012.5": { page: 125 },
  "Cascada · 2017": { page: 244 },
  "Crossland X · 2018.5": { page: 240 },
  "Crossland X · 2019.75": { page: 224 },
  "Frontera C · 03/2025": { page: 176 },
  "KARL · 2019": { page: 172 },
  "Vectra C · 2007 · AT": { page: 281, fluid: true, park: t.opClEight },
  "GT Roadster · MY 9.0 · KTA-2651/2-D": { page: 155, fluid: true },
  "Signum · 2007 · AT": { page: 277, fluid: true, park: t.opClEight },
  "Tigra TwinTop · MY 9.0 · KTA-2616/6-D": { page: 153 },
};
function frontPark(label: string) {
  return (
    frontMounts[label]?.park ??
    (label === "Grandland X · 2018.75" || label === "Crossland X · 2019.75"
      ? t.verticalPark
      : undefined)
  );
}
// These manuals illustrate removal. The replacement adapter determines the fitting steps.
const bladeRemoval: Record<string, [page: number, release: string]> = {
  "Vectra C · 2007 · AT": [282, t.opWLever],
  "Signum · 2007 · AT": [278, t.opWLever],
  "GT Roadster · MY 9.0 · KTA-2651/2-D": [156, t.opWLever],
  "Tigra TwinTop · MY 9.0 · KTA-2616/6-D": [169, t.opWLever],
  "Ampera · 2012.5": [152, t.opRemoveButton],
  "Ampera · 2014": [168, t.opRemoveButton],
  "Agila B · 2011": [103, t.opWTowards],
  "Agila B · 2012.5": [104, t.opWTowards],
};
export function opelBladeCare(label: string, book: string): Guide[] {
  const spec = bladeCleaning[label];
  if (!spec) return [];
  const park = spec.park ?? frontPark(label);
  const add = attach(label, book);
  const removal = bladeRemoval[label];
  const guides = [
    add("op-clean-front", spec.page, {
      title: t.auClean,
      category: "Pflege",
      tools: spec.fluid ? t.opClTools : t.auClTools,
      steps: [
        t.auClPark,
        ...(spec.reach ? [t.opClReach] : []),
        t.opClOff,
        ...(park ? [park] : []),
        t.hold,
        ...(spec.fluid ? [t.opClFluid, t.brClLower] : [t.auClWipe]),
        t.auClTest,
      ],
    }),
  ];
  if (removal) {
    const [page, release] = removal;
    guides.push(
      add("front", page, {
        title: t.opRemove,
        category: "Wartung",
        tools: t.opRemoveTools,
        steps: [
          t.auClPark,
          t.opRemoveCheck,
          t.opClOff,
          ...(park ? [park] : []),
          t.hold,
          release,
          t.opRemoveMount,
          t.opRemoveEnd,
        ],
      }),
    );
  }
  return guides;
}
// Opel PDF pages including cover, one pair per verified edition.
const exteriorPages: Record<string, [lights: number, rims: number]> = {
  "Astra K · 2017.5": [295, 296],
  "Astra K · 2018.5": [300, 300],
  "Astra K · 2019": [299, 299],
  "Astra K · 2019.5": [294, 294],
  "Corsa E · 2017.5": [250, 251],
  "Corsa E · 2019": [210, 210],
  "Insignia B · 2020": [297, 298],
  "Zafira Tourer C · 2014": [279, 279],
  "ADAM · 2018.5": [222, 223],
  "Mokka A · 2016": [215, 216],
  "Meriva B · 2011.5": [193, 194],
  "Combo E · 2019.75": [265, 266],
  "Grandland X · 2018.75": [254, 254],
  "Vivaro B · 2019": [216, 217],
  "Movano B · 02/2017": [231, 232],
  "Movano B · 2020": [333, 334],
  "Ampera · 2012.5": [182, 183],
  "Ampera · 2014": [198, 198],
  "Antara · 2014.5": [207, 207],
  "Agila B · 2011": [124, 125],
  "Agila B · 2012.5": [125, 125],
  "Cascada · 2017": [244, 244],
  "Crossland X · 2018.5": [240, 240],
  "Crossland X · 2019.75": [223, 224],
  "Frontera C · 03/2025": [176, 176],
  "KARL · 2019": [172, 172],
};
// Opel AT editions. The Tigra requires a half turn after the final reading.
export function opelAtOil(label: string, book: string, page: number, model: string) {
  return attach(label, book)("stick", page, {
    ...stick,
    steps: [
      t.warm5, stick.steps[1], t.atOilScope,
      ...(["Vectra", "Signum"].includes(model) ? [t.atZ30] : []),
      stick.steps[2], stick.steps[3],
      model === "Tigra" ? t.atTigraEnd : stick.steps[4],
    ],
  });
}

export function opelCare(label: string, book: string, edition?: OpelBook) {
  if (!edition && !opel[label]) return [];
  const [dip, air, button] = edition
    ? ([edition.dip, edition.air, edition.button] as const)
    : opel[label];
  const add = attach(label, book);
  const list: Guide[] = [];
  if (dip)
    list.push(
      add("stick", dip, {
        ...stick,
        steps: [
          label === "Vivaro B · 2019" || edition?.model === "Movano"
            ? t.warm10
            : t.warm5,
          ...stick.steps.slice(1),
        ],
      }),
    );
  list.push(add("inlet", air, inlet), ...opelBladeCare(label, book));
  const exterior = exteriorPages[label];
  if (exterior)
    list.push(
      add("op-light-cover", exterior[0], {
        title: t.opLightCover,
        tools: t.opLightKit,
        category: "Pflege",
        steps: [t.bmLensPark, t.opLightCool, t.opLightWet, t.opLightFinish],
      }),
      add("op-rim", exterior[1], {
        title: t.opRim,
        tools: t.opRimKit,
        category: "Pflege",
        steps: [t.bmLensPark, t.opRimCool, t.opRimWet, t.opRimWash],
      }),
    );

  const front = frontMounts[label];
  const frontPage = front?.page ?? button;
  const [title, remove, fit] = care.push.text;
  if (frontPage) {
    const [tools, compare, lift, lower] = care.wiperCommon.text;
    const park = frontPark(label);
    list.push(
      add("front", frontPage, {
        title: front?.release ? t.front : title,
        tools,
        category: care.push.category,
        steps: [
          compare,
          ...(park ? [park] : []),
          front ? t.hold : lift,
          front?.release ?? remove,
          front?.straight ? t.opWFit : fit,
          lower,
        ],
      }),
    );
  }
  const rear = rearMounts[label];
  if (rear) {
    const [page, release] = rear;
    list.push(
      add("rear", page, {
        title: t.rear,
        tools: t.rearTool,
        category: care.push.category,
        steps: [
          t.lift,
          ...(release ? [t.arm, release] : [t.unclip]),
          release === t.opWRearVan ? t.opWFit : fit,
          t.lower,
        ],
      }),
    );
  }
  const plate = opelPlates[label];
  if (plate) {
    const [page, method] = plate;
    const tools =
      method === "assembly"
        ? t.opLtUnitTool
        : method === "holder" || method === "clip"
          ? t.opLtTools
          : t.atTools;
    list.push(
      add("lamp", page, {
        title: method === "assembly" ? t.opLtUnit : t.lamp,
        category: "Elektrik",
        tools,
        steps: [t.plateSafe, ...plateMethods[method], t.ftTest],
      }),
    );
  }
  const repeater = wingRepeaters[label];
  if (repeater) {
    const [page, method] = repeater;
    list.push(
      add("repeater", page, {
        title: t.opSideTitle,
        tools:
          method === "pry"
            ? t.atTools
            : method === "clips"
              ? t.opSideTool
              : t.opLtTools,
        category: "Elektrik",
        steps: [t.opSideSafe, ...sideMethods[method], t.opSideCheck],
      }),
    );
  }
  const level = opelLevels[label];
  if (level) {
    const [page, scale] = level;
    const [id, reading] = opelScales[scale];
    list.push(
      add(id, page, {
        title: t.coolant,
        category: "Kühlung",
        tools: t.safetyTools,
        steps: [
          t.brTank,
          t.cold,
          t.brScale,
          t.opLook,
          reading,
          t.loss,
          t.brLevelEnd,
        ],
      }),
    );
  }
  const readout = opelReadouts[label];
  if (readout) {
    const [page, method] = readout;
    const { id, ...content } = opelDisplays[method];
    list.push(add(id, page, { ...content, category: "Wartung" }));
  }
  for (const [id, page, method] of opelLights[label] ?? []) {
    const [title, ...work] = lightMethods[method];
    list.push(
      add(id, page, {
        title,
        category: "Elektrik",
        tools: t.opRoomTools,
        steps: [t.ftRoomSafe, t.opRoomMatch, ...work, t.ftRoomTest],
      }),
    );
  }
  const windowJob = windowPages[label];
  if (windowJob) {
    const [page, method] = windowJob;
    list.push(
      add("op-window", page, {
        title: t.opWindow,
        category: "Elektrik",
        tools: t.opWindowTools,
        steps: [
          t.opWindowScope,
          t.opWindowSafe,
          ...windowSteps[method],
          t.opWindowEnd,
        ],
      }),
    );
  }
  const camera = rearCameras[label];
  if (camera) {
    const [page, position, checkReach] = camera;
    list.push(
      add("op-camera", page, {
        title: t.opCamera,
        category: "Pflege",
        tools: t.opCamTools,
        steps: [
          t.opCamSafe,
          position,
          ...(checkReach ? [t.opCamReach] : []),
          t.opCamWash,
          t.opCamWipe,
          t.opCamCheck,
        ],
      }),
    );
  }
  const washer = washerPages[label];
  if (washer) {
    const [page, warning] = washer;
    list.push(
      add("op-wash", page, {
        title: t.opWash,
        category: "Wartung",
        tools: t.opWashTools,
        steps: [
          t.opWashPark,
          t.opWashFind,
          ...(warning ? [warning] : []),
          t.opWashMix,
          t.opWashFill,
        ],
      }),
    );
  }
  return list;
}
