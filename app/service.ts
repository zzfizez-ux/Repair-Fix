import { audiEditions } from "./audiEditions";
import { bmwEditions } from "./bmwEditions";
import { vwBrasil } from "./vwBrasil";
import {
  brazilOil,
  passatOil,
  mercedesCare,
  smartMat,
  opelBooks,
  opelBladeCare,
  opelAtOil,
  fortwoOil,
  fortwo453Oil,
  opelCare,
} from "./handbookCare";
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
    ...opelCare(name, url),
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
    // Astra K: printed page 23, distinct from the folding key on page 22.
    ...(astra
      ? [
          guide(
            name,
            page(25),
            "astra-electronic",
            t.astraKey,
            t.astraKit,
            [
              t.astraMatch,
              t.child,
              t.opBlade,
              t.astraDepth,
              t.cell,
              t.astraShut,
              t.checkCell,
            ],
            "Elektrik",
          ),
        ]
      : []),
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

// PDF indices including the cover. Match each body to its own handbook.
const smartBooks = [
  {
    model: "#1",
    file: "SMART_HX1_1_de",
    fluids: 230,
    front: 94,
    back: 95,
    mat: 83,
    fuses: 254,
    remote: null,
  },
  {
    model: "#3",
    file: "smartHC11_1_de",
    fluids: 226,
    front: 91,
    back: 92,
    mat: 81,
    fuses: 250,
    remote: 58,
  },
  {
    model: "#5",
    file: "smart_HY11_1_de",
    fluids: 272,
    front: 109,
    back: 110,
    mat: 97,
    fuses: 294,
    remote: null,
  },
] as const;
function smartProfile({
  model,
  file,
  front,
  back,
  mat,
  fuses,
  fluids,
  remote,
}: (typeof smartBooks)[number]) {
  const book = "https://cdn.manual.smart.com/" + file + ".pdf";
  const page = (n: number) => book + "#page=" + n;
  return profile(
    "Smart",
    model,
    2026,
    2026,
    model === "#5"
      ? "#5 · HY11 · 202601 · QAPSSP5220676"
      : model + " · 202602U01",
    "",
    (label) => {
      const list = [
        guide(
          label,
          page(front),
          "front",
          t.smartWiper,
          "Passende Frontwischer · dickes Handtuch",
          [t.smartOn, t.towel, t.smartClip, t.smartOff],
        ),
        rear(label, page(back), t.twin),
        smartMat(label, book, mat),
        guide(
          label,
          page(fuses),
          "fuse",
          t.map,
          t.book,
          [t.readOnly, t.smartBoxes, t.slot, t.verify],
          "Elektrik",
        ),
      ];
      // Each edition shows both the coolant scale and washer access on this spread.
      const prep = [...(model === "#5" ? [] : [t.smEdition]), t.smCold];
      list.push(
        guide(label, page(fluids), "sm-wash", t.opWash, t.smWashKit, [
          ...prep,
          t.smMix,
          t.smHood,
          model === "#5" ? t.smLift : t.smSlide,
          t.opWashFind,
          t.bmWashPour,
          t.smRestore,
          t.bmWashEnd,
        ]),
        guide(label, page(fluids), "sm-level", t.smLevelTitle, t.book, [
          ...prep,
          t.smHood,
          ...(model === "#5" ? [t.smPanel] : []),
          t.smBounds,
          ...(model === "#5" ? [t.smRefit] : []),
          t.bmWashEnd,
        ]),
      );
      if (model === "#5")
        return list.map((g) => ({ ...g, steps: [t.hyCheck, ...g.steps] }));
      // The #1 manual directs battery replacement to a service partner.
      if (remote)
        list.push(
          guide(
            label,
            page(remote),
            "round-key",
            t.remote,
            t.smartCellTool,
            [t.child, t.smartOpen, t.sameCell, t.smartClose, t.checkCell],
            "Elektrik",
          ),
        );
      return list;
    },
  );
}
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
// Access depends on the body and hardware. Intake routes also require an engine match.
const sources = {
  m0: "https://club.autodoc.de/pdf-manuals/club/golf/vii-5g1/air-filter/pdf/DE-anleitung-vw-golf-7-luftfilter-wechseln.pdf",
  m2: "https://club.autodoc.de/pdf-manuals/club/audi/a3-sportback-8va-8vf/air-filter/pdf/DE-anleitung-audi-a3-sportback-8va-8vf-luftfilter-wechseln.pdf",
  m4: "https://club.autodoc.de/pdf-manuals/club/bmw/1-schragheck-e87/air-filter/pdf/DE-anleitung-bmw-1-schragheck-e87-luftfilter-wechseln.pdf",
  m5: "https://club.autodoc.de/pdf-manuals/club/e-90/saloon/engine-air-filter/pdf/DE-anleitung-bmw-e90-luftfilter-wechseln.pdf",
  k7: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-du/pdf/mercedes-a-class-hatchback-2008-w169-owners-manual-01.pdf",
  k8: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-bh/pdf/mercedes-c-class-saloon-2013-w204-owners-manual-1.pdf",
  k9: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-bh/pdf/mercedes-e-class-saloon-2012-w212-owners-manual-01.pdf",
  m22: "https://club.autodoc.de/pdf-manuals/club/audi/a3-limousine-8vs-8vm/air-filter/pdf/DE-anleitung-audi-a3-limousine-8vs-8vm-luftfilter-wechseln.pdf",
  w0: "https://workshop-manuals.com/volkswagen/golf-mk7/electrical_system/windscreen_wiper_system/removing_and_installing_wiper_blade_2/",
  w1: "https://club.autodoc.de/pdf-manuals/club/vw/passat-b8-limousine-3g2-cb2/wiper-blades/pdf/DE-anleitung-vw-passat-b8-limousine-3g2-cb2-scheibenwischer-vorne-wechseln.pdf",
  w2: "https://club.autodoc.de/pdf-manuals/club/audi/a3-limousine-8vs-8vm/wiper-blades/pdf/DE-anleitung-audi-a3-limousine-8vs-8vm-scheibenwischer-vorne-wechseln.pdf",
  w4: "https://club.autodoc.de/pdf-manuals/club/bmw/1-schragheck-e87/wiper-blades/pdf/DE-anleitung-bmw-1-schragheck-e87-scheibenwischer-vorne-wechseln.pdf",
  w5: "https://club.autodoc.de/pdf-manuals/club/3-e90/saloon/front-wiper-blades/pdf/DE-anleitung-bmw-e90-scheibenwischer-vorne-wechseln.pdf",
  w6: "https://club.autodoc.de/pdf-manuals/club/5-e60/saloon/front-wiper-blades/pdf/DE-anleitung-bmw-e60-scheibenwischer-vorne-wechseln.pdf",
  a2: "https://club.autodoc.de/pdf-manuals/club/vw/passat-variant-3g5-cb5/wiper-blades/pdf/DE-anleitung-vw-passat-variant-3g5-cb5-scheibenwischer-vorne-wechseln.pdf",
  golf: "https://motoriefaidate.it/guida-auto/come-cambiare-batteria-chiave-volkswagen-golf-7/",
  bmw: "https://www.e90post.com/goodiesforyou/manual-german.pdf",
  audi: "https://sb952effb4c14a0dc.jimcontent.com/download/version/1703856943/module/9694138482/name/Audi%2520A4%2520B8%2520Owner%2527s%2520Manual.pdf",
  y01: "https://www.kfz-handbuch.de/bmw/1er-reihe/e87/652fdd77d97a8559041313?p=25",
  y10: "https://rundumauto.com/ratgeber/schluessel-batterie-wechseln-bmw/",
  a3: "https://motoriefaidate.it/guida-auto/sostituzione-batteria-chiave-audi-a3/",
};
const passatMaintenance =
  "https://www.docdroid.net/file/download/gJOmfyL/vw-passat-b8-maintenance-eng-pdf.pdf";
