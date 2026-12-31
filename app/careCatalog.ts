import { opelServices, profilesFor } from "./service";
export { profilesFor };
import care from "./care.json";
import type { Guide } from "./data";
export const handbooks: Record<string, string> = {
  Audi: "https://ownersmanual.audi.com/home/de_DE?origin=AudiDE&vin=",
  BMW: "https://baonline.bmw.com/?brand=bmw&locale=de-DE",
  "Mercedes-Benz":
    "https://www.mercedes-benz.de/passengercars/services/manuals.html",
  Opel: "https://www.opel.de/service/betriebsanleitungen.html",
  Porsche: "https://ask.porsche.com/de/de-DE/owner-manual/",
  Volkswagen:
    "https://www.volkswagen.de/de/besitzer-und-service/ueber-ihr-auto/digitale-betriebsanleitung.html",
  Smart: "https://manual.smart.com/de",
  Ford: "https://www.ford.de/hilfe/betriebsanleitungen",
};
type Car = { brand: string; model: string; year: string };
const books: [string, string, string, number, number][] = [
  [
    "Astra K",
    "2019",
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Astra_K/2016_2021/2019/manual_user/ID-OASKOLSE1808-de_18_online.pdf",
    257,
    278,
  ],
  [
    "Astra K",
    "2018.5",
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Astra_K/2016_2021/2018_5/manual_user/ID-OASKOLSE1801-de_15_online.pdf",
    258,
    280,
  ],
  [
    "Astra K",
    "2017.5",
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Astra_K/2016_2021/2017_5/manual_user/ID-OASKOLSE1701-de_10_online.pdf",
    254,
    276,
  ],
  [
    "Astra K",
    "2019.5",
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Astra_K/2016_2021/2019_5/manual_user/ID-OASKOLSE1901-de_20_online.pdf",
    251,
    272,
  ],
  [
    "Corsa E",
    "2017.5",
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Corsa_E/2017_2022/2017_5/manual_user/ID-OCREOLSE1701-de_23_online.pdf",
    212,
    228,
  ],
  [
    "Corsa E",
    "2019",
    "https://public-servicebox.opel.com/OVddb/OV/de_DE/Corsa_E/2017_2022/2019/manual_user/ID-OCREOLSE1808-de_28_online.pdf",
    172,
    188,
  ],
];
export const editionsFor = (v: Car) =>
  books.filter(
    ([model, year]) =>
      v.brand === "Opel" &&
      model.split(" ")[0] === v.model &&
      year.split(".")[0] === v.year,
  );
export const carBasics: Guide[] = Object.entries(care)
  .filter(([, c]) => c.source.startsWith("https://"))
  .map(
    ([
      id,
      {
        text: [title, tools, ...steps],
        source,
        category,
      },
    ]) => ({ id, title, tools, steps, source, category }),
  );
export function careFor(v: Car, edition: string, exact: Guide[]) {
  const book = editionsFor(v).find((x) => x[2] === edition);
  const rows = carBasics.filter(
    (g) =>
      !(g.id === "washer" && exact.some((x) => x.illustration === "wash-fill")),
  );
  if (book) {
    const [model, year, url, w] = book;
    const id = model === "Astra K" ? "push" : "tabs";
    const {
      text: [title, remove, attach],
      category,
    } = care[id];
    const [tools, compare, lift, lower] = care.wiperCommon.text;
    const steps = [compare, lift, remove, attach, lower];
    rows.unshift({
      id,
      title,
      tools,
      steps,
      category,
      source: url + "#page=" + w,
      variant: model + " · " + year,
    });
    rows.splice(1, 0, ...opelServices(model, year, url, w));
  } else if (edition) {
    const profile = profilesFor(v).find((p) => p.label === edition);
    if (profile) rows.unshift(...profile.guides);
  }
  // Prefer confirmed handbook instructions over the generic washer guide.
  if (edition && rows.some((g) => g.variant && g.id.endsWith("-wash")))
    return rows.filter((g) => g.id !== "washer");
  return rows;
}
export function pressureNote(v: Car, edition: string) {
  const b = editionsFor(v).find((x) => x[2] === edition);
  if (b)
    return {
      label:
        b[0] === "Astra K"
          ? "Am linken vorderen Türrahmen nachsehen."
          : "Am rechten Türrahmen nachsehen.",
      url: b[2] + "#page=" + b[4],
    };
  if (v.brand === "Audi")
    return {
      label:
        "Audi nennt die Stirnseite der Fahrertür oder die B-Säule daneben.",
      url: "https://www.audi.de/de/kundenservice/haeufige-fragen/technik-und-service/",
    };
  if (v.brand === "Volkswagen")
    return {
      label:
        "VW empfiehlt bei Fahrzeugen mit Tankklappe auch einen Blick auf deren Innenseite.",
      url: "https://www.volkswagen.de/de/besitzer-und-service/service-und-ersatzteile/raeder-und-reifen/raederwissen.html/__layer/layers/as-4/service-und-ersatzteile/raeder-und-reifen/reifenwissen/reifendruck/master.layer",
    };
}
