import editions from "./editions.json";
import { collect, Manual, Mode, draft } from "./importer";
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
  ["Fußmatten", /Fußmatte|floor mat/i],
  ["Abdeckung", /Gepäckraumabdeckung|load compartment cover/i],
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
  const [docs, Docs] = useState<Manual[]>([]),
    [mode, ModeSet] = useState<Mode>("auto"),
    [lang, Lang] = useState("deu"),
    [report, Report] = useState("");
  const abort = useRef<AbortController | null>(null);
  const current = docs.find((d) => d.digest === digest);
  const proposal = draft(pages[page - 1] || "");
  const token = useRef(0);
  useEffect(
    () => () => {
      token.current++;
      abort.current?.abort();
    },
    [],
  );
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  const edition = editions.find((e) => e.digest === digest);
  const available = expandGuides(guides);
  const [filter, setFilter] = useState("");
  const [area, setArea] = useState("");
  const areas = Array.from(
    new Set(
      available
        .filter((g) => g.brand === "Mercedes-Benz")
        .map((g) => g.category),
    ),
  ).sort();
  const normalizeSearch = (t: string) =>
    t
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[- ]/g, "");
  const terms = filter.trim().split(/\s+/).map(normalizeSearch);
  const matches = available.filter(
    (g) =>
      g.brand === "Mercedes-Benz" &&
      (!area || area === g.category) &&
      terms.every((t) =>
        [g.model, g.variant, g.year_start, g.title, g.category, g.tools].some(
          (value) => normalizeSearch(String(value)).includes(t),
        ),
      ),
  );
  const models = Array.from(new Set(matches.map((g) => g.model))).sort();
  const hit = known[digest],
    match =
      hit &&
      expandGuides(guides).find(
        (g) =>
          g.model === "C-Klasse" &&
          g.illustration === "rear-two-clips" &&
          g.variant?.includes(hit[0]),
      );
  function focusDoc(m: Manual, n?: number) {
    reset?.();
    F(m.file);
    H(m.digest);
    Pages(m.pages);
    U(URL.createObjectURL(m.file));
    P(n || known[m.digest]?.[1] || m.pages.findIndex(Boolean) + 1);
    Q("");
    set(
      m.pages.filter((t) => t.length > 0).length +
        " von " +
        m.pages.length +
        " Seiten mit Text" +
        (m.failed.length ? " · Nicht erkannt: " + m.failed.join(", ") : ""),
    );
  }
  async function read(files: File[]) {
    abort.current?.abort();
    const stop = new AbortController();
    abort.current = stop;
    const job = ++token.current;
    reset?.();
    Docs([]);
    F(undefined);
    H("");
    Pages([]);
    P(0);
    U("");
    Q("");
    set("");
    B(true);
    let first: Manual | undefined;
    try {
      const result = await collect(
        files,
        mode,
        lang,
        stop.signal,
        (s) => {
          if (job === token.current) Report(s);
        },
        (m) => {
          if (job !== token.current) return;
          Docs((old) => [...old, m]);
          if (!first) {
            first = m;
            focusDoc(m);
          }
        },
      );
      if (job === token.current) Report(result);
    } catch {
      if (job === token.current)
        Report(
          "Import unterbrochen. Bitte Internetverbindung und Browser prüfen.",
        );
    } finally {
      if (job === token.current) B(false);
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
        Durchsuche mehrere PDFs auf einmal. Die Dateien bleiben auf deinem Gerät
        {pick ? ", bis du sie ausdrücklich archivierst" : ""}.
      </p>
      <div className="pair">
        <label>
          Texterkennung
          <select
            disabled={busy}
            value={mode}
            onChange={(e) => ModeSet(e.target.value as Mode)}
          >
            <option value="auto">Automatisch</option>
            <option value="all">Alle Seiten</option>
            <option value="text">Nur PDF-Text</option>
          </select>
        </label>
        <label>
          Scan-Sprache
          <select
            disabled={busy || mode === "text"}
            value={lang}
            onChange={(e) => Lang(e.target.value)}
          >
            <option value="deu">Deutsch</option>
            <option value="eng">English</option>
            <option value="deu+eng">DE + EN</option>
          </select>
        </label>
      </div>
      <label className="upload">
        <FileSearch size={20} /> PDFs wählen · je bis 80 MB lokal
        <input
          type="file"
          multiple
          disabled={busy}
          accept="application/pdf"
          hidden
          onChange={(e) => {
            const f = Array.from(e.target.files || []);
            if (f.length) read(f);
            e.target.value = "";
          }}
        />
      </label>
      <small>
        Automatisch erkennt textarme Bildseiten. Bei gemischten Scans wähle
        „Alle Seiten“. OCR kann Zahlen und Warnungen falsch lesen.
      </small>
      <small className="report" aria-live="polite">
        {report}
      </small>
      {docs.length > 0 && (
        <label>
          Datei auswählen
          <select
            value={digest}
            onChange={(e) =>
              focusDoc(docs.find((d) => d.digest === e.target.value)!)
            }
          >
            {docs.map((d, i) => (
              <option value={d.digest} key={d.digest}>
                {i + 1} · {d.file.name} ({d.pages.length})
              </option>
            ))}
          </select>
        </label>
      )}
      <small role="status">{status}</small>
      {!file && open && (
        <>
          <h3>Mercedes-Benz · Bildanleitungen</h3>
          <input
            type="search"
            aria-label="Bildanleitungen durchsuchen"
            placeholder="Modell, Baujahr oder Aufgabe"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <div
            className="catalogFilters"
            role="group"
            aria-label="Reparaturbereich"
          >
            {["", ...areas].map((a) => (
              <button
                type="button"
                key={a}
                aria-pressed={a === area}
                onClick={() => setArea(a)}
              >
                {a || "Alle"}
              </button>
            ))}
          </div>
          <small aria-live="polite">
            {matches.length} Zuordnungen · {models.length} Modellreihen
          </small>
          {models.length === 0 && (
            <p>
              Keine passende Bildanleitung. Versuche es mit weniger
              Suchbegriffen.
            </p>
          )}
          {models.map((model) => (
            <details
              key={model + area}
              open={!!filter.trim() || model === models[0]}
            >
              <summary>
                {model} · {matches.filter((g) => g.model === model).length}{" "}
                Zuordnungen
              </summary>
              {matches
                .filter((g) => g.model === model)
                .map((g) => (
                  <button
                    className="entry"
                    key={g.id + g.source}
                    onClick={() => open(g)}
                  >
                    <span>
                      {g.title}
                      <small>
                        {g.variant} · S. {g.printed_page}
                      </small>
                    </span>
                    <BookOpen size={20} />
                  </button>
                ))}
            </details>
          ))}
        </>
      )}
      {busy && (
        <button
          onClick={() => {
            token.current++;
            abort.current?.abort();
            B(false);
            Report("Abgebrochen · gelesene Dateien bleiben verfügbar");
          }}
        >
          Abbrechen
        </button>
      )}
      {edition && (
        <>
          <h3>
            {edition.model} · {edition.variant}
          </h3>
          {available
            .filter(
              (g) =>
                g.source.startsWith(edition.source + "#") &&
                !(match && open && g.id === match.id),
            )
            .map((g) => (
              <button
                key={g.id}
                onClick={() =>
                  open ? open(g) : P(Number(g.source.split("#page=")[1]))
                }
              >
                {g.title} · S. {g.printed_page}
              </button>
            ))}
        </>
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
      {pick && current && current.drafts.length > 0 && (
        <details>
          <summary>
            {current.drafts.length} Seiten mit Entwurfsvorschlägen
          </summary>
          <div className="results">
            {current.drafts.map((i) => (
              <button key={i} onClick={() => P(i)}>
                Seite {i} ·{" "}
                {draft(current.pages[i - 1]).title ||
                  draft(current.pages[i - 1]).steps[0].slice(0, 75)}
              </button>
            ))}
          </div>
        </details>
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
              {current?.scans.includes(page) && (
                <strong>
                  Scan erkannt · Zahlen und Warnhinweise im Original prüfen.
                </strong>
              )}
              <p style={{ whiteSpace: "pre-line" }}>{pages[page - 1]}</p>
              {pick && (
                <details>
                  <summary>
                    Automatischer Entwurf · {proposal.steps.length} Textstellen
                  </summary>
                  <p>
                    {proposal.blocked
                      ? "Technische Prüfung erforderlich."
                      : "Ungeprüfte Auszüge. Mit dem vollständigen Original vergleichen."}
                  </p>
                  <ol>
                    {proposal.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </details>
              )}
              {pick && file && (
                <button
                  className="hot"
                  onClick={() =>
                    pick({
                      file,
                      digest,
                      page,
                      text: pages[page - 1],
                      url: edition
                        ? edition.source + "#page=" + page
                        : match && page === hit[1]
                          ? match.source
                          : "",
                    })
                  }
                >
                  Seite für Entwurf auswählen
                </button>
              )}
            </div>
          )}
          {term && docs.length > 1 && (
            <div className="row">
              {docs
                .filter((d) => d.digest !== digest)
                .map((d) => {
                  const i = d.pages.findIndex((t) =>
                    topic ? topic[1].test(t) : normalize(t).includes(term),
                  );
                  return i === -1 ? null : (
                    <button
                      key={d.digest}
                      onClick={() => {
                        focusDoc(d, i + 1);
                        Q(query);
                      }}
                    >
                      Auch in {d.file.name} · S. {i + 1}
                    </button>
                  );
                })}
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
  const auto = draft(src?.text || "");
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
  const revision = useRef(0);
  const [linked, Linked] = useState<string[]>([]);
  async function choose(s: Source) {
    const current = ++revision.current;
    Linked([]);
    S(s);
    E("");
    V((v) => v + 1);
    N("Prüfe vorhandene Quellen …");
    const { data, error } = await db
      .from("manual_sources")
      .select("guide_id")
      .eq("digest", s.digest)
      .eq("page", s.page);
    if (current !== revision.current) return;
    const ids = (data ?? []).map((d) => d.guide_id);
    Linked(ids);
    const similar =
      !s.url && rear.test(s.text)
        ? guides.find(
            (g) =>
              g.illustration ===
              (/zwei zapfen|both lugs/i.test(s.text)
                ? "twin-lug"
                : /beide clips|both release clips/i.test(s.text)
                  ? "rear-two-clips"
                  : ""),
          )
        : undefined;
    E(ids.length > 1 ? "" : ids[0] || similar?.id || "");
    N(
      error?.message ||
        (ids.length > 1
          ? "Mehrere Anleitungen nutzen diese Seite. Wähle die passende Zuordnung aus."
          : data?.length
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
          revision.current++;
          Linked([]);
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
          <button disabled={busy || src.file.size > 52428800} onClick={archive}>
            {src.file.size > 52428800
              ? "Nur lokal · privates Archiv bis 50 MB"
              : "PDF privat archivieren"}
          </button>
        </>
      )}
      <p role="status">{notice}</p>
      {linked.length > 1 && (
        <div className="catalogFilters">
          {guides
            .filter((g) => linked.includes(g.id))
            .map((g) => (
              <button
                type="button"
                aria-pressed={existing === g.id}
                key={g.id}
                onClick={() => E(g.id)}
              >
                {g.title}
              </button>
            ))}
        </div>
      )}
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
          const ed = editions.find((e) => e.digest === src?.digest);
          const hit = src && known[src.digest],
            year = ed?.year || hit?.[0].slice(-4);
          const defaults: Record<string, string | number | undefined> = {
            brand: "Mercedes-Benz",
            model: ed?.model || (hit ? "C-Klasse" : undefined),
            year_start: year,
            year_end: year,
            variant:
              ed?.variant ||
              (hit ? "S205 T-Modell · Handbuch " + hit[0] + " · " : undefined),
            source: src?.url.split("#")[0],
            page: src?.page,
            printed: (ed || hit) && src ? src.page - 3 : undefined,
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
            {src && (
              <p>
                {auto.blocked
                  ? "Sicherheitsrelevante Seite. Bitte fachlich prüfen und manuell erfassen."
                  : "Automatischer Entwurf aus Textstellen. Prüfe Reihenfolge, Warnungen und Werte am Original. Bearbeite den Entwurf vor der Freigabe."}
              </p>
            )}
            <input
              required
              name="title"
              defaultValue={auto.title}
              placeholder="Reparatur"
            />
            <select name="category">
              {labels[0].slice(17, 27).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <input
              name="tools"
              defaultValue={auto.tools}
              required
              placeholder="Werkzeug und Material"
            />
            <textarea
              required
              name="steps"
              defaultValue={auto.steps.join("\n")}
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
