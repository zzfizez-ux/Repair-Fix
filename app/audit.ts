import index from "../redaktion/index.json";
import { Guide } from "./data";
export const backlog = Object.entries(index.jobs).flatMap(([key, models]) =>
  Object.entries(models).map(([model, links]) => ({
    model,
    task: index.labels[key as keyof typeof index.labels],
    links: links as string[],
  })),
);
export function reference(digest: string, page: number) {
  const b = index.books.find((b) => b.digest === digest);
  if (!b) return;
  const code = b.model.match(/\((\w+)\)/)?.[1];
  return {
    model: b.model.split(" ")[0],
    year: +b.edition.slice(-4),
    variant: code + " · " + b.edition,
    source: b.source,
    illustration: Object.entries(b.pages).find(([, p]) => p === page)?.[0],
  };
}
export function normalizeKey(t: string) {
  return t
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}
export function audit(guides: Guide[]) {
  const seen = new Map<string, number[]>(),
    dupes = new Set<number>();
  const items = guides.flatMap((g) =>
    [g, ...(g.guide_fitments || [])].map((f) => ({
      title: g.title,
      brand: f.brand,
      model: f.model,
      variant: f.variant,
      start: f.year_start,
      end: f.year_end,
      source: f.source,
      live: !!g.published && (!("approved" in f) || f.approved),
      incomplete:
        !g.title.trim() ||
        !g.steps.length ||
        g.steps.some((s) => !s.trim()) ||
        !g.tools.trim() ||
        !/^https:\/\//.test(f.source) ||
        !!(f.year_start && f.year_end && f.year_start > f.year_end),
      missing:
        !f.brand?.trim() ||
        !f.model?.trim() ||
        !f.variant?.trim() ||
        !f.year_start ||
        !f.year_end,
    })),
  );
  items.forEach((f, i) => {
    const k = [f.title, f.brand, f.model, f.variant]
      .map((s) => normalizeKey(s || ""))
      .join("|");
    const prev = seen.get(k) || [];
    for (const n of prev)
      if (items[n].start! <= f.end! && f.start! <= items[n].end!) {
        dupes.add(n);
        dupes.add(i);
      }
    prev.push(i);
    seen.set(k, prev);
  });
  return items.map((f, i) => ({
    ...f,
    duplicate: dupes.has(i),
    status: f.incomplete || dupes.has(i) ? 2 : f.missing ? 3 : f.live ? 0 : 1,
  }));
}
