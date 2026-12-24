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
  "Insignia B · 2020": [253, 162, 259],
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
export function opelCare(label: string, book: string) {
  if (!opel[label]) return [];
  const [dip, air, button] = opel[label];
  const add = attach(label, book);
  const list = [
    add("stick", dip, {
      ...stick,
      steps: [
        label === "Vivaro B · 2019" ? t.warm10 : t.warm5,
        ...stick.steps.slice(1),
      ],
    }),
    add("inlet", air, inlet),
  ];
  if (button) {
    const [title, remove, fit] = care.push.text;
    const [tools, compare, lift, lower] = care.wiperCommon.text;
    list.push(
      add("front", button, {
        title,
        tools,
        category: care.push.category,
        steps: [compare, lift, remove, fit, lower],
      }),
    );
  }
  return list;
}