const intakeSteps = [
  t.fit,
  t.cool,
  t.hose,
  t.clean,
  t.seal,
  t.reconnect,
  t.endBox,
];
const seriesSources = {
  r0: "https://club.autodoc.de/pdf-manuals/club/vw/golf-vi-schragheck-5k1/pollen-filter/pdf/DE-anleitung-vw-golf-vi-schragheck-5k1-innenraumfilter-wechseln.pdf",
  r1: "https://club.autodoc.de/pdf-manuals/club/vw/golf-viii-schragheck-cd1/air-filter/pdf/DE-anleitung-vw-golf-viii-schragheck-cd1-luftfilter-wechseln.pdf",
  r2: "https://club.autodoc.de/pdf-manuals/club/b7/saloon-362/pollen-filter/pdf/DE-anleitung-vw-passat-b7-limousine-innenraumfilter-wechseln.pdf",
  a9: "https://club.autodoc.de/pdf-manuals/club/vw/passat-b7-limousine-362/wiper-blades/pdf/DE-anleitung-vw-passat-b7-limousine-362-scheibenwischer-vorne-wechseln.pdf",
  a10: "https://club.autodoc.de/pdf-manuals/club/6-5k1/hatchback/front-wiper-blades/pdf/DE-anleitung-vw-golf-6-scheibenwischer-vorne-wechseln.pdf",
  j0: "https://club.autodoc.de/pdf-manuals/club/vw/golf-vi-schragheck-5k1/air-filter/pdf/DE-anleitung-vw-golf-vi-schragheck-5k1-luftfilter-wechseln.pdf",
  j1: "https://club.autodoc.de/pdf-manuals/club/b7/saloon-362/air-filter/pdf/DE-anleitung-vw-passat-b7-limousine-luftfilter-wechseln.pdf",
  b2: "https://www.youtube.com/watch?v=p8ISndGZ8JI",
  y6: "https://rundumauto.com/ratgeber/schluessel-batterie-wechseln-volkswagen/",
  s3: "https://www.manualesaudi.com/AudiA6/AudiA62014/en_GB/onboard/o_m00513.htm",
  a0: "https://www.manualesaudi.com/AudiA6/AudiA62014/en_GB/onboard/o_m00205.htm",
  a1: "https://www.manualesaudi.com/AudiA6/AudiA62014/en_GB/onboard/o_m00505.htm",
  a2: "https://www.manualesaudi.com/AudiA6/AudiA62015/en_GB/onboard/o_m00564.htm",
  a3: "https://www.manualesaudi.com/AudiA6/AudiA62014/en_GB/onboard/o_m00157.htm",
  s4: "https://www.kfz-handbuch.de/bmw/3er-reihe/f30-f31-f34-f80/6515bb0515727819985408?p=89",
  s5: "https://www.kfz-handbuch.de/bmw/5er-reihe/f07-f10-f10m-f11-facelift/65b65ff723164689799093?p=94",
  a4: "https://www.kfz-handbuch.de/bmw/3er-reihe/f30-f31-f34-f80/6515bb0515727819985408?p=228",
  a6: "https://www.kfz-handbuch.de/bmw/3er-reihe/f30-f31-f34-f80/6515bb0515727819985408?p=239",
  j2: "https://www.kfz-handbuch.de/bmw/3er-reihe/f30-f31-f34-f80/6515bb0515727819985408?p=33",
  j3: "https://www.kfz-handbuch.de/bmw/5er-reihe/f07-f10-f10m-f11-facelift/65b65ff723164689799093?p=33",
  y7: "https://www.kfz-handbuch.de/bmw/5er-reihe/f07-f10-f10m-f11-facelift/65b65ff723164689799093?p=256",
  s6: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-mt/pdf/mercedes-a-class-hatchback-2015-june-w176-owners-manual-1.pdf",
  s7: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-bh/pdf/mercedes-c-class-saloon-2014-may-w205-comand-owners-manual-1.pdf",
  s8: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-bh/pdf/mercedes-e-class-saloon-2018-march-w213-comand-owners-manual-1.pdf",
};
function extras(label: string): Guide[] {
  const [body, engine] = label.split(" · ");
  const rows: Guide[] = [];
  const key = (url: string, tool: string, ...steps: string[]) =>
    rows.push(
      guide(
        label,
        url,
        "key",
        t.remote,
        tool,
        [t.child, ...steps, t.checkCell],
        "Elektrik",
      ),
    );
  const front = (
    url: string,
    start: string,
    remove: string,
    tool = "Passende Frontwischer · dickes Handtuch",
  ) =>
    rows.push(
      guide(label, url, "front", t.front, tool, [
        t.park,
        start,
        t.hold,
        remove,
        t.finishArm,
      ]),
    );
  const plate = (url: string, release: string) =>
    rows.push(
      guide(
        label,
        url,
        "lamp",
        t.lamp,
        t.plateTools,
        [t.plateSafe, release, t.plateEnd],
        "Elektrik",
      ),
    );
  const intake = (url: string) =>
    rows.push(
      guide(label, url, "intake", t.intake, t.intakeTool, intakeSteps, "Motor"),
    );
  const book = (url: string, p: number) => url + "#page=" + p;
  const b = seriesSources;
  switch (body) {
    case "Golf VI 5K1":
    case "Passat B7 362": {
      const golf = body.startsWith("Golf");
      rows.push(
        cabin(label, book(golf ? b.r0 : b.r2, 2), t.filterTool, [
          t.fit,
          t.vwFoot,
          t.airflow,
          t.insert,
          t.vwEnd,
          t.fan,
        ]),
      );
      front(book(golf ? b.a10 : b.a9, 2), t.position, t.passClip, t.passTool);
      if (golf)
        rows.push(
          guide(
            label,
            book(b.j0, 2),
            "intake",
            t.air,
            t.tool27,
            [t.fit, t.cool, t.t27, t.seal, t.fasten, t.endBox],
            "Motor",
          ),
        );
      else if (engine.includes("TDI"))
        rows.push(
          guide(
            label,
            book(b.j1, 2),
            "intake",
            t.intake,
            t.intakeTool,
            [t.fit, t.cool, t.vwT25, t.seal, t.tight25, t.endBox],
            "Motor",
          ),
        );
      break;
    }
    case "Golf VIII CD1":
      intake(book(b.r1, 2));
      key(b.y6, t.sameTool, t.g8Key, t.sameCell, t.closeKey);
      break;
    case "A6 C7 4G2":
      key(b.a3, t.matchCell, t.drawer, t.a6Cell);
      front(b.a0, t.audioArm, t.clip);
      break;
    case "F30":
    case "F10":
      key(body === "F30" ? b.j2 : b.j3, t.sameTool, t.fKey, t.up, t.closeKey);
      break;
    case "W176":
      key(book(b.s6, 89), "CR2025", t.mbKey, t.up, t.closeKey);
      break;
    case "W205":
      key(book(b.s7, 97), "CR2025", t.mbKey, t.up, t.closeKey);
      front(book(b.s7, 149), t.position, t.slide);
      break;
    case "W213":
      key(book(b.s8, 72), "CR2032", t.slideKey, t.sameCell, t.slideClose);
      front(book(b.s8, 145), t.position, t.slide);
      break;

    case "Golf VII Variant BA5":
    case "Golf VII 5G1":
      key(sources.golf, t.flipTool, t.pry, t.flipIn);
      front(sources.w0, t.position, t.clip);
      if (engine.includes("TDI") && body.includes("BA5"))
        intake(book(sources.m0, 2));
      break;
    case "Passat B8 3G2":
    case "Passat B8 Variant 3G5": {
      const wagon = body.endsWith("3G5");
      const dipScope = new Map([
        ["1.4 TSI", t.p8Dip14],
        ["1.6 TDI", t.p8Dip16],
        ["2.0 TDI", t.p8Dip20],
      ]).get(engine);
      if (dipScope) rows.push(passatOil(label, passatMaintenance, dipScope));
      // VW §4.35, printed p.112. Only the visible upper area, no cover removal.
      const engineScope = new Map([
        ["1.4 TSI", t.p8View14],
        ["1.6 TDI", t.p8View16],
        ["2.0 TDI", t.p8View20],
      ]).get(engine);
      if (engineScope)
        rows.push(
          guide(
            label,
            book(passatMaintenance, 116),
            "b8-visual",
            t.p8Visual,
            t.p8Light,
            [engineScope, t.p8Danger, t.opWashPark, t.p8Look, t.p8Trace, t.p8Report],
            "Motor",
          ),
        );
      if (["1.4 TSI", "1.6 TDI", "2.0 TDI"].includes(engine))
        rows.push(
          guide(
            label,
            "https://www.passatde.com/52/batterie_ersetzen.html",
            "b8-key",
            t.remote,
            t.p8KeyTool,
            [t.child, t.p8KeyScope, t.p8KeyOpen, t.p8KeySlide, t.sameCell, t.p8KeyClose, t.checkCell],
            "Elektrik",
          ),
        );
      front(
        book(wagon ? sources.a2 : sources.w1, 2),
        t.position,
        t.passClip,
        t.passTool,
      );
      if (engine === "1.4 TSI")
        rows.push(
          guide(
            label,
            book(passatMaintenance, 104),
            "b8-tsi-air",
            t.air,
            t.p8Tools,
            [t.p8Check, t.fit, t.cool, t.p8Lift, t.p8Open, t.p8Torque, t.p8Join, t.endBox],
            "Motor",
          ),
          guide(
            label,
            book(passatMaintenance, 196),
            "b8-plugs",
            t.p8Plug,
            t.p8PlugKit,
            [
              t.p8PlugScope, t.p8PlugOff, t.cool, t.p8PlugAccess,
              t.p8PlugPull, t.p8PlugSeat, t.p8PlugSeal, t.p8PlugEnd,
            ],
            "Motor",
          ),
        );
      // VW 4.32.4–5: housing and screw drive cannot be inferred from body style.
      if (engineScope && (engine === "1.6 TDI" || engine === "2.0 TDI"))
        rows.push(
          guide(
            label,
            book(passatMaintenance, 108),
            "intake",
            t.intake,
            t.p8DieselTools,
            [
              engineScope, t.fit, t.cool, t.p8Box, t.p8V1, t.p8V2,
              t.p8Flap, t.p8Drain, t.p8Screen, t.endBox,
            ],
            "Motor",
          ),
        );
      break;
    }
    case "A3 8VS":
    case "A3 Sportback 8VA":
      key(sources.a3, t.matchCell, t.drawer, t.trayIn);
      if (body === "A3 8VS") front(book(sources.w2, 2), t.position, t.clip);
      if (engine.includes("TDI"))
        intake(book(body === "A3 8VS" ? sources.m22 : sources.m2, 2));
      break;
    case "A4 B8 8K2":
    case "A4 B8 Avant 8K5":
      key(book(sources.audi, 47), "CR2032", t.drawer, t.down);
      front(book(sources.audi, 69), t.audiPos, t.audiClip);
      if (body.endsWith("8K2")) plate(book(sources.audi, 317), t.plateAudi);
      break;
    case "E60":
    case "E87":
    case "E90":
    case "E91 Touring": {
      const three = body.startsWith("E9");
      key(
        three
          ? book(sources.bmw, 35)
          : body === "E60"
            ? sources.y10
            : sources.y01,
        t.comfort,
        t.bmKey,
        t.up,
        t.closeKey,
      );
      if (three)
        front(
          body === "E90" ? book(sources.bmw, 188) : book(sources.w5, 2),
          t.position,
          t.pivot,
        );
      else
        front(
          book(body === "E60" ? sources.w6 : sources.w4, 2),
          t.offArm,
          t.clip,
        );
      if (body === "E90") plate(book(sources.bmw, 192), t.plateBmw);
      if (engine === "120i 2.0" || engine === "320i 2.0")
        rows.push(
          guide(
            label,
            book(body === "E87" ? sources.m4 : sources.m5, 2),
            "intake",
            t.air,
            t.boxTool,
            [
              t.fit,
              t.cool,
              t.boxPipe,
              t.boxOut,
              t.boxSwap,
              t.boxBack,
              t.endBox,
            ],
            "Motor",
          ),
        );
      break;
    }
    case "W169":
      key(book(sources.k7, 247), "2 × CR2025", t.double, t.doubleIn);
      front(book(sources.k7, 254), t.offArm, t.twoClip);
      plate(book(sources.k7, 253), t.plateMb);
      break;
    case "W204":
    case "W212": {
      const c = body === "W204",
        url = c ? sources.k8 : sources.k9;
      key(book(url, c ? 94 : 88), "CR2025", t.mbKey, t.up, t.closeKey);
      front(book(url, c ? 145 : 142), t.offArm, t.mbClip);
      rows.push(
        guide(
          label,
          book(url, c ? 140 : 139),
          "beam",
          t.beam,
          t.beamTool,
          [t.beamSafe, t.beamOpen, t.beamIn],
          "Elektrik",
        ),
      );
      break;
    }
  }
  const bookByBody: Record<string, string> = {
    W169: sources.k7,
    W176: b.s6,
    W204: sources.k8,
    W205: b.s7,
    W212: sources.k9,
    W213: b.s8,
  };
  return [
    ...rows,
    ...maintenance(label, body),
    ...(bookByBody[body] ? mercedesCare(label, bookByBody[body]) : []),
  ];
}
const maintenanceSources = {
  golf: "https://stefanosgarage.com/wp-content/uploads/2021/09/vw-mk-7-golf-gti-alltrack-maintenance-procedures-edition-06.2015-1.pdf",
  golfChart:
    "https://stefanosgarage.com/wp-content/uploads/2021/09/vw-mk-7-golf-gti-alltrack-service-manual-wiring-diagrams-and-component-locations-e28093-edition-05.2015-1.pdf",
  golfRear:
    "https://workshop-manuals.com/volkswagen/golf-mk7/electrical_system/rear_window_wiper_system/removing_and_installing_wiper_blade_3/",
  passat:
    "https://www.docdroid.net/file/download/gJOmfyL/vw-passat-b8-maintenance-eng-pdf.pdf",
  passatChart:
    "https://hillegom.reinderink.nl/vwpassat/vw-passat-b8-wiring-diagrams-eng.pdf",
  passatRear:
    "https://club.autodoc.de/pdf-manuals/club/vw/passat-b8-variant-3g5-cb5/wiper-blades/pdf/DE-anleitung-vw-passat-b8-variant-3g5-cb5-scheibenwischer-hinten-wechseln.pdf",
  a3Menu:
    "https://www.manualesaudi.com/AudiA3/AudiA3-2014/en_GB/onboard/o_m00568.htm",
  a3Chart:
    "https://www.manualesaudi.com/AudiA3/AudiA3-2014/en_GB/onboard/o_m00626.htm",
  a3Cool:
    "https://www.manualesaudi.com/AudiA3/AudiA3-2014/en_GB/onboard/o_m00560.htm",
  a3Rear:
    "https://www.manualesaudi.com/AudiA3/AudiA3-2014/en_GB/onboard/o_m00213.htm",
  a4Rear:
    "https://www.manualesaudi.com/AudiA4/A42014/en_GB/onboard/o_m00205.htm",
  drive:
    "https://www.shiftbmw.com/wp-content/uploads/2022/11/12_E60-Driver-Information.pdf",
  e60Chart: "https://sicherungsbelegung.de/bmw/e60",
  oneMenu:
    "https://www.kfz-handbuch.de/bmw/1er-reihe/e87/652fdd77d97a8559041313?p=53",
  oneChart:
    "https://www.kfz-handbuch.de/bmw/1er-reihe/e81-e87-e82-e88-facelift/65300de35f61d479334764?p=188",
  oneCool:
    "https://www.kfz-handbuch.de/bmw/1er-reihe/e87/652fdd77d97a8559041313?p=104",
  oneRear:
    "https://www.kfz-handbuch.de/bmw/1er-reihe/e87/652fdd77d97a8559041313?p=107",
  oneLamp:
    "https://www.kfz-handbuch.de/bmw/1er-reihe/e87/652fdd77d97a8559041313?p=108",
  e91Rear:
    "https://www.kfz-handbuch.de/bmw/3er-reihe/e90-e91-e92-e93/65e1e3b18fe1e355378883?p=129",
};
function maintenance(label: string, body: string): Guide[] {
  const rows: Guide[] = [];
  const page = (url: string, p: number) => url + "#page=" + p;
  const due = (url: string, ...path: string[]) =>
    rows.push(
      guide(label, url, "due", t.due, t.display, [t.parked, ...path, t.record]),
    );
  const fuse = (url: string, where: string, socket = false) =>
    rows.push(
      guide(
        label,
        url,
        "fuse",
        socket ? t.socket : t.map,
        t.book,
        [t.readOnly, where, t.verify],
        "Elektrik",
      ),
    );
  const fluid = (url: string, ...check: string[]) =>
    rows.push(
      guide(
        label,
        url,
        "coolant",
        t.coolant,
        t.safetyTools,
        [t.cold, ...check, t.loss],
        "Kühlung",
      ),
    );
  const back = (url: string, release: string) =>
    rows.push(
      guide(label, url, "rear", t.rear, t.rearTool, [
        t.lift,
        t.arm,
        release,
        t.lower,
      ]),
    );
  const high = (url: string, wire = false) =>
    rows.push(
      guide(
        label,
        url,
        "high",
        t.high,
        t.beamTool,
        wire
          ? [t.wireSafe, t.wireSwap, t.wireEnd]
          : [t.highSafe, t.beamOpen, t.beamIn],
        "Elektrik",
      ),
    );
  const r = maintenanceSources;
  const b = seriesSources;
  switch (body) {
    case "Golf VIII CD1":
      due(b.b2, t.g8Menu);
      break;
    case "A6 C7 4G2":
      due(b.s3, t.audio);
      fluid(b.a1, t.external);
      fuse(b.a2, t.a4Fuse);
      break;
    case "F30":
      due(b.s4, t.idrive);
      fuse(b.a6, t.trunk);
      fluid(b.a4, t.external);
      break;
    case "F10":
      due(b.s5, t.idrive);
      fuse(b.y7, t.trunk);
      break;
    case "W176":
      due(page(b.s6, 331), t.assyst);
      fuse(page(b.s6, 359), t.aMap);
      fluid(page(b.s6, 329), t.cap, t.bar);
      back(page(b.s6, 135), t.twoClip);
      break;
    case "W205":
    case "W213": {
      const c = body === "W205",
        url = c ? b.s7 : b.s8;
      due(page(url, c ? 398 : 392), t.newAssyst);
      fuse(page(url, 429), t.mbMap);
      fluid(page(url, c ? 396 : 398), t.cap, t.bar);
      break;
    }

    case "Golf VII 5G1":
    case "Golf VII Variant BA5":
      due(page(r.golf, 11), t.vwMenu);
      fuse(page(r.golfChart, 685), t.gFuse, true);
      fluid(page(r.golf, 117), t.external, t.seam);
      back(r.golfRear, t.button);
      break;
    case "Passat B8 3G2":
    case "Passat B8 Variant 3G5":
      due(page(r.passat, 13), t.vwMenu);
      fuse(page(r.passatChart, 122), t.pFuse, true);
      fluid(page(r.passat, 99), t.external, t.seam);
      if (body.endsWith("3G5")) back(page(r.passatRear, 4), t.clip);
      break;
    case "A3 8VS":
    case "A3 Sportback 8VA":
      due(r.a3Menu, t.a3Menu);
      fuse(r.a3Chart, t.aFuse, true);
      fluid(r.a3Cool, t.external);
      if (body.endsWith("8VA")) back(r.a3Rear, t.rearFit);
      break;
    case "A4 B8 8K2":
    case "A4 B8 Avant 8K5":
      due(page(sources.audi, 27), t.a4Menu);
      fuse(page(sources.audi, 302), t.a4Fuse);
      fluid(page(sources.audi, 263), t.external);
      if (body.endsWith("8K5")) back(r.a4Rear, t.rearFit);
      break;
    case "E60":
      due(page(r.drive, 10), t.driveMenu);
      fuse(r.e60Chart, t.fiveMap);
      break;
    case "E87":
      due(r.oneMenu, t.stalk);
      fuse(r.oneChart, t.oneMap);
      fluid(r.oneCool, t.cap, t.neck);
      back(r.oneRear, t.spring);
      high(r.oneLamp, true);
      break;
    case "E90":
    case "E91 Touring":
      due(page(sources.bmw, 69), t.stalk);
      fuse(page(sources.bmw, 194), t.gloveMap);
      fluid(page(sources.bmw, 184), t.cap, t.neck);
      if (body === "E91 Touring") back(r.e91Rear, t.rearFit);
      break;
    case "W169":
      due(page(sources.k7, 195), t.standard);
      fuse(page(sources.k7, 274), t.footMap);
      fluid(page(sources.k7, 178), t.cap, t.bar);
      back(page(sources.k7, 255), t.turnRear);
      break;
    case "W204":
    case "W212": {
      const c = body === "W204",
        url = c ? sources.k8 : sources.k9;
      due(page(url, c ? 337 : 352), ...(c ? [t.four] : []), t.assyst);
      fuse(page(url, c ? 368 : 379), t.bootMap);
      fluid(page(url, c ? 342 : 351), t.cap, t.bar);
      high(page(url, c ? 140 : 139));
      break;
    }
  }
  return rows;
}

