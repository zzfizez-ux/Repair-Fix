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
// Access depends on the body and hardware. Intake routes also require an engine match.
const sources = {
  m0: "https://club.autodoc.de/pdf-manuals/club/golf/vii-5g1/air-filter/pdf/DE-anleitung-vw-golf-7-luftfilter-wechseln.pdf",
  m1: "https://club.autodoc.de/pdf-manuals/club/vw/passat-b8-variant-3g5-cb5/air-filter/pdf/DE-anleitung-vw-passat-b8-variant-3g5-cb5-luftfilter-wechseln.pdf",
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
  m11: "https://club.autodoc.de/manuals/anleitung-vw-passat-limousine-3g2-cb2-luftfilter-wechseln-37770",
  y01: "https://www.kfz-handbuch.de/bmw/1er-reihe/e87/652fdd77d97a8559041313?p=25",
  y10: "https://rundumauto.com/ratgeber/schluessel-batterie-wechseln-bmw/",
  a3: "https://motoriefaidate.it/guida-auto/sostituzione-batteria-chiave-audi-a3/",
};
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
      front(
        book(wagon ? sources.a2 : sources.w1, 2),
        t.position,
        t.passClip,
        t.passTool,
      );
      if (!wagon && engine.includes("TDI")) intake(sources.m11);
      if (wagon && engine === "2.0 TDI")
        rows.push(
          guide(
            label,
            book(sources.m1, 2),
            "intake",
            t.intake,
            t.tool27,
            [t.fit, t.cool, t.t27, t.seal, t.fasten, t.endBox],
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
  return [...rows, ...maintenance(label, body)];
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
) {
  return {
    fuel,
    brand,
    model,
    from,
    to,
    label,
    litres,
    guides: [...make(label), ...extras(label)],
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
export function profilesFor(v: Car) {
  const motor = [v.engine, v.variant]
    .join(" ")
    .replaceAll(",", ".")
    .toLowerCase()
    .replace(/\b([ace])\s*(\d{3})(?=\b|d\b|cdi\b)/g, "$1 $2 ")
    .replace(/\b([135]\d{2})\s+([di])\b/g, "$1$2");
  const sizes = motor.match(/\b\d\.\d\b/g) || [];
  const codes =
    motor.match(
      /\b(?:[efgws]\d{2,3}|b[6789]|8[vp]|5k1|cd1|4g2|c[678]|362|[135]\d\d[di]|[ace] \d{3}|\d{3}\.\d{3}|8v[a-z]|8k\d|3g\d|5g1|ba5|avant|touring|sportback|variant|4matic|quattro|4motion|xdrive)\b/g,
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
      !/sportback|5g1|5k1|cd1|w176|e87|w169/.test(label)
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
