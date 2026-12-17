import { useMemo, useState } from "react";
import { Guide } from "./data";
import { useLanguage } from "./locale";
import { audit, backlog } from "./audit";
export function Review({ guides }: { guides: Guide[] }) {
  const { tr, variant, search } = useLanguage();
  const [selected, S] = useState(-1),
    [query, Q] = useState(""),
    [limit, L] = useState(12);
  const items = useMemo(() => audit(guides), [guides]);
  const names = [
    tr("Freigegeben"),
    tr("Prüfung offen"),
    tr("Konflikt / Lücke"),
    tr("Fahrzeugdaten fehlen"),
  ];
  const searchTerm = search(query);
  const found = backlog.filter((x) =>
    search(x.model + " " + x.task + " " + tr(x.task)).includes(searchTerm),
  );
  const rows = items.filter(
    (x) =>
      x.status === selected &&
      search(
        [x.brand, tr(x.model || ""), x.variant, tr(x.title)].join(" "),
      ).includes(searchTerm),
  );
  const groups = [...new Set(items.map((x) => x.brand).filter(Boolean))];
  return (
    <section className="review">
      <h2>{tr("Redaktion")}</h2>
      <small>
        {guides.filter((g) => g.published).length} {tr("Anleitungen")} ·{" "}
        {items.length} {tr("Zuordnungen")}
      </small>
      <div className="metrics">
        {names.map((name, i) => (
          <button
            key={i}
            aria-pressed={selected === i}
            onClick={() => {
              S(selected === i ? -1 : i);
              Q("");
              L(12);
            }}
          >
            <strong>{items.filter((x) => x.status === i).length}</strong>
            {name}
          </button>
        ))}
      </div>
      <button
        className="entry"
        aria-expanded={selected === 4}
        onClick={() => {
          S(selected === 4 ? -1 : 4);
          Q("");
          L(12);
        }}
      >
        Mercedes-Benz · {tr("Quellen prüfen")}{" "}
        <b>
          {backlog.length} {selected === 4 ? "−" : "+"}
        </b>
      </button>
      {selected >= 0 && (
        <div className="reviewList">
          {selected === 4 && (
            <small>
              {tr(
                "Rechercheliste · Originaltitel auf Deutsch. Kompatibilität offen.",
              )}
            </small>
          )}
          <input
            type="search"
            value={query}
            onChange={(e) => {
              Q(e.target.value);
              L(12);
            }}
            placeholder={tr("Modell oder Arbeit suchen")}
            aria-label={tr("Modell oder Arbeit suchen")}
          />
          {selected === 4
            ? found.slice(0, limit).map((r) => (
                <details key={r.model + r.task}>
                  <summary>
                    {r.model} · {tr(r.task)}
                  </summary>
                  {r.links.map((u) => (
                    <a key={u} href={u} target="_blank" rel="noreferrer">
                      AUTODOC · {u.split("-").pop()} ↗{" "}
                    </a>
                  ))}
                </details>
              ))
            : rows.slice(0, limit).map((r, i) => (
                <details key={i + r.source}>
                  <summary>
                    {tr(r.model || "")} · {tr(r.title)}
                  </summary>
                  {r.brand} · {variant(r.variant)} · {r.start}–{r.end}
                  <small>
                    {r.duplicate ? tr("Mögliches Duplikat") : names[r.status]}
                  </small>
                  {/^https:\/\//.test(r.source) && (
                    <a target="_blank" rel="noreferrer" href={r.source}>
                      {tr("Original öffnen ↗")}
                    </a>
                  )}
                </details>
              ))}
          {!(selected === 4 ? found : rows).length && <p>0</p>}
          {(selected === 4 ? found : rows).length > limit && (
            <button onClick={() => L(limit + 20)}>+ 20</button>
          )}
        </div>
      )}
      <details>
        <summary>{tr("Veröffentlicht je Marke")}</summary>
        {groups.map((b) => {
          const set = items.filter((x) => x.brand === b),
            count = set.filter((x) => x.live).length;
          return (
            <div key={b}>
              {b} · {count} / {set.length}
              <progress aria-label={b} value={count} max={set.length} />
            </div>
          );
        })}
        <small>{tr("Anteil am erfassten Bestand")}</small>
      </details>
    </section>
  );
}