const vwGuides = (label: string) => [
  cabin(label, golf),
  guide(
    label,
    "https://club.autodoc.de/manuals/anleitung-vw-golf-7-luftfilter-wechseln-24082",
    "intake",
    t.intake,
    t.intakeTool,
    intakeSteps,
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
function series(
  brand: string,
  model: string,
  body: string,
  from: number,
  to: number,
  petrol: string[],
  diesel: string[],
) {
  return [...petrol, ...diesel].map((engine) =>
    profile(
      brand,
      model,
      from,
      to,
      body + " · " + engine,
      engine.match(/\d\.\d/)![0],
      () => [],
      petrol.includes(engine) ? "Benzin" : "Diesel",
    ),
  );
}
function profile(
  brand: string,
  model: string,
  from: number,
  to: number,
  label: string,
  litres: string,
  make: (label: string) => Guide[],
  fuel = litres ? "Diesel" : "Elektro",
  scope: "standard" | "edition" | "comparison" | "handbook" = "standard",
) {
  return {
    scope,
    fuel,
    brand,
    model,
    from,
    to,
    label,
    litres,
    guides:
      scope === "standard" ? [...make(label), ...extras(label)] : make(label),
  };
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
// An edition identifies controls and fittings. It makes no claim about engine compatibility.
const editionSources = {
  insignia:
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Insignia_B/2017_2022/2020/manual_user/ID-OINBOLSE1908-de_18_online.pdf",
  zafira:
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Zafira_C/2012_2017/2014/manual_user/om_zafira_tourer_kta-2722_4-de_eu_my14_ed0813_13_de_de_online%5BZafira_Tourer%5D.pdf",
  mokka:
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Mokka_X/2011_2016/2016/manual_user/om_mokka_kta-2749_5-de_eu_my16_ed0815_9_de_de_online%5B_mokka%5D.pdf",
  meriva:
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Meriva_B/2010_2015/2011_5/manual_user/Meriva_10_de.pdf",
  adam: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Adam/2013_2019/2018_5/manual_user/ID-OADAOLSE1803-de_17_online.pdf",
  vivaro:
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Vivaro_B/2014_2019/2019/manual_user/ID-OVIBOLSE1808-de_17_online.pdf",
  combo:
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Combo_E/2019_2025/2019_75/manual_user/ID-OCBEOLSE1905-de_7_online.pdf",
  karl: "https://public-servicebox.opel.com/OVddb/OV/de_DE/Karl/2015_2021/2019/manual_user/ID-OKAAOLSE1806-de_11_online.pdf",
  antara:
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Antara/2011_2016/2014_5/manual_user/om_antara_kta-2648_8-de_eu_my14_ed1113_7_de_de_online%5Bantara%5D.pdf",
  cascada:
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Cascada/2013_2018/2017/manual_user/ID-OCAAOLSE1608-de_17_online.pdf",
  gla: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-do/pdf/mercedes-gla-suv-2016-march-x156-owners-manual-1.pdf",
  glk: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-ca/pdf/mercedes-glk-suv-2014-august-x204-operators-manual-1.pdf",
  glc: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-do/pdf/mercedes-glc-suv-2016-april-x253-comand-owners-manual-1.pdf",
  cla: "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-jo/pdf/mercedes-cla-coupe-2016-march-c117-owners-manual-1.pdf",
  bclass:
    "https://static.oneweb.mercedes-benz.com/css-oom-assets/en-mt/pdf/mercedes-b-class-hatchback-2016-march-w246-owners-manual-1.pdf",
  a1: "https://www.manualesaudi.com/AudiA1/A12010/en_GB/onboard/o_m00061.htm",
  q3: "https://www.manualesaudi.com/AudiQ3/AudiQ32014/en_GB/onboard/o_m00098.htm",
  q5: "https://www.manualesaudi.com/AudiQ5/AudiQ52018/en_GB/ba/page_00717.htm",
  q7: "https://www.manualesaudi.com/AudiQ7/AudiQ72017/en_GB/ba/page_00797.htm",
  a1Key:
    "https://www.manualesaudi.com/AudiA1/A12010/en_GB/onboard/o_m00073.htm",
  q3Key:
    "https://www.manualesaudi.com/AudiQ3/AudiQ32014/en_GB/onboard/o_m00154.htm",
  q5Key:
    "https://www.manualesaudi.com/AudiQ5/AudiQ52018/en_GB/ba/page_00082.htm",
  q7Key:
    "https://www.manualesaudi.com/AudiQ7/AudiQ72017/en_GB/ba/page_00080.htm",
  x1: "https://www.kfz-handbuch.de/bmw/x1/u11/65143e6a75db0369846179?p=166",
  x3: "https://www.kfz-handbuch.de/bmw/x3/f25-facelift/652028aa9822e882492239?p=105",
  x5: "https://www.kfz-handbuch.de/bmw/x5/g05-f95/6540d80a5459c870954210?p=190",
  f40: "https://www.kfz-handbuch.de/bmw/1er-reihe/f40/65197d6d64aa1573992747?p=182",
  x1Key: "https://www.kfz-handbuch.de/bmw/x1/u11/65143e6a75db0369846179?p=74",
  x3Plan:
    "https://www.kfz-handbuch.de/bmw/x3/f25-facelift/652028aa9822e882492239?p=262",
  x5Key:
    "https://www.kfz-handbuch.de/bmw/x5/g05-f95/6540d80a5459c870954210?p=96",
  f40Key:
    "https://www.kfz-handbuch.de/bmw/1er-reihe/f40/65197d6d64aa1573992747?p=95",
  polo: "https://club.autodoc.de/pdf-manuals/club/vw/polo-v-schragheck-6r1-6c1/pollen-filter/pdf/DE-anleitung-vw-polo-v-schragheck-6r1-6c1-innenraumfilter-wechseln.pdf",
  tiguan:
    "https://club.autodoc.de/pdf-manuals/club/vw/tiguan-ii-ad1/pollen-filter/pdf/DE-anleitung-vw-tiguan-ii-ad1-innenraumfilter-wechseln.pdf",
  touran:
    "https://club.autodoc.de/pdf-manuals/club/1/1t1-1t2/cabin-air-filter/pdf/DE-Anleitung-VW-Touran-1T1-1T2-Innenraumfilter-wechseln.pdf",
  caddy:
    "https://club.autodoc.de/pdf-manuals/club/vw/caddy-iv-kastenwagen-saa-sah/pollen-filter/pdf/DE-anleitung-vw-caddy-iv-kastenwagen-saa-sah-innenraumfilter-wechseln.pdf",
  sharan:
    "https://club.autodoc.de/pdf-manuals/club/vw/sharan-ii-7n1-7n2/pollen-filter/pdf/DE-anleitung-vw-sharan-ii-7n1-7n2-innenraumfilter-wechseln.pdf",
  touareg:
    "https://club.autodoc.de/pdf-manuals/club/vw/touareg-7la-7l6-7l7/pollen-filter/pdf/DE-anleitung-vw-touareg-7la-7l6-7l7-innenraumfilter-wechseln.pdf",
  scirocco:
    "https://club.autodoc.de/pdf-manuals/club/vw/scirocco-iii-137-138/pollen-filter/pdf/DE-anleitung-vw-scirocco-iii-137-138-innenraumfilter-wechseln.pdf",
  poloFront:
    "https://club.autodoc.de/pdf-manuals/club/vw/polo-schragheck-6r1-6c1/wiper-blades/pdf/DE-anleitung-vw-polo-schragheck-6r1-6c1-scheibenwischer-vorne-wechseln.pdf",
  tiguanFront:
    "https://club.autodoc.de/pdf-manuals/club/vw/tiguan-ad1/wiper-blades/pdf/DE-anleitung-vw-tiguan-ad1-scheibenwischer-vorne-wechseln.pdf",
  caddyFront:
    "https://club.autodoc.de/pdf-manuals/club/vw/caddy-iv-kastenwagen-saa-sah/wiper-blades/pdf/DE-anleitung-vw-caddy-iv-kastenwagen-saa-sah-scheibenwischer-vorne-wechseln.pdf",
  sharanRear:
    "https://club.autodoc.de/pdf-manuals/club/vw/sharan-ii-7n1-7n2/wiper-blades/pdf/DE-anleitung-vw-sharan-ii-7n1-7n2-scheibenwischer-hinten-wechseln.pdf",
  sciroccoFront:
    "https://club.autodoc.de/pdf-manuals/club/vw/scirocco-iii-137-138/wiper-blades/pdf/DE-anleitung-vw-scirocco-iii-137-138-scheibenwischer-vorne-wechseln.pdf",
};
// PDF indices include covers. GT and Tigra are the MY 9.0 books issued in 2008.
const opelAT = [
  {
    model: "GT",
    year: 2009,
    label: "GT Roadster · MY 9.0 · KTA-2651/2-D",
    dip: 151,
    engines: "Z20NHH".split(" "),
    path: "gt/2008/manuals/gt-betriebsanleitung-my-9.pdf",
    remote: 21,
    plan: 141,
    lamp: 148,
    where: t.gtMap,
    steps: [t.gtLamp, t.atSwap, t.atScrews, t.ftTest],
  },
  {
    model: "Tigra",
    year: 2009,
    label: "Tigra TwinTop · MY 9.0 · KTA-2616/6-D",
    dip: 165,
    engines: "Z14XEP Z18XE Z13DT".split(" "),
    path: "tigra/2008/manuals/tigra-betriebsanleitung-my-9.pdf",
    remote: 25,
    plan: 142,
    lamp: 150,
    where: t.tigraMap,
    steps: [t.tigraLamp, t.atSwap, t.plateEnd],
  },
  {
    model: "Signum",
    year: 2007,
    label: "Signum · 2007 · AT",
    dip: 272,
    engines: "Z18XE Z18XER Z20NET Z22YH Z28NEL Z28NET Z19DTL Z19DT Z19DTH Z30DT".split(" "),
    path: "signum/2007/manuals/signum-betriebsanleitung-2007.pdf",
    remote: 33,
    plan: 249,
    lamp: 261,
    where: t.opThree,
    steps: [t.signumLamp, t.signumCell, t.atScrews, t.ftTest],
  },
  {
    model: "Vectra",
    year: 2007,
    label: "Vectra C · 2007 · AT",
    dip: 276,
    engines: "Z16XEP Z18XE Z18XER Z20NET Z22SE Z22YH Z28NEL Z28NET Z19DTL Z19DT Z19DTH Z30DT".split(" "),
    path: "vectra/2007/manuals/vectra-betriebsanleitung-2007.pdf",
    remote: 33,
    plan: 252,
    lamp: 265,
    where: t.opThree,
    steps: [t.vectraLamp, t.atSwap, t.atPlug, t.plateEnd],
  },
] as const;
function editionProfiles() {
  const result: ReturnType<typeof profile>[] = [];
  const add = (
    brand: string,
    model: string,
    year: number,
    label: string,
    make: (v: string) => Guide[],
  ) => {
    result.push(
      profile(brand, model, year, year, label, "", make, "", "edition"),
    );
  };
  const page = (book: string, n: number) => book + "#page=" + n;
  const key = (v: string, url: string, tool: string, ...steps: string[]) =>
    guide(
      v,
      url,
      "key",
      t.remote,
      tool,
      [t.child, ...steps, t.checkCell],
      "Elektrik",
    );
  const map = (v: string, url: string, where: string) =>
    guide(
      v,
      url,
      "fuse",
      t.map,
      t.book,
      [t.readOnly, where, t.slot, t.verify],
      "Elektrik",
    );
  const due = (v: string, url: string, ...path: string[]) =>
    guide(v, url, "due", t.due, t.display, [t.parked, ...path, t.record]);
  for (const a of audiEditions) {
    add("Audi", a.model, a.year, a.label, (v) => {
      const list = [
        due(v, a.due, t[a.menu]),
        guide(
          v,
          a.front,
          "front",
          t.front,
          "Passende Frontwischer · dickes Handtuch",
          [
            t[a.pos],
            t.hold,
            t.bmPress,
            ...(a.finish ? [t.auLower, t[a.finish]] : [t.finishArm]),
          ],
        ),
      ];
      if (a.cleanFront)
        list.push(
          guide(
            v,
            a.cleanFront,
            "au-clean-front",
            t.auClean,
            t.auClTools,
            [
              t.auClPark,
              t[a.pos],
              t.auClSafe,
              t.hold,
              t.auClWipe,
              a.finish ? t[a.finish] : t.auClMenu,
              t.auClTest,
            ],
            "Pflege",
          ),
        );
      if (a.key) {
        if (a.opening === "coinOpen")
          list.push(key(v, a.key, t.coin, t.coinOpen, t.up, t.snap));
        else
          list.push(
            key(
              v,
              a.key,
              t.matchCell,
              t[a.opening],
              a.opening === "auCap" ? t.auCapFit : t.a6Cell,
            ),
          );
      }
      if (a.plan)
        list.push(
          guide(
            v,
            a.plan,
            "fuse",
            t.map,
            t.book,
            [t.readOnly, t[a.location], t.auTable, t.verify],
            "Elektrik",
          ),
        );
      list.push(
        guide(
          v,
          a.windowReset.source,
          "au-window",
          t.opWindow,
          t.opWindowTools,
          [
            a.windowReset.trigger === "battery" ? t.auWinPower : t.auWinFault,
            t.opWindowSafe,
            t.auWinClose,
            t.auWinAgain,
            t.auWinCheck,
          ],
          "Elektrik",
        ),
      );
      return list;
    });
  }
  for (const a of opelAT) {
    const book =
      "https://www.opel.at/content/dam/opel/austria/service/manuals/" + a.path;
    add("Opel", a.model, a.year, a.label, (v) => [
      a.model === "GT"
        ? key(v, page(book, a.remote), t.gtTool, t.gtKey, t.up, t.atSync)
        : key(
            v,
            page(book, a.remote),
            "CR2032",
            t.atFold,
            t.opFold,
            t.cell,
            t.atSync,
          ),
      map(v, page(book, a.plan), a.where),
      guide(
        v,
        page(book, a.lamp),
        "lamp",
        t.lamp,
        t.atTools,
        [t.plateSafe, ...a.steps],
        "Elektrik",
      ),
      ...opelBladeCare(v, book),
      opelAtOil(v, book, a.dip, a.model),
    ]);
  }
  for (const edition of opelBooks) {
    const { model, year, label, book, remote, plan } = edition;
    add("Opel", model, year, label, (v) => {
      const list = opelCare(v, book, edition);
      if (remote) {
        const url = page(book, remote);
        switch (model) {
          case "Agila":
            list.push(key(v, url, t.agTool, t.agOpen, t.sameCell, t.agClose));
            break;
          case "Ampera":
            list.push(
              key(v, url, "CR2032", t.avoidStatic, t.opFold, t.cell, t.snap),
            );
            break;
          case "Crossland":
            list.push(
              key(v, url, t.crossTool, t.crossOpen, t.sameCell, t.snap),
            );
            break;
          case "Grandland":
            list.push(key(v, url, t.sameOnly, t.opBack, t.sameCell, t.snap));
            break;
          case "Movano":
            list.push(
              key(v, url, t.vivTool, t.vivOpen, t.sameCell, t.vivClose),
            );
            break;
        }
      }
      if (plan) list.push(map(v, page(book, plan), t.opPair));
      return list;
    });
  }
  for (const {
    model,
    year,
    issue,
    book,
    key: cell,
    front,
    rear: back,
    plan,
    aero,
    tiltRear,
    oil,
    plate,
    coolant,
    washer,
    optics,
    cowl,
    cleanFront,
    windowReset,
    backCover,
  } of vwBrasil) {
    add(
      "Volkswagen",
      model,
      year,
      model + " · Brasil · MY" + year + " · " + issue,
      (v) => {
        const list: Guide[] = [];
        if (front)
          list.push(
            guide(
              v,
              page(book, front),
              "front",
              t.front,
              "Passende Frontwischer · dickes Handtuch",
              aero
                ? [t.brAero, t.offArm, t.hold, t.brBlade, t.auLower]
                : [t.position, t.hold, t.brBlade, t.finishArm],
            ),
          );
        if (back)
          list.push(
            guide(v, page(book, back), "rear", t.rear, t.rearTool, [
              ...(aero ? [t.brAero] : []),
              t.lift,
              t.arm,
              tiltRear ? t.brTilt : t.brBlade,
              t.lower,
            ]),
          );
        if (cell)
          list.push(
            guide(
              v,
              page(book, cell),
              "key",
              t.brWorkshop,
              t.brTool,
              [
                t.brTech,
                t.child,
                backCover ? t.brBack : t.brCover,
                t.sameCell,
                t.snap,
                t.checkCell,
              ],
              "Elektrik",
            ),
          );
        if (plan) list.push(map(v, page(book, plan), t.brPanel));
        if (oil) list.push(brazilOil(v, book, oil));
        if (plate) {
          const methods = {
            screws: [t.brUnscrew, t.brDisconnect, t.brReconnect, t.atScrews],
            notch: [t.brNotch, t.brDisconnect, t.brReconnect, t.brSnapIn],
            twist: [t.brTab, t.lampSwap, t.brPushBack, t.brSnapIn],
            plug: [t.brTab, t.brHarness, t.brPlugIn, t.brSnapIn],
          };
          const work =
            "first" in plate
              ? [
                  ...(plate.release === "arrow"
                    ? [t.brArrow, t.brReverse]
                    : [
                        plate.release === "left"
                          ? t.brPressLeft
                          : t.brPressRight,
                        t.lampSwap,
                        t.brLock,
                        plate.first === "left" ? t.brSpringR : t.brSpringL,
                      ]),
                  plate.first === "left" ? t.brLeftFirst : t.brRightFirst,
                ]
              : methods[plate.release];
          list.push(
            guide(
              v,
              page(book, plate.page),
              "lamp",
              t.lamp,
              plate.release === "screws" ? t.atTools : t.lampTool,
              [
                plate.release === "notch" ||
                (plate.release === "twist" && model === "Virtus")
                  ? t.brSecure
                  : t.brPark,
                t.plateSafe,
                t.brGlass,
                ...work,
                t.ftTest,
              ],
              "Elektrik",
            ),
          );
        }
        if (coolant)
          list.push(
            guide(
              v,
              page(book, coolant),
              "vw-level",
              t.coolant,
              t.safetyTools,
              [t.brTank, t.cold, t.brScale, t.external, t.loss, t.brLevelEnd],
              "Kühlung",
            ),
          );
        if (washer) {
          const alcohol = washer.method === "screenAlcohol";
          list.push(
            guide(
              v,
              page(book, washer.page),
              "vw-wash",
              t.opWash,
              alcohol ? t.brWashTools : t.opWashTools,
              [
                t.opWashPark,
                t.opWashFind,
                t.brWashCheck,
                ...(washer.method === "standard" ? [] : [t.brWashScreen]),
                t.brWashProduct,
                ...(alcohol ? [t.brWashBase] : []),
                t.opWashMix,
                t.opWashFill,
              ],
            ),
          );
        }
        if (windowReset) {
          const { hold, page: windowPage } = windowReset;
          const firstPull = {
            atLeastOne: t.brWinOne,
            overTwo: t.brWinTwo,
            several: t.brWinSeveral,
          };
          list.push(
            guide(
              v,
              page(book, windowPage),
              "vw-window",
              t.opWindow,
              t.opWindowTools,
              [
                t.opWindowScope,
                t.opWindowSafe,
                hold === "atLeastOne" ? t.brWinClosed : t.brWinStart,
                firstPull[hold],
                t.brWinAgain,
                t.brWinEnd,
              ],
              "Elektrik",
            ),
          );
        }
        if (cleanFront) {
          const { method, page: cleanPage } = cleanFront;
          const cloth = method === "aeroCloth" || method === "downCloth";
          const prep =
            method === "aeroCloth"
              ? [t.brAero, t.offArm]
              : [
                  method === "singleSponge" ? t.brClSingle : t.brClDown,
                  t.auClSafe,
                ];
          list.push(
            guide(
              v,
              page(book, cleanPage),
              "vw-clean-front",
              t.auClean,
              cloth ? t.brClSoft : t.brClDamp,
              [
                t.auClPark,
                ...prep,
                t.hold,
                cloth ? t.brClCloth : t.brClSponge,
                t.brClLower,
                t.auClTest,
              ],
              "Pflege",
            ),
          );
        }
        if (optics) {
          const source = page(book, optics.page);
          const fox = optics.method === "foxLens";
          list.push(
            guide(
              v,
              source,
              "vw-camera",
              t.opCamera,
              fox ? t.brFoxTools : t.brOptTools,
              [
                t.opCamSafe,
                t.brLensAccess,
                t.opCamReach,
                ...(fox ? [t.brFoxLens] : [t.brOptPrep, t.opCamWipe]),
                t.opCamCheck,
              ],
              "Pflege",
            ),
          );
          if (!fox)
            list.push(
              guide(
                v,
                source,
                "sensors",
                t.sensorTitle,
                t.brOptTools,
                [t.brParkFind, t.brOptPrep, t.brParkWipe],
                "Pflege",
              ),
            );
        }
        if (cowl)
          list.push(
            guide(
              v,
              page(book, cowl),
              "inlet",
              t.brCowl,
              t.brCowlTools,
              [t.brCowlSafe, t.brCowlFind, t.brCowlRemove, t.brCowlStop],
              "Pflege",
            ),
          );
        return list.map((g) => ({ ...g, steps: [t.brOnly, ...g.steps] }));
      },
    );
  }
  const r = editionSources;
  for (const [model, series, year, url, keyPage, planPage, where] of [
    ["Insignia", "Insignia B", 2020, r.insignia, 24, 270, t.opPair],
    ["Zafira", "Zafira Tourer C", 2014, r.zafira, 24, 253, t.opThree],
    ["Mokka", "Mokka A", 2016, r.mokka, 23, 190, t.opThree],
    ["Meriva", "Meriva B", 2011, r.meriva, 21, 170, t.opThree],
    ["Adam", "ADAM", 2018, r.adam, 24, 191, t.two],
    ["Vivaro", "Vivaro B", 2019, r.vivaro, 24, 194, t.vivMap],
    ["Combo", "Combo E", 2019, r.combo, 25, 243, t.opPair],
    ["Karl", "KARL", 2019, r.karl, 22, 148, t.opPair],
    ["Antara", "Antara", 2014, r.antara, 23, 179, t.opPair],
    ["Cascada", "Cascada", 2017, r.cascada, 24, 215, t.opThree],
  ] as const) {
    const issue =
      (
        {
          Meriva: "2011.5",
          Adam: "2018.5",
          Combo: "2019.75",
          Antara: "2014.5",
        } as Record<string, string>
      )[model] || year;
    add("Opel", model, year, series + " · " + issue, (v) => {
      const source = page(url, keyPage);
      const remote =
        model === "Insignia"
          ? key(v, source, "CR2032", t.opBlade, t.cell, t.closeKey)
          : model === "Vivaro"
            ? key(v, source, t.vivTool, t.vivOpen, t.sameCell, t.vivClose)
            : model === "Combo"
              ? key(v, source, t.sameOnly, t.opBack, t.sameCell, t.snap)
              : guide(
                  v,
                  source,
                  "key",
                  t.key,
                  "CR2032",
                  [
                    t.protect,
                    model === "Cascada" ? t.side : t.opFold,
                    t.cell,
                    t.syncBook,
                    t.checkCell,
                  ],
                  "Elektrik",
                );
      return [remote, map(v, page(url, planPage), where), ...opelCare(v, url)];
    });
  }
  for (const [model, series, year, url, keyPage, duePage, planPage, where] of [
    ["GLA", "X156", 2016, r.gla, 85, 305, 330, t.aMap],
    ["GLK", "X204", 2014, r.glk, 91, 344, 370, t.toolMap],
    ["GLC", "X253", 2016, r.glc, 89, 345, 370, t.mbMap],
    ["CLA", "C117", 2016, r.cla, 82, 288, 312, t.aMap],
    ["B-Klasse", "W246", 2016, r.bclass, 85, 294, 319, t.aMap],
  ] as const) {
    const issue =
      model === "GLK" ? "08/2014" : model === "GLC" ? "04/2016" : "03/2016";
    const locale = new URL(url).pathname.split("/")[2];
    add(
      "Mercedes-Benz",
      model,
      year,
      series + " · " + issue + " · " + locale,
      (v) => [
        key(v, page(url, keyPage), "CR2025", t.mbKey, t.up, t.closeKey),
        due(
          v,
          page(url, duePage),
          ...(model === "GLK"
            ? [t.buttons12, t.assyst]
            : [model === "GLC" ? t.newAssyst : t.assyst]),
        ),
        map(v, page(url, planPage), where),
        ...mercedesCare(v, url),
      ],
    );
  }
  for (const [model, year, menu, remote, path] of [
    ["A1", 2010, r.a1, r.a1Key, t.a1Menu],
    ["Q3", 2014, r.q3, r.q3Key, t.audio],
    ["Q5", 2018, r.q5, r.q5Key, t.qMenu],
    ["Q7", 2017, r.q7, r.q7Key, t.qMenu],
  ] as const)
    add("Audi", model, year, model + " · MMI " + year, (v) => [
      due(v, menu, path),
      model === "A1" || model === "Q3"
        ? key(
            v,
            remote,
            t.coin,
            t.coinOpen,
            model === "A1" ? t.coinDown : t.up,
            t.snap,
          )
        : key(v, remote, t.matchCell, t.drawer, t.a6Cell),
    ]);
  for (const [model, series, year, menu, other, path] of [
    ["X1", "U11", 2022, r.x1, r.x1Key, t.bmApps],
    ["X3", "F25 LCI", 2016, r.x3, r.x3Plan, t.bmMy],
    ["X5", "G05", 2021, r.x5, r.x5Key, t.bmCar],
    ["1er", "F40", 2022, r.f40, r.f40Key, t.bmCar],
  ] as const)
    add(
      "BMW",
      model,
      year,
      series + " · " + (model === "1er" ? "02" : "06") + "/" + year,
      (v) => [
        due(v, menu, path, t.bmStatus),
        model === "X3"
          ? map(v, other, t.trunk)
          : model === "X1"
            ? key(v, other, "CR2032", t.bmTray, t.bmDown)
            : key(v, other, t.bmTool, t.bmLift, t.up, t.closeKey),
      ],
    );
  for (const entry of bmwEditions) {
    const { model, year, code, issue, book, kind, menu } = entry;
    add("BMW", model, year, code + " · " + model + " · " + issue, (v) => {
      const source = (n: number) => book + "?p=" + n;
      const remote = source(entry.key);
      const list = [
        due(v, source(entry.due), t[menu], t.bmStatus),
        kind === "lift"
          ? key(v, remote, t.bmTool, t.bmTake, t.bmLift, t.up, t.closeKey)
          : key(
              v,
              remote,
              "CR2032",
              kind === "side" ? t.bmSide : t.bmTray,
              t.bmDown,
            ),
      ];
      if (entry.front)
        list.push(
          guide(
            v,
            source(entry.front),
            "front",
            t.front,
            "Passende Frontwischer · dickes Handtuch",
            [t.position, t.hold, t[entry.wiper], t.finishArm],
          ),
        );
      if (entry.back)
        list.push(
          guide(v, source(entry.back), "rear", t.rear, t.rearTool, [
            t.lift,
            ...(entry.rear === "rearFit" ? [t.arm] : []),
            t[entry.rear],
            t.lower,
          ]),
        );
      if (entry.lens)
        list.push(
          guide(
            v,
            source(entry.lens),
            "bm-lens",
            t.bmLens,
            t.bmLensTools,
            [t.bmLensPark, t.bmLensFind, t.bmLensDab, t.bmLensWipe],
            "Pflege",
          ),
        );
      if (entry.washer) {
        const { page, minimum, access } = entry.washer;
        list.push(
          guide(v, source(page), "bm-wash", t.opWash, t.bmWashTools, [
            t.bmWashSafe,
            t.bmWashProtect,
            t.bmWashMix,
            minimum === 1 ? t.bmWashOne : t.bmWashTwo,
            ...(access === "badge"
              ? [t.bmWashBadge, t.bmWashPour]
              : [
                  t.bmWashHood,
                  access === "neck" ? t.bmWashNeck : t.bmWashPour,
                  t.bmWashEnd,
                ]),
          ]),
        );
      }
      return list;
    });
  }
  // VW comparison guides are restricted to the listed body and engine.
  for (const [model, body, from, to, engines, filter, wiper] of [
    [
      "Polo",
      "Polo V 6R1",
      2011,
      2013,
      ["1.2 TSI", "1.6 TDI", "1.2 TDI", "1.4 MPI"],
      r.polo,
      r.poloFront,
    ],
    [
      "Tiguan",
      "Tiguan II AD1",
      2018,
      2019,
      ["2.0 TDI"],
      r.tiguan,
      r.tiguanFront,
    ],
    ["Touran", "Touran I 1T2", 2008, 2009, ["2.0 TDI"], r.touran, null],
    [
      "Caddy",
      "Caddy IV Cargo SAA",
      2017,
      2019,
      ["2.0 TDI", "1.4 TSI"],
      r.caddy,
      r.caddyFront,
    ],
    [
      "Sharan",
      "Sharan II 7N1",
      2012,
      2014,
      ["1.4 TSI", "2.0 TDI", "2.0 TSI"],
      r.sharan,
      r.sharanRear,
    ],
    ["Touareg", "Touareg I 7L6", 2008, 2009, ["3.0 V6 TDI"], r.touareg, null],
    [
      "Scirocco",
      "Scirocco III 137",
      2011,
      2013,
      ["1.4 TSI", "2.0 TDI", "2.0 TSI"],
      r.scirocco,
      r.sciroccoFront,
    ],
  ] as const) {
    for (const engine of engines) {
      const polo = model === "Polo",
        tour = model === "Touran",
        suv = model === "Touareg";
      result.push(
        profile(
          "Volkswagen",
          model,
          from,
          to,
          body + " · " + engine,
          engine.slice(0, 3),
          (v) => {
            const rows = [
              cabin(v, page(filter, 2), suv ? t.touaregTools : t.filterTool, [
                t.fit,
                ...(suv
                  ? [t.foot, t.touaregIn]
                  : [polo ? t.poloIn : tour ? t.tourIn : t.vwFoot]),
                t.airflow,
                t.insert,
                suv
                  ? t.footClose
                  : polo
                    ? t.poloOut
                    : tour
                      ? t.tourOut
                      : t.vwEnd,
                t.fan,
              ]),
            ];
            if (model === "Sharan")
              rows.push(
                guide(
                  v,
                  page(
                    "https://club.autodoc.de/pdf-manuals/club/vw/sharan-ii-7n1-7n2/air-filter/pdf/DE-anleitung-vw-sharan-ii-7n1-7n2-luftfilter-wechseln.pdf",
                    2,
                  ),
                  "intake",
                  t.air,
                  t.tool27,
                  [t.fit, t.cool, t.t27, t.seal, t.fasten, t.endBox],
                  "Motor",
                ),
              );
            if (wiper) {
              const source = page(wiper, 2);
              const pry = model === "Scirocco";
              rows.push(
                model === "Sharan"
                  ? guide(v, source, "rear", t.rear, t.rearTool, [
                      t.lift,
                      t.arm,
                      t.clip,
                      t.lower,
                    ])
                  : guide(
                      v,
                      source,
                      "front",
                      t.front,
                      pry
                        ? t.passTool
                        : "Passende Frontwischer · dickes Handtuch",
                      [
                        t.park,
                        t.position,
                        t.hold,
                        pry ? t.passClip : t.clip,
                        t.finishArm,
                      ],
                    ),
              );
            }
            return rows;
          },
          /TSI|MPI/.test(engine) ? "Benzin" : "Diesel",
          "comparison",
        ),
      );
    }
  }
  return result;
}

// These additional engines get handbook procedures only. Never infer a filter fit from the chassis.
// BMW 01 40 0 159 215, engine table PDF p. 203. Keep separate from later E9x profiles.
function earlyE90(v: string) {
  return [
    guide(
      v,
      sources.bmw + "#page=191",
      "repeater",
      t.opSideTitle,
      t.e90Lamp,
      [t.e90Book, t.opSideSafe, t.e90Slide, t.e90Swap, t.opSideCheck],
      "Elektrik",
    ),
    guide(v, sources.bmw + "#page=55", "bm-wash", t.opWash, t.e90Fluid, [
      t.e90Book,
      t.bmWashSafe,
      t.bmWashProtect,
      t.e90Mix,
      t.bmWashHood,
      t.e90Find,
      t.bmWashPour,
      t.bmWashEnd,
    ]),
    guide(
      v,
      sources.bmw + "#page=191",
      "e90-reverse",
      t.e90Reverse,
      t.e90ReverseKit,
      [
        t.e90Book,
        t.plateSafe,
        t.e90ReverseFind,
        t.e90ReverseOpen,
        t.e90ReverseSwap,
        t.e90ReverseEnd,
      ],
      "Elektrik",
    ),
    guide(
      v,
      sources.bmw + "#page=191",
      "e90-fog",
      t.e90Fog,
      t.e90FogKit,
      [
        t.e90Book,
        t.plateSafe,
        t.e90FogFind,
        t.e90ReverseOpen,
        t.e90FogSwap,
        t.e90FogEnd,
      ],
      "Elektrik",
    ),
  ];
}
// Audi A4 English 09/2007, PDF pp. 325–329. Wiper menu on p. 69, cleaning on p. 70.
function a4Saloon08(v: string) {
  const page = (n: number) => sources.audi + "#page=" + n;
  return [
    guide(
      v,
      page(57),
      "au-window",
      t.opWindow,
      t.opWindowTools,
      [
        t.a4Scope08,
        t.auWinPower,
        t.opWindowSafe,
        t.parked,
        t.auWinClose,
        t.auWinAgain,
        t.auWinCheck,
      ],
      "Elektrik",
    ),
    guide(
      v,
      page(70),
      "au-clean-front",
      t.auClean,
      t.auClTools,
      [
        t.a4Scope08,
        t.auClPark,
        t.audiPos,
        t.auClSafe,
        t.hold,
        t.auClWipe,
        t.auClMenu,
        t.auClTest,
      ],
      "Pflege",
    ),
    guide(v, page(269), "au-wash", t.opWash, t.opWashTools, [
      t.a4Scope08,
      t.bmWashSafe,
      t.bmWashProtect,
      t.a4WashMix,
      t.opWashMix,
      t.bmWashHood,
      t.a4Reservoir,
      t.opWashFill,
    ]),
    guide(v, page(316), "a4-reverse", t.e90Reverse, t.a4W16W,
      [t.a4Scope08, t.plateSafe, t.a4Park, t.a4Carrier, t.a4Plug, t.a4LidClose], "Elektrik"),
    guide(v, page(316), "a4-fog", t.e90Fog, t.a4H21W,
      [t.a4Scope08, t.plateSafe, t.a4Park, t.a4Carrier, t.a4Lock, t.a4LidClose], "Elektrik"),
  ];
}
function handbookRange(
  brand: string,
  model: string,
  body: string,
  from: number,
  to: number,
  petrol: string[],
  diesel: string[],
) {
  return [...petrol, ...diesel].map((engine) => {
    const label = body + " · " + engine;
    return profile(
      brand,
      model,
      from,
      to,
      label,
      engine.match(/\d\.\d/)![0],
      (v) => [
        ...extras(v).filter(
          (g) =>
            /^(svc-)(key|front|rear|beam|high|lamp|coolant|due|fuse|mat|stick|inlet|sensors)$/.test(
              g.id,
            ) && !g.source.includes("autodoc."),
        ),
        ...(brand === "BMW" && body === "E90" && from === 2005 && to === 2006
          ? earlyE90(v)
          : []),
        ...(brand === "Audi" &&
        body === "A4 B8 8K2" &&
        from === 2008 &&
        to === 2008
          ? a4Saloon08(v)
          : []),
      ],
      petrol.includes(engine) ? "Benzin" : "Diesel",
      "handbook",
    );
  });
}
const handbookEngines = [
  ...handbookRange(
    "Mercedes-Benz",
    "A-Klasse",
    "W169",
    2008,
    2008,
    ["A 150 1.5", "A 170 1.7", "A 200 2.0 100 kW", "A 200 Turbo 2.0 142 kW"],
    ["A 160 CDI 2.0"],
  ),
  ...handbookRange(
    "Mercedes-Benz",
    "A-Klasse",
    "W176",
    2016,
    2016,
    ["A 160 1.6", "A 220 4MATIC 2.0", "A 250 2.0", "A 250 4MATIC 2.0"],
    [
      "A 160 d 1.5",
      "A 180 d 1.5",
      "A 200 d 2.1",
      "A 200 d 4MATIC 2.1",
      "A 220 d 2.1",
      "A 220 d 4MATIC 2.1",
    ],
  ),
  ...handbookRange(
    "Mercedes-Benz",
    "C-Klasse",
    "W204",
    2011,
    2011,
    ["C 180 1.8"],
    [],
  ),
  ...handbookRange(
    "Mercedes-Benz",
    "C-Klasse",
    "W204",
    2011,
    2013,
    ["C 200 1.8", "C 250 1.8", "C 350 3.5", "C 350 4MATIC 3.5"],
    [
      "C 220 CDI 2.1",
      "C 250 CDI 2.1",
      "C 250 CDI 4MATIC 2.1",
      "C 300 CDI 4MATIC 3.0",
    ],
  ),
  ...handbookRange(
    "Mercedes-Benz",
    "C-Klasse",
    "W205",
    2015,
    2015,
    [],
    [
      "C 180 BlueTEC 1.6",
      "C 220 BlueTEC 2.1",
      "C 250 BlueTEC 2.1",
      "C 250 BlueTEC 4MATIC 2.1",
    ],
  ),
  ...handbookRange(
    "Mercedes-Benz",
    "E-Klasse",
    "W212",
    2012,
    2012,
    [],
    ["E 220 CDI 2.1", "E 250 CDI 2.1"],
  ),
  ...handbookRange(
    "Mercedes-Benz",
    "E-Klasse",
    "W213",
    2018,
    2018,
    [],
    ["E 350 d 3.0 190 kW"],
  ),
  ...handbookRange(
    "BMW",
    "3er",
    "E90",
    2005,
    2006,
    ["320i 2.0 110 kW", "325i 2.5 160 kW", "330i 3.0 190 kW"],
    ["320d 2.0 120 kW"],
  ),
  ...handbookRange(
    "Audi",
    "A4",
    "A4 B8 8K2",
    2008,
    2008,
    ["1.8 TFSI 118 kW", "3.2 FSI quattro 195 kW"],
    ["2.0 TDI 105 kW", "2.7 TDI 140 kW", "3.0 TDI quattro 176 kW"],
  ),
];

// PDF indices include covers. A change of edition changes the citation, not
// the number of assignments. Only the listed US body styles and fittings are covered.
type FortwoBook = {
  oilAccess?: number;
  washer?: number;
  room: number;
  repeater?: number;
  lamp?: number;
  key?: number;
  front?: number;
  rear: number;
  fuse: number;
  due?: number;
};
type FortwoRange = {
  series: "451" | "453";
  electric: boolean;
  years: Record<number, FortwoBook>;
};
const fortwoRanges: FortwoRange[] = [
  {
    series: "451",
    electric: false,
    years: {
      2009: {
        oilAccess: 113,
        due: 94,
        washer: 118,
        room: 176,
        repeater: 174,
        lamp: 175,
        key: 169,
        front: 177,
        rear: 178,
        fuse: 198,
      },
      2010: {
        oilAccess: 109,
        due: 90,
        washer: 114,
        room: 172,
        repeater: 170,
        lamp: 171,
        key: 165,
        front: 173,
        rear: 174,
        fuse: 194,
      },
      2011: {
        oilAccess: 121,
        due: 93,
        washer: 126,
        room: 188,
        repeater: 186,
        lamp: 187,
        key: 181,
        front: 189,
        rear: 190,
        fuse: 209,
      },
      2012: {
        oilAccess: 119,
        due: 93,
        washer: 124,
        room: 186,
        repeater: 184,
        lamp: 185,
        key: 179,
        front: 187,
        rear: 188,
        fuse: 210,
      },
      2013: {
        oilAccess: 119,
        due: 92,
        washer: 125,
        room: 186,
        repeater: 184,
        lamp: 185,
        key: 179,
        front: 187,
        rear: 188,
        fuse: 210,
      },
      2014: {
        oilAccess: 119,
        due: 92,
        washer: 125,
        room: 186,
        repeater: 184,
        lamp: 185,
        key: 179,
        front: 187,
        rear: 188,
        fuse: 209,
      },
      2015: {
        oilAccess: 119,
        due: 92,
        washer: 125,
        room: 186,
        repeater: 184,
        lamp: 185,
        key: 179,
        front: 187,
        rear: 188,
        fuse: 209,
      },
    },
  },
  {
    series: "451",
    electric: true,
    years: {
      2013: {
        due: 91,
        washer: 122,
        room: 180,
        repeater: 178,
        lamp: 179,
        key: 173,
        front: 181,
        rear: 182,
        fuse: 203,
      },
      2014: {
        due: 95,
        washer: 128,
        room: 187,
        repeater: 185,
        lamp: 186,
        key: 180,
        front: 188,
        rear: 189,
        fuse: 210,
      },
      2015: {
        due: 95,
        washer: 128,
        room: 187,
        repeater: 185,
        lamp: 186,
        key: 180,
        front: 188,
        rear: 189,
        fuse: 210,
      },
    },
  },
  {
    series: "453",
    electric: false,
    years: {
      2016: { oilAccess: 151, washer: 155, room: 76, key: 54, rear: 78, fuse: 177, due: 156 },
    },
  },
  {
    series: "453",
    electric: true,
    years: {
      2017: { room: 164, lamp: 164, front: 150, rear: 150, fuse: 190, due: 88 },
      2018: { room: 175, lamp: 175, front: 160, rear: 160, fuse: 202, due: 97 },
    },
  },
];
function fortwoProfiles(year: number) {
  return fortwoRanges
    .filter((r) => r.years[year])
    .flatMap(({ series, electric, years }) => {
      const pages = years[year];
      const old = series === "451";
      const file = !electric
        ? "owners_manual"
        : old
          ? "ev_owners_manual"
          : year === 2017
            ? "smart_owners_manual"
            : "eq_smart_owners_manual";
      const page = (i: number) =>
        "https://www.mbusa.com/content/dam/mb-nafta/us/smart/manuals/" +
        year +
        "/" +
        file +
        ".pdf#page=" +
        i;
      const range = Object.keys(years).map(Number);
      // The 2016 US manual does not establish Cabrio coverage.
      const bodies = year === 2016 ? ["Coupé"] : ["Coupé", "Cabrio"];
      return bodies.map((body) => {
        const market = body === "Cabrio" ? t.usFortwoCabrio : t.usFortwo;
        return {
          yearlySources: true,
          ...profile(
            "Smart",
            "fortwo",
            Math.min(...range),
            Math.max(...range),
            series +
              " · " +
              body +
              " · " +
              (electric ? "Elektro" : "Benzin") +
              " · US",
            "",
            (label) => {
              const list: Guide[] = [];
              if (!old && !electric && year === 2016 && body === "Coupé" && pages.oilAccess)
                list.push(fortwo453Oil(label, page(pages.oilAccess)));
              if (old && !electric && pages.oilAccess)
                list.push(fortwoOil(label, page(pages.oilAccess), market, year));
              if (pages.key)
                list.push(
                  guide(
                    label,
                    page(pages.key),
                    "key",
                    t.remote,
                    old ? t.ftCR2016 : t.ftCR2032,
                    [
                      market,
                      t.child,
                      old ? t.ftOpen : t.coinOpen,
                      t.ftClean,
                      old ? t.sameCell : t.up,
                      old ? t.ftClose : t.snap,
                      t.checkCell,
                    ],
                    "Elektrik",
                  ),
                );
              if (pages.front)
                list.push(
                  guide(
                    label,
                    page(pages.front),
                    "front",
                    t.front,
                    "Passende Frontwischer · dickes Handtuch",
                    [
                      market,
                      t.offArm,
                      t.hold,
                      ...(old ? [t.ftSpring, t.ftTab] : [t.ftHook, t.ftFit]),
                      t.auLower,
                    ],
                  ),
                );
              // Each 451 manual gives cleaning and replacement on the same PDF page.
              if (old && pages.front)
                list.push(
                  guide(
                    label,
                    page(pages.front),
                    "ft-clean-front",
                    t.auClean,
                    t.ft451Tools,
                    [
                      market,
                      t.auClPark,
                      t.offArm,
                      t.hold,
                      t.ft451Clean,
                      t.brClLower,
                      t.auClTest,
                    ],
                    "Pflege",
                  ),
                );
              if (body === "Coupé")
                list.push(
                  guide(label, page(pages.rear), "rear", t.rear, t.rearTool, [
                    market,
                    t.lift,
                    t.offArm,
                    ...(old || electric
                      ? [t.arm, t.ftBack]
                      : [t.unclip, t.ftFit]),
                    ...(old || !electric ? [t.ftAlign] : []),
                    t.lower,
                  ]),
                );
              list.push(
                guide(
                  label,
                  page(pages.fuse),
                  "fuse",
                  t.map,
                  t.book,
                  [market, t.readOnly, t.ftChart, t.verify],
                  "Elektrik",
                ),
              );
              if (pages.due)
                list.push(
                  old
                    ? guide(
                        label,
                        page(pages.due),
                        "due",
                        t.ft451Due,
                        t.display,
                        [
                          market,
                          electric ? t.ft451EV : t.ft451Gas,
                          t.ft451Note,
                        ],
                      )
                    : guide(label, page(pages.due), "due", t.due, t.display, [
                        market,
                        t.parked,
                        t.ftDue,
                        t.record,
                      ]),
                );
              if (pages.lamp)
                list.push(
                  guide(
                    label,
                    page(pages.lamp),
                    "lamp",
                    t.lamp,
                    old ? t.ftC5W : t.ftW5W,
                    [
                      market,
                      t.plateSafe,
                      ...(!electric ? [t.ftHeat] : []),
                      ...(old ? [t.ftRelease, t.ftSocket] : [t.ftLens]),
                      t.ftTest,
                    ],
                    "Elektrik",
                  ),
                );
              list.push(
                guide(
                  label,
                  page(pages.room),
                  old ? "ft-room451" : "ft-room453",
                  t.ftRoom,
                  old ? t.ftRoomTools : t.ftW5W,
                  [
                    market,
                    t.ftRoomSafe,
                    ...(old
                      ? [t.ftProtect, t.ftRoom451, t.ftRoomClip]
                      : [t.ftRoom453, t.ftRoomW5]),
                    t.ftRoomTest,
                  ],
                  "Elektrik",
                ),
              );
              if (pages.repeater)
                list.push(
                  guide(
                    label,
                    page(pages.repeater),
                    "ft-side",
                    t.opSideTitle,
                    t.ftSideTools,
                    [
                      market,
                      t.opSideSafe,
                      t.ftProtect,
                      t.ftFlap,
                      t.ftDoorTab,
                      ...(year >= 2011 ? [t.ftDoorClose] : []),
                      t.ftSideSwap,
                      t.ftSideFit,
                      t.opSideCheck,
                    ],
                    "Elektrik",
                  ),
                );
              // The later US electric manuals describe conflicting cap actions.
              if (pages.washer)
                list.push(
                  guide(
                    label,
                    page(pages.washer),
                    "ft-wash",
                    t.opWash,
                    t.ftWashTools,
                    [
                      market,
                      t.ftWashSafe,
                      ...(old
                        ? [t.ftWashMix, t.ftWash451]
                        : [t.ftWash453, t.ftWashRatio]),
                      t.ftWashTab,
                      old ? t.ftWashFill : t.ftWashSpout,
                      t.ftWashClose,
                    ],
                  ),
                );
              return list;
            },
            electric ? "Elektro" : "Benzin",
            "edition",
          ),
        };
      });
    });
}

// WKD 997 021 10 (05/09), US MY2010. Engine table and separate weights
// tables for Coupé, Cabriolet and Targa. PDF pages include the cover.
function porsche997(label: string) {
  const page = (n: number) =>
    "https://911uk.com/docs/997.2_Owners_Manual.pdf#page=" + n;
  return [
    guide(
      label,
      page(268),
      "key",
      t.remote,
      t.p997Cell,
      [
        t.p997Scope,
        t.child,
        t.p997Open,
        t.ftClean,
        t.sameCell,
        t.snap,
        t.checkCell,
      ],
      "Elektrik",
    ),
    guide(
      label,
      page(261),
      "fuse",
      t.map,
      t.book,
      [t.p997Scope, t.readOnly, t.p997Plan, t.verify, t.p997Cover],
      "Elektrik",
    ),
    // Bulb chart on PDF page 271.
    guide(
      label,
      page(279),
      "lamp",
      t.lamp,
      t.p997Bulb,
      [t.p997Scope, t.plateSafe, t.p997Lens, t.p997Replace, t.ftTest],
      "Elektrik",
    ),
    guide(label, page(222), "p-wash", t.opWash, t.ftWashTools, [
      t.p997Scope,
      t.ftWashSafe,
      t.p997Mix,
      t.p997Find,
      t.bmWashPour,
      t.bmWashEnd,
    ]),
    guide(label, page(135), "due", t.due, t.display, [
      t.p997Scope,
      t.parked,
      t.p997Info,
      t.p997Service,
      t.record,
    ]),
    guide(
      label,
      page(28),
      "p-window",
      t.opWindow,
      t.opWindowTools,
      [
        t.p997Scope,
        t.opWindowScope,
        t.opWindowSafe,
        t.p997Block,
        t.parked,
        ...(label.includes("Cabriolet") ? [t.p997Cab] : []),
        t.p997Close,
        t.p997Store,
        t.opWindowEnd,
      ],
      "Elektrik",
    ),
    guide(label, page(155), "p-level", t.p997Level, t.display, [
      t.p997Scope,
      t.p997Safe,
      t.p997Idle,
      t.p997Oil,
      t.p997Low,
    ]),
    // Side marker illustration on printed p. 276, bulb chart on p. 269.
    guide(
      label,
      page(278),
      "p-side",
      t.pSide,
      t.pSideTools,
      [
        t.p997Scope,
        t.plateSafe,
        t.pSideCheck,
        t.pSideSpring,
        t.pSideSwap,
        t.pSideFit,
      ],
      "Elektrik",
    ),
    guide(
      label,
      page(225),
      "p-clean-front",
      t.auClean,
      t.pWipeTools,
      [
        t.p997Scope,
        t.auClPark,
        t.pWipeStop,
        t.hold,
        t.auClWipe,
        t.pWipeWax,
        t.auClTest,
      ],
      "Pflege",
    ),
  ];
}
const carreraEditions = ["Coupé", "Cabriolet"].flatMap((body) =>
  ["Carrera", "Carrera S", "Carrera 4", "Carrera 4S"].map((trim) => [
    trim,
    body,
  ]),
);
const porscheEditions = [
  ...carreraEditions,
  ["Targa 4", ""],
  ["Targa 4S", ""],
].map(([trim, body]) => {
  const litres = trim.endsWith("S") ? "3.8" : "3.6";
  return profile(
    "Porsche",
    "911",
    2010,
    2010,
    [trim, body, litres, "997.2", "US", "MY2010", "WKD 997 021 10"]
      .filter(Boolean)
      .join(" · "),
    litres,
    porsche997,
    "Benzin",
    "edition",
  );
});
const profiles = [
  ...porscheEditions,
  ...handbookEngines,
  ...editionProfiles(),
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
  ...smartBooks.map(smartProfile),
  ...additions,
  ...series(
    "Volkswagen",
    "Golf",
    "Golf VI 5K1",
    2010,
    2011,
    ["1.4 TSI"],
    ["1.6 TDI", "2.0 TDI"],
  ),
  ...series(
    "Volkswagen",
    "Passat",
    "Passat B7 362",
    2011,
    2013,
    ["1.4 TSI"],
    ["1.6 TDI", "2.0 TDI"],
  ),
  ...series("Volkswagen", "Golf", "Golf VIII CD1", 2021, 2023, [], ["2.0 TDI"]),
  ...series("Audi", "A6", "A6 C7 4G2", 2014, 2015, [], ["2.0 TDI", "3.0 TDI"]),
  ...series(
    "BMW",
    "3er",
    "F30",
    2013,
    2015,
    ["320i 2.0"],
    ["318d 2.0", "320d 2.0"],
  ),
  ...series("BMW", "5er", "F10", 2014, 2016, [], ["520d 2.0", "530d 3.0"]),
  ...series(
    "Mercedes-Benz",
    "A-Klasse",
    "W176",
    2015,
    2016,
    ["A 180 1.6", "A 200 1.6"],
    [],
  ),
  ...series(
    "Mercedes-Benz",
    "C-Klasse",
    "W205",
    2014,
    2017,
    ["C 180 1.6", "C 200 2.0"],
    [],
  ),
  ...series(
    "Mercedes-Benz",
    "E-Klasse",
    "W213",
    2017,
    2018,
    ["E 200 2.0"],
    ["E 220 d 2.0"],
  ),
];
// Keep the service-position timing tied to the handbook edition, not the engine.
function a3SportbackFront(label: string, year: number) {
  const sources: Record<number, [string, string]> = {
    2013: ["https://www.instruccionesaudi.com/A3/manual-a3-2013/de_DE/boardbook/de_DE/onboard/o_m00130.htm", t.a3BladeEarly],
    2014: ["https://www.manualesaudi.com/AudiA3/AudiA3-2014/de_DE/onboard/o_m00212.htm", t.a3BladeEarly],
    2015: ["https://www.manualesaudi.com/AudiA3/AudiA3-2014/de_DE/onboard/o_m00212.htm", t.a3BladeCompare],
    2016: ["https://www.manualesaudi.com/AudiA3/AudiA3-2016/de_DE/ba/page_00142.htm", t.a3BladeLate],
  };
  if (!sources[year]) return [];
  const [url, position] = sources[year];
  const front = guide(label, url, "front", t.front, t.a3BladeTools, [
    t.a3BladeScope, t.park, position, t.auClSafe, t.hold, t.a3BladeLock, t.finishArm,
  ]);
  if (year === 2015) front.comparisonYear = 2014;
  return [front];
}

export function profilesFor(v: Car) {
  const motor = [v.engine, v.variant]
    .join(" ")
    .replaceAll(",", ".")
    .toLowerCase()
    .replace(/\b([ace])\s*(\d{3})(?=\b|d\b|cdi\b)/g, "$1 $2 ")
    .replace(/\b([135]\d{2})\s+([di])\b/g, (value, number, suffix) =>
      v.brand === "BMW" ? number + suffix : value,
    );
  const sizes = motor.match(/\b\d\.\d\b/g) || [];
  const codes =
    motor.match(
      /\b(?:[efgws]\d{2,3}|b[6789]|8[vp]|5k1|cd1|4g2|c[678]|362|[135]\d\d[di]|[ace] \d{3}|\d{3}\.\d{3}|8v[a-z]|8k\d|3g\d|5g1|ba5|avant|touring|sportback|variant|4matic|quattro|4motion|xdrive)\b/g,
    ) || [];
  const candidates =
    v.brand === "Smart" && v.model === "fortwo"
      ? fortwoProfiles(+v.year)
      : profiles;
  const matched = candidates.filter((p) => {
    if (
      p.brand !== v.brand ||
      p.model !== v.model ||
      !/^\d{4}$/.test(v.year) ||
      +v.year < p.from ||
      +v.year > p.to
    )
      return false;
    if (p.brand === "Porsche" && p.model === "911") {
      if (v.power && v.power !== p.fuel) return false;
      const normalize = (text: string) =>
        text
          .toLowerCase()
          .replaceAll(",", ".")
          .replace(/coupé/g, "coupe")
          .replace(/\bcabrio\b/g, "cabriolet")
          .replace(/\b4 s\b/g, "4s")
          .replace(/\b(3\.[68])l\b/g, "$1")
          .replace(/\busa\b/g, "us")
          .replace(/\b(?:porsche|911|benzin|petrol|gasoline|2010)\b/g, " ")
          .replace(/[ ·]+/g, " ")
          .trim();
      const parts = normalize(p.label).split(" ");
      return [v.engine, v.variant].every((value) => {
        const input = normalize(value || "");
        if (!input || input === normalize(p.label)) return true;
        const words = input.split(" ");
        if (words.includes("carrera") || words.includes("targa")) {
          const trim = words
            .filter((w) => ["carrera", "targa", "4", "4s", "s"].includes(w))
            .join(" ");
          if (trim !== p.label.split(" · ")[0].toLowerCase()) return false;
        }
        return words.every(
          (w) =>
            [
              "3.6",
              "3.8",
              "997.2",
              "us",
              "my2010",
              "coupe",
              "cabriolet",
              "carrera",
              "targa",
              "4",
              "s",
              "4s",
            ].includes(w) && parts.includes(w),
        );
      });
    }
    if (p.brand === "Smart" && p.model === "fortwo") {
      if (v.power && v.power !== p.fuel) return false;
      if (p.fuel === "Benzin" && p.label.startsWith("453") &&
          /\b1\.0(?:l|\b)|\b132\.910\b/.test(motor)) return false;
      if (p.label.startsWith("451") && /turbo|\b0[.,]9|\b1[.,][1-9]/.test(motor)) return false;
      const cabrio = p.label.includes("Cabrio");
      if (
        (!cabrio &&
          /cabrio|convertible|soft[ -]?top|kabriolet|decapotabil|décapotable/.test(
            motor,
          )) ||
        (cabrio && /coup[eé]|hard[ -]?top/.test(motor))
      )
        return false;
      if (
        /roadster|forfour|diesel|cdi|hybrid|\beu\b|europe|germany|deutschland|\buk\b|\bx\d{3}\b|\b450\b/.test(
          motor,
        )
      )
        return false;
      if (
        (motor.match(/\b(?:451|453)\b/g) || []).some(
          (code) => !p.label.startsWith(code),
        )
      )
        return false;
      if (
        /\b(?:electric|elektro|ev|ed|eq)\b/.test(motor) &&
        p.fuel !== "Elektro"
      )
        return false;
      if (/\b(?:eq)\b/.test(motor) && +v.year !== 2018) return false;
      if (/benzin|petrol|gasoline|turbo/.test(motor) && p.fuel !== "Benzin")
        return false;
      return sizes.every(
        (n) =>
          p.fuel === "Benzin" &&
          n === (p.label.startsWith("451") ? "1.0" : "0.9"),
      );
    }
    if (p.scope === "edition") {
      if (p.brand === "Volkswagen" && p.label.includes(" · Brasil · ")) {
        const names =
          motor.match(
            /\b(?:gol|golf|voyage|saveiro|taos|tera|nivus|virtus|taigo|jetta|amarok|fox|t-cross|polo|tiguan)\b/g,
          ) || [];
        if (
          names.some((n) => n !== p.model.toLowerCase()) ||
          /\b(?:last edition|gts|crossgol)\b/.test(motor)
        )
          return false;
        if (
          (motor.match(/\b20\d{2}\b/g) || []).some((y) => Number(y) !== p.from)
        )
          return false;

        if (
          /\b(?:eu|europa|europe|european|de|deutschland|germany|uk|usa|mexico|canada|argentina|hybrid|electric|elektro|ev|e-up|variant|sportwagen|crossfox|spacefox)\b/.test(
            motor,
          )
        )
          return false;
        if (v.power && !["Benzin", "Diesel"].includes(v.power)) return false;
        if (
          p.model === "Amarok"
            ? v.power === "Benzin" ||
              /\b(?:tsi|petrol|benzin|amarok ii)\b/.test(motor)
            : v.power === "Diesel" || /\b(?:tdi|diesel)\b/.test(motor)
        )
          return false;
        if (
          p.model === "Jetta" &&
          ((/\bgli\b/.test(motor) && !p.label.includes("GLI")) ||
            (p.label.includes("GLI") &&
              /\b(?:comfortline|highline|1\.4|250 tsi)\b/.test(motor)))
        )
          return false;
        const editions =
          motor.match(
            /\b(?:my\s*\d{4}|\w{3}\.\w{3}\.\w{3}\.\d{2}|\w{3}012766\w{2})\b/g,
          ) || [];
        if (
          editions.some(
            (x) => !p.label.toLowerCase().includes(x.replace(/\s/g, "")),
          )
        )
          return false;
      }
      const atBook = p.brand === "Opel" && opelAT.find((a) => a.label === p.label);
      if (atBook) {
        // "MY 9.0" is the handbook edition, not engine displacement.
        const atSizes = motor.replace(/\bmy\s*\d+(?:\.\d+)?/g, "").match(/\b\d\.\d(?=l?\b)/g) || [];
        const atCodes = motor.match(/\b[azxyb]\s*\d{2}\s*[a-z]{2,4}\b/g) || [];
        const atEngines = atBook.engines.filter((code) => {
          const diesel = /^Z(13|19|30)DT/.test(code);
          const size = code[1] + "." + code[2];
          return (!v.power || v.power === (diesel ? "Diesel" : "Benzin")) &&
            (diesel || !/\b(?:cdti|diesel)\b/.test(motor)) &&
            (!diesel || !/\b(?:benzin|petrol|gasoline)\b/.test(motor)) &&
            atSizes.every((n) => n === size) &&
            atCodes.every((c) => c.replaceAll(" ", "").toUpperCase() === code);
        });
        if (!atEngines.length) return false;
        if (
          (v.power && !["Benzin", "Diesel"].includes(v.power)) ||
          /\b(?:electric|ev|bev|hybrid|phev|elektro|x\d{3}|vectra [ab]|tigra a|gt [ab])\b/.test(
            motor,
          )
        )
          return false;
        if (
          (motor.match(/\b(?:vectra|signum|gt|tigra)\b/g) || []).some(
            (name) => name !== p.model.toLowerCase(),
          )
        )
          return false;
        if (
          (motor.match(/\b(?:19|20)\d{2}\b/g) || []).some((y) => +y !== p.from)
        )
          return false;
        if (
          (motor.match(/\bkta-[\d/]+-d\b|\bmy\s*\d+(?:\.\d+)?/g) || []).some(
            (code) => !p.label.toLowerCase().includes(code),
          )
        )
          return false;
        if (
          p.model === "GT" &&
          (v.power === "Diesel" ||
            /diesel|cdti/.test(motor) ||
            atSizes.some((n) => n !== "2.0"))
        )
          return false;
        if (/roadster/.test(motor) && p.model !== "GT") return false;
        if (/twintop/.test(motor) && p.model !== "Tigra") return false;
        if (
          /caravan|kombi|estate|limousine/.test(motor) &&
          p.model !== "Vectra"
        )
          return false;
        if (/cabrio|coup[eé]/.test(motor) && !["GT", "Tigra"].includes(p.model))
          return false;
        return true;
      }
      if (p.brand === "Opel" && opelBooks.some((e) => e.label === p.label)) {
        if (
          /\b(?:agila a|movano [ac]|frontera [ab]|grandland [ab]|crossland (?:a|b)|ampera[ -]?e)\b/.test(
            motor,
          )
        )
          return false;
        if (
          p.model !== "Frontera" &&
          /\b(?:bev|electric|elektro|ev|hybrid|phev)\b/.test(motor) &&
          !(p.model === "Ampera" && !/\b(?:bev|ev)\b/.test(motor))
        )
          return false;
      }
      // No engine-specific work. Restrict explicit body codes and mismatched body styles.
      const bodies =
        motor.match(
          /\b(?:[efguwxch]\d{2,3}|[ch] \d{3}|8[ux]|fy|4[ml]|8r)\b/g,
        ) || [];
      const editionCode =
        ({ A1: "8x", Q3: "8u", Q5: "fy", Q7: "4m" } as Record<string, string>)[
          p.model
        ] || p.label.toLowerCase().split(" ")[0];
      if (!bodies.every((code) => editionCode === code.replace(" ", "")))
        return false;
      if (p.brand === "BMW" && bmwEditions.some((b) => b.model === p.model)) {
        const electric = p.model.startsWith("i");
        if (
          electric &&
          ((v.power && v.power !== "Elektro") ||
            /\b(?:benzin|diesel|petrol|hybrid|phev|rex|range extender)\b/.test(
              motor,
            ))
        )
          return false;
        if (
          !electric &&
          (v.power === "Elektro" || /\b(?:elektro|electric|bev)\b/.test(motor))
        )
          return false;
        if (p.model === "XM" && v.power && !v.power.includes("Hybrid"))
          return false;
        if (
          ["M2", "Z4"].includes(p.model) &&
          ((v.power && v.power !== "Benzin") || /diesel|hybrid/.test(motor))
        )
          return false;
        if (
          /touring|cabrio|sportback|shooting brake|active tourer|gran tourer/.test(
            motor,
          )
        )
          return false;
        if (/roadster/.test(motor) && p.model !== "Z4") return false;
        if (/gran coup[eé]/.test(motor) && !["2er", "i4"].includes(p.model))
          return false;
        if (
          /coup[eé]/.test(motor) &&
          !["2er", "4er", "i4", "M2", "X2", "X4", "X6", "iX2"].includes(p.model)
        )
          return false;
        const names =
          motor.match(
            /\b(?:ix[123]?|x[1-7]|i[34578]|xm|m[234568]|z4|[1-8]er)\b/g,
          ) || [];
        if (names.some((name) => name !== p.model.toLowerCase())) return false;
        const chassis = motor.match(/\bi\d{2}\b/g) || [];
        if (chassis.some((c) => c !== editionCode)) return false;
        const issue = motor.match(/\b\d{2}\/\d{4}\b/g) || [];
        return issue.every((x) => p.label.endsWith(x));
      }
      if (p.brand === "Audi" && p.label.endsWith(" · en-GB")) {
        const body = p.label.toLowerCase();
        if (
          /\b(?:e-tron|electric|elektro|bev|spyder|tts|tt rs|shooting brake)\b/.test(
            motor,
          ) ||
          v.power === "Elektro"
        )
          return false;
        if (/cabrio|convertible/.test(motor) && !body.includes("cabriolet"))
          return false;
        if (/roadster/.test(motor) && !body.includes("roadster")) return false;
        if (/coup[eé]/.test(motor) && !body.includes("coupé")) return false;
        if (/sportback/.test(motor) && !body.includes("sportback"))
          return false;
        if (/avant|estate|kombi/.test(motor) && !body.includes("avant"))
          return false;
        if (
          (p.model.startsWith("RS ") || p.model === "R8") &&
          ((v.power && v.power !== "Benzin") || /diesel|tdi|hybrid/.test(motor))
        )
          return false;
        const models = motor.match(/\b(?:rs\s?[3-7]|[asqr][1-8]|tt)\b/g) || [];
        if (
          models.some(
            (name) =>
              name.replace(" ", "") !== p.model.toLowerCase().replace(" ", ""),
          )
        )
          return false;
        const years = motor.match(/\b20\d{2}\b/g) || [];
        return years.every((y) => +y === p.from);
      }
      if (/shooting brake|roadster|sportback/.test(motor)) return false;
      if (
        /cabrio|coupé|coupe/.test(motor) &&
        !["CLA", "Cascada"].includes(p.model)
      )
        return false;
      return !/\b(?:mokka b|zafira b|meriva a|vivaro [ac]|insignia a|combo d)\b/.test(
        motor,
      );
    }
    if (p.scope === "comparison") {
      const bodyCodes =
        motor.match(
          /\b(?:6[rc]\d|ad\d|1t\d|sa[a-z]|7[nl][a-z0-9]|13[78]|5n\d?|2k[a-z]?)\b/g,
        ) || [];
      if (
        !bodyCodes.every((code) =>
          p.label.toLowerCase().split(" ").includes(code),
        )
      )
        return false;
      if (
        /allspace|bifuel|sedan|limousine|crosspolo|gti|gtd|tsi.*tdi|tdi.*tsi/.test(
          motor,
        )
      )
        return false;
      if (p.model === "Caddy" && /maxi|life|bus|mpv/.test(motor)) return false;
      const generation = motor.match(
        /\b(polo|tiguan|touran|sharan|caddy|scirocco|touareg)\s+([iv]+|[1-6])\b/,
      );
      if (generation) {
        const [, name, number] = generation;
        const expected =
          ["", "i", "ii", "iii", "iv", "v", "vi"][+number] || number;
        if (!p.label.toLowerCase().startsWith(name + " " + expected + " "))
          return false;
      }
    }
    if (p.brand === "Smart") {
      const identifiers =
        motor.match(/#\s*\d+|\b\d{6}(?:u\d+)?\b|\bqapssp\d+\b/g) || [];
      if (
        identifiers.some(
          (id) =>
            !p.label.toLowerCase().split(" · ").includes(id.replace(/\s/g, "")),
        )
      )
        return false;
      if (
        /\b(?:fortwo|forfour|roadster|phev|reev|erev)\b/.test(motor) ||
        (motor.match(/\b(?:hx|hc|hy)\d+\b/g) || []).some(
          (code) =>
            code !==
            (p.model === "#5" ? "hy11" : p.model === "#3" ? "hc11" : "hx1"),
        )
      )
        return false;
    }
    if (v.power && v.power !== p.fuel) return false;
    if (/cabrio|coupé|coupe|hybrid|g-tron|e-tron|tgi/.test(motor)) return false;
    if (/tsi|tfsi|benzin|petrol/.test(motor) && p.fuel !== "Benzin")
      return false;
    if (/tdi|cdi|bluetec|diesel/.test(motor) && p.fuel !== "Diesel")
      return false;
    if (/elektro|electric/.test(motor) && p.fuel !== "Elektro") return false;
    const label = p.label.toLowerCase();
    if (
      /\b(?:mpi|fsi|turbo|bluetec|cdi)\b/.test(motor) &&
      !["mpi", "fsi", "turbo", "bluetec", "cdi"].every(
        (k) => !motor.split(/\s+/).includes(k) || label.split(" ").includes(k),
      )
    )
      return false;
    if (/\b(?:amg|s4|rs4|m3)\b/.test(motor)) return false;
    const generation = motor.match(
      /\b(golf|passat)\s+(?:b)?(iv|viii|vii|vi|v|[45678])\b/,
    );
    if (generation) {
      const [, model, number] = generation;
      const expected =
        model === "golf"
          ? ["", "", "", "", "iv", "v", "vi", "vii", "viii"][+number] || number
          : "b" + number;
      if (!label.startsWith(model + " " + expected + " ")) return false;
    }
    if (/\b[ace] \d{3}\s*d\b/.test(motor) && p.fuel !== "Diesel") return false;
    if (
      /limousine|sedan/.test(motor) &&
      /variant|avant|touring|sportback|5g1|5k1|cd1|w176|e87/.test(label)
    )
      return false;
    if (/kombi|estate/.test(motor) && !/variant|avant|touring/.test(label))
      return false;
    if (
      /schrägheck|hatchback/.test(motor) &&
      !/6r1|137|sportback|5g1|5k1|cd1|w176|e87|w169/.test(label)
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
  // The subwoofer only changes access to the engine under the cargo floor.
  if (v.brand === "Smart" && v.model === "fortwo" && v.year === "2016") {
    const equipment = motor.replace(/\b(?:ohne|without|no|sans|bez|fără)\s+(?:sub[ -]?woofer[a]?|bassbox|caisson de basses)\b/g, "");
    if (/sub[ -]?woofer|bassbox|caisson de basses/.test(equipment))
      return matched.map(p => ({ ...p, guides: p.guides.filter(g => g.id !== "svc-stick") }));
  }
  if (v.brand !== "Audi" || v.model !== "A3") return matched;
  return matched.map((p) =>
    p.label.startsWith("A3 Sportback 8VA · ")
      ? { ...p, yearlySources: true, guides: [...p.guides, ...a3SportbackFront(p.label, +v.year)] }
      : p,
  );
}
