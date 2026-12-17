import { vehicles } from "./data";
export type Catalog = [
  string,
  string,
  number,
  [string, string, string, string][],
][];
export const fuel: Record<string, string> = {
  B: "Benzin",
  D: "Diesel",
  E: "Elektro",
  H: "Hybrid",
};
const makers: Record<string, string> = {
  DAIMLER: "Mercedes-Benz",
  "MERCEDES-BENZ": "Mercedes-Benz",
  SKODA: "Škoda",
  CITROEN: "Citroën",
};
const wmi: Record<string, string> = {
  WDD: "Mercedes-Benz",
  WDB: "Mercedes-Benz",
  W1K: "Mercedes-Benz",
  W1N: "Mercedes-Benz",
  WDF: "Mercedes-Benz",
  W1V: "Mercedes-Benz",
  WDC: "Mercedes-Benz",
  WBA: "BMW",
  WBS: "BMW",
  WBY: "BMW",
  WAU: "Audi",
  WVW: "Volkswagen",
  WV1: "Volkswagen",
  WV2: "Volkswagen",
  W0L: "Opel",
  W0V: "Opel",
  WP0: "Porsche",
  WP1: "Porsche",
  TMB: "Škoda",
  VSS: "SEAT",
  VF1: "Renault",
  VF3: "Peugeot",
  VF7: "Citroën",
  ZFA: "Fiat",
  YV1: "Volvo",
  WF0: "Ford",
};
export function vinBrand(vin: string) {
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(vin) ? wmi[vin.slice(0, 3)] || "" : "";
}
const fold = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
export function suggest(maker: string, name: string) {
  const key = maker.split(" (")[0];
  let brand =
    makers[key] ||
    Object.keys(vehicles).find((b) => b.toUpperCase() === key) ||
    "";
  if (brand === "Mercedes-Benz" && /^SMART/i.test(name)) brand = "Smart";
  if (brand === "SEAT" && /^CUPRA/i.test(name)) brand = "Cupra";
  const n = name
    .toUpperCase()
    .replace(
      /^(MERCEDES-BENZ|AUDI|BMW|VW|OPEL|PORSCHE|VOLKSWAGEN|CUPRA) +/,
      "",
    );
  let model = "";
  if (brand === "Mercedes-Benz" && /^[ABCEGSV] *\d/.test(n))
    model = n[0] + "-Klasse";
  else if (brand === "BMW" && /^[1-8]\d\d/.test(n)) model = n[0] + "er";
  else
    model =
      (vehicles[brand] || "")
        .split("|")
        .sort((a, b) => b.length - a.length)
        .find(
          (x) =>
            x &&
            fold(n).startsWith(fold(x)) &&
            (!/^[A-Z]+$/i.test(x) ||
              !/[A-Z]/.test(fold(n)[fold(x).length] || "")),
        ) || "";
  return { brand, model };
}
export function findTypes(
  db: Catalog,
  hsn: string,
  tsn: string,
  query: string,
) {
  const found = [];
  if (
    query
      ? fold(query).length < 2
      : !/^\d{4}$/.test(hsn) || !/^[A-Z0-9]{3}$/.test(tsn)
  )
    return [];
  for (const [maker, codes, group, rows] of db) {
    if (!query && !codes.split(",").includes(hsn)) continue;
    for (const [type, name, kw, drive] of rows) {
      if (query ? !fold(name).includes(fold(query)) : type !== tsn) continue;
      found.push({
        maker,
        group,
        type,
        name,
        kw,
        power: fuel[drive] || "",
        ...suggest(maker, name),
      });
      if (found.length === 40) return found;
    }
  }
  return found;
}
export function parseCard(s: string) {
  const text = s.toUpperCase();
  const vin = text.match(/\b[A-HJ-NPR-Z0-9]{17}\b/)?.[0] || "";
  const pair = text.match(
    /\b(\d{4})\s+(?:2[.,]2\s*)?([A-Z0-9]{3})[A-Z0-9]{0,5}\b/,
  );
  const hsn =
    text.match(/\b2[.,]1\s*[:)]?\s*(\d{4})\b/)?.[1] || pair?.[1] || "";
  const tsn =
    text.match(/\b2[.,]2\s*[:)]?\s*([A-Z0-9]{3})/)?.[1] || pair?.[2] || "";
  return { hsn, tsn, vin };
}
