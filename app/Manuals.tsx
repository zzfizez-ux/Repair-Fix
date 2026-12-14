import { useEffect, useRef, useState } from "react";
import { FileSearch, BookOpen } from "lucide-react";
import { db } from "./db";
import { Guide, expandGuides, labels } from "./data";

type Source = {
  file: File;
  digest: string;
  page: number;
  text: string;
  url: string;
};
const known: Record<string, [string, number]> = {
  af4187c549dd1445d2835ba234d670441cd2b15ffc89ea12ff178dbee2712331: [
    "09/2016",
    136,
  ],
  "3ca27d826499ddcbd44dbf225e598f5906c90b95c7c45600cf00b97ed8414541": [
    "03/2016",
    138,
  ],
  "7b27b48b909e382bd2122b9620d43ceee6a78e0f0c3c00d8e4626e0b8959877b": [
    "09/2015",
    140,
  ],
};
const normalize = (t: string) =>
  t
    .toLowerCase()
    .replace(/[-­]\s+/g, "")
    .replace(/\s+/g, " ")
    .trim();
const rear =
  /heckwischer|heckscheibenwischer|rear (?:window )?wiper|wischerblatt.*heckscheibe/i;
const topics = [
  ["Heckwischer", rear],
  ["Beleuchtung", /glühlampe|leuchtmittel|replacing bulbs|changing bulbs/i],
  ["Reifen", /reifenpanne|reifendruck|tyre pressure|flat tyre/i],
  ["Motoröl", /motoröl|engine oil/i],
  ["Sicherungen", /sicherungen|fuses/i],
  ["Filter", /luftfilter|air filter|pollenfilter/i],
] as const;
export function ManualReader({
  guides,
  open,
  pick,
  reset,
}: {
  guides: Guide[];
  open?: (g: Guide) => void;
  reset?: () => void;
  pick?: (s: Source) => void;
}) {
  const [status, set] = useState(""),
    [pages, Pages] = useState<string[]>([]),
    [query, Q] = useState(""),
    [file, F] = useState<File>(),
    [digest, H] = useState(""),
    [url, U] = useState(""),
    [page, P] = useState(0),
    [busy, B] = useState(false);
  const token = useRef(0);
  useEffect(
    () => () => {
      token.current++;
    },
    [],
  );
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  const hit = known[digest],
    match =
      hit &&
      expandGuides(guides).find(
        (g) =>
          g.illustration === "rear-two-clips" && g.variant?.includes(hit[0]),
      );
  async function read(f: File) {
    const job = ++token.current;
    reset?.();
    F(f);
    H("");
    Pages([]);
    P(0);
    U("");
    Q("");
    set("PDF wird geprüft …");
    B(true);
    let task;
    try {
      if (f.size > 50 * 1024 * 1024)
        throw Error("Bitte eine PDF bis 50 MB wählen.");
      const data = await f.arrayBuffer();
      const hash = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
        (b) => b.toString(16).padStart(2, "0"),
      ).join("");
      if (job !== token.current) return;
      H(hash);
      U(URL.createObjectURL(f));
      const root = new URL("./public/", location.href);
      const path = new URL("pdf.min.mjs", root).href;
      const pdf = await import(/* webpackIgnore: true */ path);
      pdf.GlobalWorkerOptions.workerSrc = new URL(
        "pdf.worker.min.mjs",
        root,
      ).href;
      task = pdf.getDocument({
        data: new Uint8Array(data),
        isEvalSupported: false,
        useWorkerFetch: false,
        disableFontFace: true,
      });
      const doc = await task.promise;
      const list: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        if (job !== token.current) return;
        if (i === 1 || i % 10 === 0)
          set("Lese Seite " + i + " von " + doc.numPages);
        const p = await doc.getPage(i);
        const content = await p.getTextContent();
        list.push(
          content.items
            .map((item: { str?: string }) => item.str || "")
            .join(" ")
            .replace(/\s+/g, " ")
            .trim(),
        );
        p.cleanup();
      }
      if (job !== token.current) return;
      Pages(list);
      const count = list.filter((t) => t.length > 30).length;
      set(
        count
          ? count + " von " + list.length + " Seiten mit Text"
          : "Kein lesbarer Text. Für Scans ist eine Texterkennung nötig.",
      );
      if (known[hash]) {
        P(known[hash][1]);
        Q("Heckwischer");
      }
    } catch (e) {
      if (job === token.current) {
        console.warn(e);
        set(
          f.size > 50 * 1024 * 1024
            ? "Datei zu groß. Maximal 50 MB."
            : "PDF nicht lesbar. Bitte eine unverschlüsselte Text-PDF in einem aktuellen Browser wählen.",
        );
      }
    } finally {
      if (job === token.current) B(false);
      await task?.destroy();
    }
  }
  const index = pages.map((text, i) => ({ text, i: i + 1 }));
  const term = normalize(query);
  const topic = topics.find(([name]) => normalize(name) === term);
  const hits = index.filter((x) =>
    topic
      ? topic[1].test(x.text)
      : term
        ? normalize(x.text).includes(term)
        : false,
  );
  return (
    <section className="reader">
      <h2>{pick ? "Quellenimport" : "Handbuch durchsuchen"}</h2>
      <p>
        Suche direkt in deinem PDF. Die Datei bleibt auf deinem Gerät
        {pick ? ", bis du sie ausdrücklich archivierst" : ""}.
      </p>
      <label className="upload">
        <FileSearch size={20} /> {file?.name || "PDF auswählen · bis 50 MB"}
        <input
          type="file"
          accept="application/pdf"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) read(f);
            e.target.value = "";
          }}
        />
      </label>
      <small role="status">{status}</small>
      {!file && open && (
        <>
          <h3>Ohne PDF ausprobieren</h3>
          <p>
            Mercedes-Benz C-Klasse · T-Modell S205
            <br />
            Wischerblatt hinten mit zwei Halteclips
          </p>
          {expandGuides(guides)
            .filter(
              (g) =>
                g.illustration === "rear-two-clips" && g.model === "C-Klasse",
            )
            .map((g) => (
              <button className="entry" key={g.source} onClick={() => open(g)}>
                <span>
                  {g.variant?.split(" · ").slice(1).join(" · ")}
                  <small>
                    Bildanleitung · Original auf Seite {g.printed_page}
                  </small>
                </span>
                <BookOpen size={20} />
              </button>
            ))}
        </>
      )}
      {busy && (
        <button
          onClick={() => {
            token.current++;
            B(false);
            set("Lesen abgebrochen");
          }}
        >
          Abbrechen
        </button>
      )}
      {hit && (
        <div className="kit">
          <BookOpen />
          <span>
            Mercedes-Benz · C-Klasse S205
            <small>
              Ausgabe {hit[0]} · PDF-Seite {hit[1]}
            </small>
          </span>
        </div>
      )}
      {match && open && (
        <button className="hot" onClick={() => open(match)}>
          Bildanleitung · {match.title}
        </button>
      )}
      {pages.length > 0 && (
        <>
          <input
            type="search"
            placeholder="Begriff im Handbuch suchen"
            value={query}
            onChange={(e) => {
              P(0);
              Q(e.target.value);
            }}
          />
          <div className="row">
            {topics.map(
              ([name, re]) =>
                index.some((x) => re.test(x.text)) && (
                  <button
                    key={name}
                    onClick={() => {
                      P(0);
                      Q(name);
                    }}
                  >
                    {name}
                  </button>
                ),
            )}
          </div>
          <label>
            PDF-Seite direkt öffnen
            <input
              type="number"
              min={1}
              max={pages.length}
              value={page || ""}
              onChange={(e) => P(+e.target.value)}
            />
          </label>
          {!!pages[page - 1] && (
            <div className="sourcepage">
              <a target="_blank" rel="noreferrer" href={url + "#page=" + page}>
                Seite {page} im PDF öffnen ↗
              </a>
              <p>{pages[page - 1]}</p>
              {pick && file && (
                <button
                  className="hot"
                  onClick={() =>
                    pick({
                      file,
                      digest,
                      page,
                      text: pages[page - 1],
                      url: match && page === hit[1] ? match.source : "",
                    })
                  }
                >
                  Seite für Entwurf auswählen
                </button>
              )}
            </div>
          )}
          {term && <h3>{hits.length} Trefferseiten</h3>}
          <div className="results">
            {hits.map((x) => {
              const at = topic
                ? x.text.search(topic[1])
                : x.text.toLowerCase().indexOf(term);
              return (
                <button className="entry" key={x.i} onClick={() => P(x.i)}>
                  <span>
                    Seite {x.i}
                    <small>
                      …{" "}
                      {x.text.slice(Math.max(0, at - 45), Math.max(0, at) + 95)}{" "}
                      …
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export function Admin({
  guides,
  reload,
}: {
  guides: Guide[];
  reload: () => void;
}) {
  const [src, S] = useState<Source>(),
    [notice, N] = useState(""),
    [existing, E] = useState(""),
    [busy, B] = useState(false),
    [version, V] = useState(0);
  const selected = guides.find((g) => g.id === existing);
  const codes =
    src?.text.match(
      /\b(?:[WSCRXVA] ?[1-9]\d{2}|(?:OM|M) ?\d{3}(?:\.\d{3})?)\b/g,
    ) || [];
  const tools =
    src?.text.match(
      /(?:Torx\s*T?\d+|SW\s*\d+|Schraubendreher|Drehmomentschlüssel|Steckschlüssel|Zange|screwdriver|torque wrench|pliers)/gi,
    ) || [];
  const subjects = topics
    .filter(([, re]) => src && re.test(src.text))
    .map(([label]) => label);
  async function choose(s: Source) {
    S(s);
    V((v) => v + 1);
    N("Prüfe vorhandene Quellen …");
    const { data, error } = await db
      .from("manual_sources")
      .select("guide_id")
      .eq("digest", s.digest)
      .eq("page", s.page);
    const similar = rear.test(s.text)
      ? guides.find((g) => g.illustration === "rear-two-clips")
      : undefined;
    E(data?.[0]?.guide_id || similar?.id || "");
    N(
      error?.message ||
        (data?.length
          ? "Diese Seite ist bereits verknüpft."
          : similar
            ? "Ähnliche Anleitung gefunden. Bitte die Befestigung vergleichen."
            : "Seite ausgewählt. Angaben vor dem Speichern prüfen."),
    );
  }
  async function archive() {
    if (!src) return;
    B(true);
    const path = src.digest + ".pdf";
    const { error } = await db.storage.from("manuals").upload(path, src.file, {
      upsert: false,
      contentType: "application/pdf",
    });
    N(
      !error
        ? "Privat archiviert."
        : /exists|duplicate/i.test(error.message)
          ? "Dieses PDF ist bereits im Archiv."
          : error.message,
    );
    B(false);
  }
  return (
    <>
      <ManualReader
        guides={guides}
        pick={choose}
        reset={() => {
          S(undefined);
          N("");
          E("");
          V((v) => v + 1);
        }}
      />
      {src && (
        <>
          <h3>
            {src.file.name} · Seite {src.page}
          </h3>
          <small>Texttreffer zur Prüfung</small>
          <p>
            {[...new Set([...codes, ...subjects, ...tools])].join(" · ") ||
              "Keine eindeutigen Begriffe erkannt"}
          </p>
          <button disabled={busy} onClick={archive}>
            PDF privat archivieren
          </button>
        </>
      )}
      <p role="status">{notice}</p>
      <h3>Anleitung zuordnen</h3>
      <select value={existing} onChange={(e) => E(e.target.value)}>
        <option value="">Neue Anleitung</option>
        {guides.map((g) => (
          <option key={g.id} value={g.id}>
            {g.title} · {g.variant}
          </option>
        ))}
      </select>
      {selected && (
        <>
          <p>
            Werkzeuge, Schritte und vorhandene Skizzen werden übernommen.
            Speichere nur die neue Zuordnung.
          </p>
          <ol>
            {selected.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </>
      )}
      <form
        key={version + "-" + existing}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            d = new FormData(form),
            get = (k: string) => String(d.get(k) || "").trim();
          const base = {
            brand: get("brand"),
            model: get("model"),
            year_start: +get("year_start"),
            year_end: +get("year_end"),
            variant: get("variant"),
            source: get("source").split("#")[0] + "#page=" + get("page"),
            printed_page: +get("printed") || null,
          };
          if (
            !base.variant ||
            !base.model ||
            base.year_end < base.year_start ||
            !base.source.startsWith("https://")
          )
            return N("Fahrzeug, Baujahre und öffentliche HTTPS-Quelle prüfen.");
          const same = guides.find(
            (g) =>
              [g, ...(g.guide_fitments || [])].some(
                (f) =>
                  normalize(f.brand || "") === normalize(base.brand) &&
                  normalize(f.model || "") === normalize(base.model) &&
                  normalize(f.variant || "") === normalize(base.variant) &&
                  f.year_start! <= base.year_end &&
                  f.year_end! >= base.year_start,
              ) &&
              (selected
                ? g.id === selected.id
                : normalize(g.title) === normalize(get("title"))),
          );
          if (same)
            return N("Diese Zuordnung existiert bereits für " + same.title);
          const changes = Object.fromEntries(
            (selected?.steps || []).flatMap((s, i) =>
              get("change" + i) && get("change" + i) !== s
                ? [[String(i + 1), get("change" + i)]]
                : [],
            ),
          );
          const steps = get("steps")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
          B(true);
          try {
            const result = selected
              ? await db
                  .from("guide_fitments")
                  .insert({ ...base, guide_id: existing, changes })
                  .select("id")
                  .single()
              : await db
                  .from("guides")
                  .insert({
                    ...base,
                    title: get("title"),
                    category: get("category"),
                    steps,
                    tools: get("tools"),
                  })
                  .select("id")
                  .single();
            if (result.error)
              return N(
                result.error.code === "23505"
                  ? "Ablauf oder Zuordnung bereits vorhanden. Bestehende Anleitung wählen."
                  : result.error.message,
              );
            let warning = "";
            if (src) {
              const { error } = await db.from("manual_sources").insert({
                digest: src.digest,
                page: src.page,
                guide_id: existing || result.data.id,
              });
              if (error && error.code !== "23505")
                warning = " Quellenbezug fehlgeschlagen: " + error.message;
            }
            N("Entwurf gespeichert. Vor der Freigabe prüfen." + warning);
            reload();
          } finally {
            B(false);
          }
        }}
      >
        {Object.entries({
          brand: "Marke",
          model: "Modell",
          year_start: "Ab Baujahr",
          year_end: "Bis Baujahr",
          variant: "Baureihe, Motorcode und relevante Ausstattung",
          source: "Öffentlicher Link zum Handbuch",
          page: "PDF-Seite",
          printed: "Gedruckte Seite",
        }).map(([k, v]) => {
          const hit = src && known[src.digest],
            year = hit?.[0].slice(-4);
          const defaults: Record<string, string | number | undefined> = {
            brand: "Mercedes-Benz",
            model: hit ? "C-Klasse" : undefined,
            year_start: year,
            year_end: year,
            variant: hit
              ? "S205 T-Modell · Handbuch " + hit[0] + " · "
              : undefined,
            source: src?.url.split("#")[0],
            page: src?.page,
            printed: hit && src ? src.page - 3 : undefined,
          };
          return (
            <label key={k}>
              {v}
              <input
                name={k}
                required={k !== "printed"}
                defaultValue={defaults[k]}
                type={
                  k === "source"
                    ? "url"
                    : ["brand", "model", "variant"].includes(k)
                      ? "text"
                      : "number"
                }
                min={1}
                readOnly={k === "page" && !!src}
              />
            </label>
          );
        })}
        {selected ? (
          <details>
            <summary>Abweichende Schritte</summary>
            {selected.steps.map((s, i) => (
              <label key={i}>
                Schritt {i + 1}
                <textarea name={"change" + i} placeholder={s} />
              </label>
            ))}
          </details>
        ) : (
          <>
            <input required name="title" placeholder="Reparatur" />
            <select name="category">
              {labels[0].slice(17, 27).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <input name="tools" required placeholder="Werkzeug und Material" />
            <textarea
              required
              name="steps"
              placeholder="Eigene Kurzfassung · ein Schritt je Zeile"
            />
          </>
        )}
        <button disabled={busy} className="hot">
          Entwurf speichern
        </button>
      </form>
      <p role="status">{notice}</p>
      <h3>Zuordnungen prüfen</h3>
      {guides.flatMap(
        (g) =>
          g.guide_fitments?.map((f) => (
            <details key={f.id || f.variant}>
              <summary>
                {f.approved ? "✓" : "Entwurf"} · {g.title} · {f.model}{" "}
                {f.variant}
              </summary>
              {f.brand} {f.year_start}–{f.year_end}
              <a target="_blank" rel="noreferrer" href={f.source}>
                Original öffnen ↗
              </a>
              <p>{g.tools}</p>
              <ol>
                {g.steps.map((s, i) => (
                  <li key={i}>{f.changes[i + 1] || s}</li>
                ))}
              </ol>
              <button
                disabled={!f.id}
                onClick={async () => {
                  if (
                    !f.approved &&
                    !confirm(
                      "Quelle, Rechte, Fahrzeug, Skizzen und Arbeitsschritte geprüft?",
                    )
                  )
                    return;
                  const { error } = await db
                    .from("guide_fitments")
                    .update({ approved: !f.approved })
                    .eq("id", f.id!);
                  N(error?.message || "Aktualisiert");
                  reload();
                }}
              >
                {f.approved ? "Zuordnung zurückziehen" : "Zuordnung freigeben"}
              </button>
            </details>
          )) || [],
      )}
      <h3>Basisanleitungen</h3>
    </>
  );
}
