// VW Brasil model years, not registration years. Indices include the PDF cover.
// Omitted jobs have no confirmed match for these controls or this market.
type VWBook = {
  model: string;
  year: number;
  issue: string;
  book: string;
  key?: number;
  front?: number;
  rear?: number;
  plan?: number;
};
export const vwBrasil: VWBook[] = [
  {
    model: "T-Cross",
    year: 2023,
    issue: "23A.5B1.TCR.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-t-cross/my23/_T-Cross_BR_23A.5B1.TCR_66_Print.pdf",
    key: 72,
    front: 249,
    rear: 249,
    plan: 256,
  },
  {
    model: "T-Cross",
    year: 2021,
    issue: "21C.5B1.TCR.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-t-cross/T-Cross_MY%202021_21C.5B1.TCR.66.pdf",
    key: 68,
    front: 185,
    rear: 185,
    plan: 192,
  },
  {
    model: "T-Cross",
    year: 2020,
    issue: "20C.5B1.TCR.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-t-cross/T-Cross_MY20_20C.5B1.TCR.66_Manual%20de%20instru%C3%A7%C3%B5es_v2.pdf",
    key: 67,
    front: 174,
    rear: 174,
    plan: 181,
  },
  {
    model: "Amarok",
    year: 2026,
    issue: "26A.5B1.AMK.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-amarok/my26/Manual%20de%20instru%C3%A7%C3%B5es_Amarok_MY26_Brasil.pdf",
    key: 66,
    front: 188,
  },
  {
    model: "Amarok",
    year: 2025,
    issue: "06/2024",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-amarok/MY25/Manual_de_instrucoes_Amarok_MY25.pdf",
    key: 66,
    front: 184,
  },
  {
    model: "Fox",
    year: 2020,
    issue: "20B.5B1.FOX.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-fox/MY%202020_20B.5B1.FOX.66.pdf",
    key: 56,
    front: 164,
    plan: 177,
  },
  {
    model: "Fox",
    year: 2018,
    issue: "181.5B1.FOX.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-fox/my-2018_181-5b1-fox-66.pdf",
    key: 60,
    front: 181,
    plan: 194,
  },
  {
    model: "up!",
    year: 2021,
    issue: "21A.5B1.BUP.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-up/up!_MY%202021_21A.5B1.BUP.66.pdf",
    key: 61,
    front: 154,
    plan: 163,
  },
  {
    model: "up!",
    year: 2020,
    issue: "20C.5B1.BUP.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-up/up!_G12EVO_20C.5B1.BUP.66.pdf",
    key: 61,
    front: 156,
    plan: 166,
  },
  {
    model: "up!",
    year: 2017,
    issue: "172.5B1.BUP.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-up/MY%202017_172.5B1.BUP.66.pdf",
    key: 28,
    front: 160,
    plan: 214,
  },
  {
    model: "Jetta",
    year: 2024,
    issue: "GLI · 17A012766AM",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-jetta-gli/my24/Manual_de_instrucoes_Jetta_MY24.pdf",
    key: 65,
  },
  {
    model: "Jetta",
    year: 2023,
    issue: "GLI · 17A012766AK",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-jetta-gli/my23/Manual_de_Instrucoeses_Jetta_MY_23.pdf",
    key: 66,
    front: 217,
  },
  {
    model: "Jetta",
    year: 2018,
    issue: "5C6012766AQ",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-jetta/Jetta%20MY%202018.pdf",
    key: 66,
    front: 229,
  },
  {
    model: "Jetta",
    year: 2017,
    issue: "5C6012766AN",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-jetta/my-2017_jetta_manual-de-instru--es.pdf",
    key: 76,
    front: 325,
  },
  {
    model: "CC",
    year: 2017,
    issue: "05/2016",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-cc/my-2017_cc_manual-de-instru--es-.pdf",
    front: 273,
  },
  {
    model: "CC",
    year: 2016,
    issue: "161.5R1.PCC.66",
    book: "https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-cc/my-2016_161-5r1-pcc-66.pdf",
    front: 348,
  },
];
