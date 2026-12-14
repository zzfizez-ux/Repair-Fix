import { createContext, useContext } from "react";
import messages from "./messages.json";
import { labels, type Guide } from "./data";
export const speechLocales = ["de-DE", "en-GB", "fr-FR", "pl-PL", "ro-RO"];
function makeLocale(index: number) {
  const words = new Map(labels[0].map((s, i) => [s, labels[index][i]]));
  if (index)
    for (const [key, row] of Object.entries(messages))
      words.set(key, row[index - 1]);
  const tr = (text: string) => words.get(text) ?? text;
  const variant = (text?: string) =>
    !index || !text
      ? text
      : text
          .split(" · ")
          .map(
            (part) =>
              words.get(part) ??
              part.replace(/Handbuch|T-Modell|Schrägheck|Limousine/g, tr),
          )
          .join(" · ");
  const localGuide = (g: Guide): Guide => ({
    ...g,
    model: g.model && tr(g.model),
    variant: variant(g.variant),
    title: tr(g.title),
    tools: tr(g.tools),
    source: tr(g.source),
    steps: g.steps.map(tr),
  });
  const search = (s: string) =>
    s
      .toLocaleLowerCase(speechLocales[index])
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ł/g, "l")
      .replace(/ß/g, "ss")
      .replace(/[ -]/g, "");
  return {
    index,
    tr,
    variant,
    localGuide,
    search,
    voice: speechLocales[index],
  };
}
export const locales = labels.map((_, i) => makeLocale(i));
export const Language = createContext(locales[0]);
export const useLanguage = () => useContext(Language);
