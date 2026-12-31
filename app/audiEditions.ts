// English Audi handbooks. Each source refers to one topic, not a whole generation.
type AudiEdition = {
  model: string;
  year: number;
  label: string;
  due: string;
  windowReset: { source: string; trigger: "battery" | "fault" };
  menu: "audio" | "qMenu";
  front: string;
  cleanFront?: string;
  pos: "audioArm" | "auMenu" | "auTap" | "auHold";
  finish?: "auReturn" | "auQuick";
} & (
  | { key: string; opening: "drawer" | "auCap" | "auPair" | "coinOpen" }
  | { key?: never; opening?: never }
) &
  (
    | { plan: string; location: "auLeft" | "auDriver" | "auInside" | "auFoot" }
    | { plan?: never; location?: never }
  );
export const audiEditions: AudiEdition[] = [
  {
    model: "A5",
    year: 2012,
    label: "A5 · 2012 · en-GB",
    due: "https://www.manualesaudi.com/AudiA5/A52012/en_GB/onboard/o_m00069.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiA5/A52012/en_GB/onboard/o_m00092.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiA5/A52012/en_GB/onboard/o_m00117.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiA5/A52012/en_GB/onboard/o_m00117.htm",
    pos: "audioArm",
    key: "https://www.manualesaudi.com/AudiA5/A52012/en_GB/onboard/o_m00075.htm",
    opening: "drawer",
    plan: "https://www.manualesaudi.com/AudiA5/A52012/en_GB/onboard/o_m00472.htm",
    location: "auLeft",
  },
  {
    model: "A5",
    year: 2014,
    label: "A5 · 2014 · en-GB",
    due: "https://www.manualesaudi.com/AudiA5/A52014/en_GB/onboard/o_m00468.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiA5/A52014/en_GB/onboard/o_m00170.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiA5/A52014/en_GB/onboard/o_m00202.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiA5/A52014/en_GB/onboard/o_m00201.htm",
    pos: "audioArm",
    key: "https://www.manualesaudi.com/AudiA5/A52014/en_GB/onboard/o_m00153.htm",
    opening: "drawer",
    plan: "https://www.manualesaudi.com/AudiA5/A52014/en_GB/onboard/o_m00524.htm",
    location: "auLeft",
  },
  {
    model: "A5",
    year: 2014,
    label: "A5 Cabriolet · 2014 · en-GB",
    due: "https://www.manualesaudi.com/AudiA5/A5Cabriolet/en_GB/onboard/o_m00147.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiA5/A5Cabriolet/en_GB/onboard/o_m00167.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiA5/A5Cabriolet/en_GB/onboard/o_m00210.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiA5/A5Cabriolet/en_GB/onboard/o_m00209.htm",
    pos: "audioArm",
    key: "https://www.manualesaudi.com/AudiA5/A5Cabriolet/en_GB/onboard/o_m00153.htm",
    opening: "drawer",
    plan: "https://www.manualesaudi.com/AudiA5/A5Cabriolet/en_GB/onboard/o_m00530.htm",
    location: "auLeft",
  },
  {
    model: "A5",
    year: 2016,
    label: "A5 · 2016 · en-GB",
    due: "https://www.manualesaudi.com/AudiA5/A52016/en_GB/ba/page_00809.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiA5/A52016/en_GB/ba/page_00109.htm",
      trigger: "fault",
    },
    menu: "qMenu",
    front: "https://www.manualesaudi.com/AudiA5/A52016/en_GB/ba/page_00151.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiA5/A52016/en_GB/ba/page_00150.htm",
    pos: "auMenu",
    plan: "https://www.manualesaudi.com/AudiA5/A52016/en_GB/ba/page_00864.htm",
    location: "auFoot",
  },
  {
    model: "A5",
    year: 2017,
    label: "A5 · 2017 · en-GB",
    due: "https://www.manualesaudi.com/AudiA5/A52017/en_GB/ba/page_00750.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiA5/A52017/en_GB/ba/page_00104.htm",
      trigger: "fault",
    },
    menu: "qMenu",
    front: "https://www.manualesaudi.com/AudiA5/A52017/en_GB/ba/page_00146.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiA5/A52017/en_GB/ba/page_00145.htm",
    pos: "auMenu",
    key: "https://www.manualesaudi.com/AudiA5/A52017/en_GB/ba/page_00086.htm",
    opening: "auPair",
    plan: "https://www.manualesaudi.com/AudiA5/A52017/en_GB/ba/page_00811.htm",
    location: "auFoot",
  },
  {
    model: "A7",
    year: 2010,
    label: "A7 Sportback · 2010 · en-GB",
    due: "https://www.manualesaudi.com/AudiA7/A72010/en_GB/onboard/o_m00054.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiA7/A72010/en_GB/onboard/o_m00078.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiA7/A72010/en_GB/onboard/o_m00101.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiA7/A72010/en_GB/onboard/o_m00101.htm",
    pos: "audioArm",
    plan: "https://www.manualesaudi.com/AudiA7/A72010/en_GB/onboard/o_m00484.htm",
    location: "auDriver",
  },
  {
    model: "A7",
    year: 2015,
    label: "A7 Sportback · 2015 · en-GB",
    due: "https://www.manualesaudi.com/AudiA7/A72015/en_GB/onboard/o_m00484.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiA7/A72015/en_GB/onboard/o_m00169.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiA7/A72015/en_GB/onboard/o_m00196.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiA7/A72015/en_GB/onboard/o_m00195.htm",
    pos: "audioArm",
    key: "https://www.manualesaudi.com/AudiA7/A72015/en_GB/onboard/o_m00154.htm",
    opening: "drawer",
    plan: "https://www.manualesaudi.com/AudiA7/A72015/en_GB/onboard/o_m00540.htm",
    location: "auDriver",
  },
  {
    model: "A8",
    year: 2013,
    label: "A8 · 2013 · en-GB",
    due: "https://www.manualesaudi.com/AudiA8/A82013/en_GB/onboard/o_m00137.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiA8/A82013/en_GB/onboard/o_m00166.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiA8/A82013/en_GB/onboard/o_m00194.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiA8/A82013/en_GB/onboard/o_m00193.htm",
    pos: "audioArm",
    key: "https://www.manualesaudi.com/AudiA8/A82013/en_GB/onboard/o_m00148.htm",
    opening: "drawer",
    plan: "https://www.manualesaudi.com/AudiA8/A82013/en_GB/onboard/o_m00589.htm",
    location: "auDriver",
  },
  {
    model: "R8",
    year: 2015,
    label: "R8 Coupé · 2015 · en-GB",
    due: "https://www.manualesaudi.com/AudiR8/R82015/en_GB/ba/page_00460.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiR8/R82015/en_GB/ba/page_00075.htm",
      trigger: "battery",
    },
    menu: "qMenu",
    front: "https://www.manualesaudi.com/AudiR8/R82015/en_GB/ba/page_00098.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiR8/R82015/en_GB/ba/page_00097.htm",
    pos: "auTap",
    finish: "auReturn",
    key: "https://www.manualesaudi.com/AudiR8/R82015/en_GB/ba/page_00062.htm",
    opening: "drawer",
  },
  {
    model: "RS 5",
    year: 2014,
    label: "RS 5 · 2014 · en-GB",
    due: "https://www.manualesaudi.com/AudiRS5/RS52014/en_GB/onboard/o_m00416.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiRS5/RS52014/en_GB/onboard/o_m00164.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiRS5/RS52014/en_GB/onboard/o_m00193.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiRS5/RS52014/en_GB/onboard/o_m00192.htm",
    pos: "audioArm",
    key: "https://www.manualesaudi.com/AudiRS5/RS52014/en_GB/onboard/o_m00150.htm",
    opening: "drawer",
    plan: "https://www.manualesaudi.com/AudiRS5/RS52014/en_GB/onboard/o_m00467.htm",
    location: "auLeft",
  },
  {
    model: "RS 6",
    year: 2015,
    label: "RS 6 Avant · 2015 · en-GB",
    due: "https://www.manualesaudi.com/AudiRS6/RS62015/en_GB/onboard/o_m00479.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiRS6/RS62015/en_GB/onboard/o_m00174.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiRS6/RS62015/en_GB/onboard/o_m00202.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiRS6/RS62015/en_GB/onboard/o_m00201.htm",
    pos: "audioArm",
    key: "https://www.manualesaudi.com/AudiRS6/RS62015/en_GB/onboard/o_m00158.htm",
    opening: "drawer",
    plan: "https://www.manualesaudi.com/AudiRS6/RS62015/en_GB/onboard/o_m00537.htm",
    location: "auDriver",
  },
  {
    model: "RS 7",
    year: 2014,
    label: "RS 7 Sportback · 2014 · en-GB",
    due: "https://www.manualesaudi.com/AudiRS7/RS72014/en_GB/onboard/o_m00456.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiRS7/RS72014/en_GB/onboard/o_m00170.htm",
      trigger: "battery",
    },
    menu: "audio",
    front:
      "https://www.manualesaudi.com/AudiRS7/RS72014/en_GB/onboard/o_m00197.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiRS7/RS72014/en_GB/onboard/o_m00196.htm",
    pos: "audioArm",
    key: "https://www.manualesaudi.com/AudiRS7/RS72014/en_GB/onboard/o_m00155.htm",
    opening: "drawer",
    plan: "https://www.manualesaudi.com/AudiRS7/RS72014/en_GB/onboard/o_m00514.htm",
    location: "auDriver",
  },
  {
    model: "TT",
    year: 2014,
    label: "TT Coupé · 2014 · en-GB",
    due: "https://www.manualesaudi.com/AudiTT/TTCoupe2014/en_GB/ba/page_00538.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiTT/TTCoupe2014/en_GB/ba/page_00081.htm",
      trigger: "battery",
    },
    menu: "qMenu",
    front:
      "https://www.manualesaudi.com/AudiTT/TTCoupe2014/en_GB/ba/page_00104.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiTT/TTCoupe2014/en_GB/ba/page_00103.htm",
    pos: "auTap",
    finish: "auQuick",
    key: "https://www.manualesaudi.com/AudiTT/TTCoupe2014/en_GB/ba/page_00068.htm",
    opening: "auCap",
    plan: "https://www.manualesaudi.com/AudiTT/TTCoupe2014/en_GB/ba/page_00592.htm",
    location: "auInside",
  },
  {
    model: "TT",
    year: 2017,
    label: "TT Coupé · 2017 · en-GB",
    due: "https://www.manualesaudi.com/AudiTT/TTCoupe2017/en_GB/ba/page_00551.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiTT/TTCoupe2017/en_GB/ba/page_00087.htm",
      trigger: "fault",
    },
    menu: "qMenu",
    front:
      "https://www.manualesaudi.com/AudiTT/TTCoupe2017/en_GB/ba/page_00110.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiTT/TTCoupe2017/en_GB/ba/page_00109.htm",
    pos: "auTap",
    finish: "auReturn",
    key: "https://www.manualesaudi.com/AudiTT/TTCoupe2017/en_GB/ba/page_00074.htm",
    opening: "auPair",
    plan: "https://www.manualesaudi.com/AudiTT/TTCoupe2017/en_GB/ba/page_00613.htm",
    location: "auInside",
  },
  {
    model: "TT",
    year: 2016,
    label: "TT Roadster · 2016 · en-GB",
    due: "https://www.manualesaudi.com/AudiTT/TTRoadster2016/en_GB/ba/page_00546.htm",
    windowReset: {
      source:
        "https://www.manualesaudi.com/AudiTT/TTRoadster2016/en_GB/ba/page_00085.htm",
      trigger: "fault",
    },
    menu: "qMenu",
    front:
      "https://www.manualesaudi.com/AudiTT/TTRoadster2016/en_GB/ba/page_00121.htm",
    cleanFront:
      "https://www.manualesaudi.com/AudiTT/TTRoadster2016/en_GB/ba/page_00120.htm",
    pos: "auTap",
    finish: "auReturn",
    key: "https://www.manualesaudi.com/AudiTT/TTRoadster2016/en_GB/ba/page_00072.htm",
    opening: "auPair",
    plan: "https://www.manualesaudi.com/AudiTT/TTRoadster2016/en_GB/ba/page_00608.htm",
    location: "auInside",
  },
  {
    model: "Q2",
    year: 2016,
    label: "Q2 · 81A012720AB · 11/2016 · en-GB",
    due: "https://www.manualesaudi.com/PDF/Audi.Q2.Manual.ingles.pdf#page=308",
    windowReset: {
      source:
        "https://www.manualesaudi.com/PDF/Audi.Q2.Manual.ingles.pdf#page=49",
      trigger: "fault",
    },
    menu: "qMenu",
    front: "https://www.manualesaudi.com/PDF/Audi.Q2.Manual.ingles.pdf#page=58",
    cleanFront:
      "https://www.manualesaudi.com/PDF/Audi.Q2.Manual.ingles.pdf#page=58",
    pos: "auHold",
    finish: "auReturn",
    key: "https://www.manualesaudi.com/PDF/Audi.Q2.Manual.ingles.pdf#page=40",
    opening: "coinOpen",
    plan: "https://www.manualesaudi.com/PDF/Audi.Q2.Manual.ingles.pdf#page=337",
    location: "auInside",
  },
];
