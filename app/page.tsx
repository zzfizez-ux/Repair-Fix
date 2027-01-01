"use client";
import { CareSketch } from "./CareSketch";
import {
  carBasics,
  handbooks,
  careFor,
  pressureNote,
  editionsFor,
  profilesFor,
} from "./careCatalog";
import { locales, Language } from "./locale";
import { series } from "./Diagrams";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ArrowRight,
  ArrowUpRight,
  Sun,
  Moon,
  UserRound,
  CarFront,
  ScanLine,
  Search,
  Globe,
  ChevronDown,
  Menu,
  X,
  Volume2,
  Camera,
  Plus,
  ChevronRight,
  Wrench,
  Hexagon,
} from "lucide-react";
import { vehicles, langs, labels, basics, Guide } from "./data";
import { Identify } from "./Identify";
import { Admin, ManualReader } from "./Manuals";
import { expandGuides } from "./data";
import { Toolbox } from "./tools";
import { Illustrated } from "./Wiper";
import sample from "./example.json";
import { db, emailReturn, confirmationURL, returnedSession } from "./db";
const empty = {
  brand: "",
  model: "",
  year: "",
  variant: "",
  km: "",
  date: "",
  notes: "",
  power: "",
  engine: "",
  hsn: "",
  tsn: "",
};
type Vehicle = typeof empty;
type Car = { id: string; vehicle: Vehicle };

export default function Home() {
  const [l, L] = useState(0),
    t = labels[l],
    [light, Light] = useState(false),
    [panel, P] = useState(""),
    [msg, M] = useState(""),
    [media, Media] = useState(""),
    [kind, K] = useState(""),
    [cat, C] = useState(-1),
    [q, Q] = useState(""),
    [more, More] = useState(false),
    [custom, Custom] = useState(false);
  const { tr, variant, localGuide, voice, search: fold } = locales[l];
  const title = (v: Vehicle) =>
    [v.brand, tr(v.model), v.year, variant(v.variant)].join(" ");
  const [v, V] = useState(empty),
    [cars, Cars] = useState<Car[]>([]),
    [id, I] = useState(""),
    [email, E] = useState(""),
    [uid, U] = useState(""),
    [admin, AdminMode] = useState(false),
    [tick, Reload] = useState(0),
    [guides, G] = useState<Guide[]>([]),
    [posts, Posts] = useState<
      { id: string; body: string; approved: boolean }[]
    >([]);
  const [rawGuide, H] = useState(basics[0]),
    [step, S] = useState(0),
    [level, D] = useState(0);
  const [freeBrand, free] = useState(false);
  const [opEdition, setEdition] = useState("");
  const guide = localGuide(rawGuide);
  const note = guide.id === "pressure" ? pressureNote(v, opEdition) : undefined;
  const isBasic = carBasics.some((x) => x.id === guide.id);
  const choices = editionsFor(v);

  const autodoc = guide.source.startsWith("https://club.autodoc.de/");
  const comparison =
    autodoc ||
    (guide.id.startsWith("svc-") &&
      !/^https:\/\/(public-servicebox.opel.com|static.oneweb.mercedes-benz.com|cdn.manual.smart.com)\//.test(
        guide.source,
      ));
  const audiManual = v.brand === "Audi" && Number(v.year) >= 2008 &&
    guide.id.startsWith("svc-") && guide.variant ? (
      <a className="manualHome" href={handbooks.Audi} target="_blank" rel="noreferrer">
        <BookOpen size={16} aria-hidden="true" />
        {tr("Audi-Bordbuch nach Modell oder FIN suchen ↗")}
      </a>
    ) : null;
  const [resending, Resending] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const illustratedGuide =
    (guide.illustration === "rear-two-clips" && guide.steps.length === 6) ||
    series[guide.illustration || ""]?.length === guide.steps.length;
  useEffect(() => {
    function deepLink() {
      if (location.hash === "#konto") go("login");
      if (location.hash === "#handbuch") go("reader");
      if (location.hash === "#s205-heckwischer") open(sample[0]);
    }
    deepLink();
    window.addEventListener("hashchange", deepLink);
    return () => window.removeEventListener("hashchange", deepLink);
  }, []);
  function go(p: string) {
    M("");
    P(p);
    window.speechSynthesis?.cancel();
    if (!p) {
      dialog.current?.close();
      if (["#konto", "#handbuch", "#s205-heckwischer"].includes(location.hash))
        history.replaceState(null, "", location.pathname + location.search);
    } else {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    }
  }
  useLayoutEffect(() => {
    const saved = Number(localStorage.rf_lang);
    L(labels[saved] ? saved : 0);
  }, []);
  useEffect(() => {
    let mounted = true;
    if (emailReturn !== "none") {
      if (emailReturn === "signup") {
        go("checking");
        db.auth
          .getSession()
          .then(async ({ data }) => {
            const session = data.session;
            const verified =
              session &&
              (await returnedSession(session.access_token)) &&
              (await db.auth.getUser()).data.user;
            if (!mounted) return;
            history.replaceState(null, "", location.pathname);
            go(
              verified &&
                verified.id === session?.user.id &&
                verified.email_confirmed_at
                ? "verified"
                : "invalid",
            );
          })
          .catch(() => {
            if (mounted) {
              history.replaceState(null, "", location.pathname);
              go("invalid");
            }
          });
      } else {
        history.replaceState(null, "", location.pathname);
        go(emailReturn);
      }
    }
    Light(localStorage.rf_theme === "light");
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("./sw.js");
    const { data } = db.auth.onAuthStateChange((_, s) => {
      U(s?.user.id || "");
      E(s?.user.email || "");
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = langs[l].toLowerCase();
    document.title = "Repair&Fix | " + t[6].replace(/\.$/, "");
    document
      .querySelector("meta[name=description]")
      ?.setAttribute("content", t[7]);
  }, [l]);
  useEffect(() => {
    if (media) return () => URL.revokeObjectURL(media);
  }, [media]);
  useEffect(() => {
    let active = true;
    AdminMode(false);
    Cars([]);
    I("");
    V(empty);
    G(JSON.parse(localStorage.rf_offlineGuides || "null") ?? sample);
    Posts([]);
    if (!uid) Cars(JSON.parse(localStorage.rf_cars || "[]"));
    else {
      db.rpc("rf_editor_access").then(({ data, error }) => {
        if (!active) return;
        if (error) {
          M(tr("Rollenprüfung fehlgeschlagen. Bitte erneut anmelden."));
          return;
        }
        AdminMode(data === true);
        if (data === true) {
          Reload((n) => n + 1);
          if (location.hash === "#konto") go("admin");
        }
      });
      db.from("garage")
        .select("id,vehicle")
        .then(({ data, error }) => {
          if (active) {
            Cars(data || []);
            if (error) M(tr("Aktion fehlgeschlagen. Bitte erneut versuchen."));
          }
        });
    }
    return () => {
      active = false;
    };
  }, [uid]);
  useEffect(() => {
    let active = true;
    db.from("guides")
      .select("*,guide_fitments(*)")
      .then(({ data }) => {
        if (active) {
          if (data) {
            G(data);
            localStorage.rf_offlineGuides = JSON.stringify(
              data
                .filter((g) => g.published)
                .map((g) => ({
                  ...g,
                  guide_fitments: g.guide_fitments.filter(
                    (f: { approved: boolean }) => f.approved,
                  ),
                })),
            );
          }
        }
      });
    db.from("posts")
      .select("id,body,approved")
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (active) Posts(data || []);
      });
    return () => {
      active = false;
    };
  }, [uid, tick]);
  function change(k: keyof Vehicle, x: string) {
    V({ ...v, [k]: x });
  }
  function search(category = -1) {
    setEdition("");
    C(category);
    Q("");
    go("results");
  }
  function reset() {
    I("");
    V(empty);
    free(false);
    Custom(false);
    go("");
    document.querySelector("main")?.scrollIntoView();
  }
  async function save(remove = false) {
    const key = id || crypto.randomUUID(),
      car = { id: key, vehicle: v };
    if (uid) {
      const { error } = remove
        ? await db.from("garage").delete().eq("id", key)
        : await db.from("garage").upsert(car);
      if (error) return M(tr("Aktion fehlgeschlagen. Bitte erneut versuchen."));
    }
    const next = cars.filter((c) => c.id !== key);
    if (!remove) next.unshift(car);
    Cars(next);
    if (!uid) localStorage.rf_cars = JSON.stringify(next);
    if (remove) {
      V(empty);
      I("");
    } else I(key);
    go("garage");
  }
  function stepKey(g: Guide) {
    return (
      "step" +
      uid +
      g.id +
      (g.illustration
        ? "|" + g.source + "|" + g.variant
        : g.id === "push" ||
            g.id === "tabs" ||
            g.id.startsWith("svc-") ||
            carBasics.some((x) => x.id === g.id)
          ? JSON.stringify([v.brand, v.model, v.year, opEdition])
          : "")
    );
  }
  function open(g: Guide) {
    H(g);
    S(
      Math.min(
        g.steps.length - 1,
        Number(localStorage.getItem(stepKey(g))) || 0,
      ),
    );
    go("guide");
  }
  function move(n: number) {
    window.speechSynthesis?.cancel();
    S(n);
    dialog.current?.scrollTo(0, 0);
    localStorage.setItem(stepKey(rawGuide), String(n));
  }
  const complete = !!(v.brand && v.model.trim() && v.year);
  const all = expandGuides(guides);
  const filter = (g: Guide) =>
    (cat === -1 || g.category === labels[0][17 + cat]) &&
    q
      .trim()
      .split(/\s+/)
      .every((word) =>
        [g.title, g.tools, g.category, g.variant || ""].some(
          (field) =>
            fold(variant(tr(field)) || "").includes(fold(word)) ||
            fold(field).includes(fold(word)),
        ),
      );
  const profiles = profilesFor(v);
  const availableTitles = [
    ...new Set(
      profiles.flatMap((p) => p.guides.filter(filter).map((g) => tr(g.title))),
    ),
  ];
  const compatible = all.filter(
    (g) =>
      g.brand === v.brand &&
      g.model?.toLowerCase() === v.model.trim().toLowerCase() &&
      g.year_start! <= +v.year &&
      g.year_end! >= +v.year,
  );
  const candidates = compatible.filter(
    (g) =>
      !(
        g.variant?.startsWith("S205 ") &&
        /w205|limousine|sedan/i.test(v.engine || "")
      ) && filter(g),
  );
  const matches = candidates.filter((g) => g.variant === v.variant);
  const isBike =
    ["Ducati", "Vespa", "KTM", "Triumph"].includes(v.brand) ||
    ["R 1250 GS", "S 1000 RR"].includes(v.model);
  const shared = isBike
    ? []
    : careFor(
        v,
        opEdition,
        compatible.filter((g) => g.variant === v.variant),
      );
  const general = [...shared.filter((g) => !g.variant), ...basics].filter(
    filter,
  );
  const specific = shared.filter((g) => g.variant && filter(g));
  const cards = (list: Guide[]) =>
    list.map((g) => (
      <button className="entry" key={g.id} onClick={() => open(g)}>
        <span>
          {tr(g.title)}
          <small>
            {g.id.startsWith("svc-")
              ? tr(g.tools)
              : variant(g.variant) ||
                (g.source.startsWith("https://") ? tr(g.tools) : tr(g.source))}
          </small>
        </span>
        <ChevronRight />
      </button>
    ));
  const nav = [
    t[0],
    t[1],
    t[2],
    t[3],
    tr("Community"),
    ...(admin ? ["Admin"] : []),
  ].map((x, i) => (
    <button
      key={x}
      className={i === 0 ? "active" : ""}
      onClick={() =>
        i === 0
          ? (go(""), scrollTo(0, 0))
          : i === 1
            ? search()
            : go(["", "", "garage", "tools", "community", "admin"][i])
      }
    >
      {x}
    </button>
  ));
  const engine = (
    <label>
      {tr("Motorisierung / Handelsname")}
      <input
        value={v.engine || ""}
        placeholder="C 220 · 120 kW"
        onChange={(e) => change("engine", e.target.value)}
      />
    </label>
  );
  const extras = (
    <>
      <label>
        {tr("Baureihe / Motorcode")}
        <input
          value={v.variant}
          onChange={(e) => change("variant", e.target.value)}
        />
      </label>
      <label>
        {tr("Antrieb")}
        <select
          value={v.power}
          onChange={(e) => change("power", e.target.value)}
        >
          {[
            "",
            "Benzin",
            "Diesel",
            "Elektro",
            "Hybrid",
            "Plug-in-Hybrid",
            "Sonstige",
          ].map((x) => (
            <option key={x} value={x}>
              {tr(x)}
            </option>
          ))}
        </select>
      </label>
      <div className="pair">
        {(["hsn", "tsn"] as const).map((x) => (
          <label key={x}>
            {x.toUpperCase()}
            <input value={v[x]} onChange={(e) => change(x, e.target.value)} />
          </label>
        ))}
      </div>
    </>
  );
  return (
    <Language.Provider value={locales[l]}>
      <div className={light ? "site light" : "site"}>
        <header>
          <div className="wrap bar">
            <button className="brand" onClick={() => scrollTo(0, 0)}>
              <span>
                <Hexagon />
                <Wrench />
              </span>
              REPAIR<b>&amp;FIX</b>
            </button>
            <nav>{nav}</nav>
            <div className="actions">
              <label className="language">
                <Globe size={17} />
                {langs[l]}
                <ChevronDown size={14} />
                <select
                  aria-label={tr("Sprache")}
                  value={l}
                  onChange={(e) => {
                    L(+e.target.value);
                    localStorage.rf_lang = e.target.value;
                  }}
                >
                  {langs.map((x, i) => (
                    <option value={i} key={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              <button
                aria-label={tr("Design")}
                onClick={() => {
                  Light(!light);
                  localStorage.rf_theme = light ? "dark" : "light";
                }}
              >
                {light ? <Moon /> : <Sun />}
              </button>
              <button
                className="account"
                aria-label={t[4]}
                onClick={() => go("login")}
              >
                <UserRound size={18} />
                <span>{email ? email.split("@")[0] : t[4]}</span>
              </button>
              <button
                className="mobile"
                aria-label={tr("Menü")}
                onClick={() => go("menu")}
              >
                <Menu />
              </button>
            </div>
          </div>
        </header>
        <main>
          <div className="art" />
          <div className="wrap">
            <div className="intro">
              <div className="eyebrow">
                <i /> REPAIR&amp;FIX
              </div>
              <h1>
                {t[5]}
                <br />
                <b>{t[6]}</b>
              </h1>
              <p>{t[7]}</p>
            </div>
            <section className="finder">
              <div className="tabs">
                <button
                  className="chosen"
                  onClick={() => document.getElementById("brand")?.focus()}
                >
                  <CarFront />
                  {t[8]}
                </button>
                <button onClick={() => go("scan")}>
                  <ScanLine />
                  {t[9]}
                </button>
              </div>
              <form
                className="fields"
                onSubmit={(e) => {
                  e.preventDefault();
                  search();
                }}
              >
                {(["brand", "model", "year"] as const).map((field, i) => (
                  <label key={field}>
                    {t[i + 10]}
                    {i === 0 && freeBrand ? (
                      <div className="freeBrand">
                        <input
                          autoFocus
                          required
                          maxLength={70}
                          pattern=".*\S.*"
                          id="brand"
                          placeholder={tr("Andere Marke")}
                          value={v.brand}
                          onChange={(e) => {
                            V({ ...empty, brand: e.target.value });
                            I("");
                          }}
                        />
                        <button
                          type="button"
                          aria-label={t[28]}
                          onClick={() => {
                            free(false);
                            Custom(false);
                            V(empty);
                          }}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : i === 1 && custom ? (
                      <input
                        autoFocus={!freeBrand}
                        pattern=".*\S.*"
                        maxLength={90}
                        required
                        placeholder={t[11]}
                        id="model"
                        value={v.model}
                        onChange={(e) => change("model", e.target.value)}
                      />
                    ) : (
                      <div className="pick">
                        <select
                          id={field}
                          required
                          disabled={i === 1 && !v.brand}
                          value={v[field]}
                          onChange={(e) => {
                            const x = e.target.value;
                            I("");
                            if (i === 0) {
                              if (x === "*") {
                                free(true);
                                Custom(true);
                                V(empty);
                                return;
                              }
                              Custom(!!x && !Object.hasOwn(vehicles, x));
                              V({
                                ...empty,
                                ...((!v.brand || !vehicles[v.brand]) && v.engine
                                  ? {
                                      engine: v.engine,
                                      hsn: v.hsn,
                                      tsn: v.tsn,
                                      power: v.power,
                                    }
                                  : {}),
                                brand: x,
                              });
                            } else if (i === 1) {
                              Custom(x === "*");
                              V({
                                ...empty,
                                brand: v.brand,
                                ...(!v.model && v.engine
                                  ? {
                                      engine: v.engine,
                                      hsn: v.hsn,
                                      tsn: v.tsn,
                                      power: v.power,
                                    }
                                  : {}),
                                model: x === "*" ? "" : x,
                              });
                            } else V({ ...v, variant: "", year: x });
                          }}
                        >
                          <option value="">{t[13]}</option>
                          {(i === 0
                            ? [
                                ...Object.keys(vehicles),
                                ...(v.brand && !Object.hasOwn(vehicles, v.brand)
                                  ? [v.brand]
                                  : []),
                              ]
                            : i === 1
                              ? Object.hasOwn(vehicles, v.brand)
                                ? vehicles[v.brand].split("|")
                                : []
                              : Array.from(
                                  { length: new Date().getFullYear() - 1885 },
                                  (_, i) =>
                                    String(new Date().getFullYear() - i),
                                )
                          )?.map((x) => (
                            <option key={x} value={x}>
                              {tr(x)}
                            </option>
                          ))}
                          {i === 0 && (
                            <option value="*">{tr("Andere Marke")}</option>
                          )}
                          {i === 1 && <option value="*">{t[36]}</option>}
                        </select>
                        <ChevronDown size={18} />
                      </div>
                    )}
                  </label>
                ))}
                <button className="hot">
                  <Search size={20} />
                  {t[14]}
                </button>
              </form>
              <div className="idlinks">
                <button onClick={() => go("identify")}>
                  <ScanLine size={17} />
                  HSN / TSN · {tr("FIN")} · {tr("Fahrzeugschein")}
                </button>
                <details>
                  <summary>
                    {v.engine || tr("Motorisierung / Handelsname")}
                  </summary>
                  {engine}
                </details>
              </div>
            </section>
            <div className="sectionTitle">
              <h2>{t[15]}</h2>
              <button onClick={() => More(!more)}>
                {more ? t[28] : t[16]} <ArrowRight size={17} />
              </button>
            </div>
            <div className="categories">
              {t.slice(17, more ? 27 : 21).map((x, i) => (
                <button key={x} onClick={() => search(i)}>
                  {i < 4 && (
                    <span
                      style={{
                        backgroundPosition:
                          (i % 2 ? "100%" : "0") + " " + (i > 1 ? "100%" : "0"),
                      }}
                    />
                  )}
                  <strong>{x}</strong>
                  <ArrowUpRight size={19} />
                </button>
              ))}
            </div>
            <button
              className="example"
              onClick={() => {
                I("");
                free(false);
                Custom(false);
                V({
                  ...empty,
                  brand: "Mercedes-Benz",
                  model: "C-Klasse",
                  year: "2016",
                });
                search(0);
              }}
            >
              {tr("Beispiel ausprobieren · Mercedes-Benz C-Klasse 2016")}{" "}
              <ArrowRight size={17} />
            </button>
            <button className="bookLink" onClick={() => go("reader")}>
              <BookOpen size={19} /> {tr("Im eigenen PDF-Handbuch suchen")}{" "}
              <ArrowRight size={17} />
            </button>
            <div className="sectionTitle">
              <h2>{t[39]}</h2>
            </div>
            {cards(basics)}
            <details className="moreCare">
              <summary>
                {tr("Weitere Grundlagen")} · {carBasics.length}
              </summary>
              <small>
                {tr(
                  "Allgemeine Schritte für Pkw. Prüfe Ausstattung und Herstellervorgaben vor dem Start.",
                )}
              </small>
              {cards(carBasics)}
            </details>
            <footer>
              Repair&amp;Fix · Beta{" "}
              <button onClick={() => go("glossary")}>{t[44]}</button>
            </footer>
          </div>
        </main>
        <dialog
          ref={dialog}
          onCancel={() => go("")}
          onClick={(e) => {
            if (e.target === dialog.current) go("");
          }}
        >
          <article>
            <button className="close" aria-label={t[38]} onClick={() => go("")}>
              <X />
            </button>
            {panel === "menu" && <div className="stack">{nav}</div>}
            {panel === "identify" && (
              <Identify
                apply={(choice) => {
                  I("");
                  free(false);
                  Custom(!!choice.brand && !vehicles[choice.brand]);
                  V({ ...empty, ...choice });
                  go("");
                  requestAnimationFrame(() =>
                    document
                      .getElementById(
                        !choice.brand
                          ? "brand"
                          : !choice.model
                            ? "model"
                            : "year",
                      )
                      ?.focus(),
                  );
                }}
              />
            )}
            {panel === "scan" && (
              <>
                <h2>{t[9]}</h2>
                <button className="entry" onClick={() => go("identify")}>
                  {tr("Fahrzeugschein scannen")}
                  <ScanLine />
                </button>
                <p>
                  {tr(
                    "Lokale Vorschau für Foto, Video oder Ton. Die KI-Erkennung ist noch nicht aktiv. Deine Datei bleibt auf diesem Gerät.",
                  )}
                </p>
                <label className="upload">
                  <Camera />
                  {media ? tr("Datei ändern") : tr("Datei wählen")}
                  <input
                    hidden
                    type="file"
                    accept="image/*,video/*,audio/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        K(f.type);
                        Media(URL.createObjectURL(f));
                      }
                    }}
                  />
                </label>
                {media && (
                  <>
                    {kind.startsWith("image") ? (
                      <img src={media} alt={tr("Vorschau")} />
                    ) : (
                      <video controls src={media} />
                    )}
                    <button onClick={() => Media("")}>{t[49]}</button>
                  </>
                )}
                <button className="hot" onClick={() => go("")}>
                  {t[8]}
                </button>
              </>
            )}
            {panel === "results" && (
              <>
                <h2>{cat < 0 ? t[1] : t[17 + cat]}</h2>
                <input
                  placeholder={t[45]}
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                />
                {complete ? (
                  <>
                    <h3>
                      {v.brand} {tr(v.model)} · {v.year}
                    </h3>
                    {v.engine && (
                      <small>
                        {v.engine} · {tr("Motorisierung manuell prüfen")}
                      </small>
                    )}
                    {Object.hasOwn(handbooks, v.brand) && !isBike && (
                      <a
                        className="manualHome"
                        href={handbooks[v.brand]}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <BookOpen size={16} />
                        {v.brand} · {tr("Betriebsanleitung suchen ↗")}
                      </a>
                    )}
                    {choices.length > 0 && (
                      <label>
                        {tr("Baureihe und Handbuchausgabe bestätigen")}
                        <select
                          value={opEdition}
                          onChange={(e) => setEdition(e.target.value)}
                        >
                          <option value="">{t[13]}</option>
                          {choices.map(([model, y, url]) => (
                            <option key={url} value={url}>
                              {model} · {y}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {availableTitles.length > 0 && (
                      <label>
                        {tr("Baureihe und Ausführung bestätigen")}
                        <small>{availableTitles.join(" · ")}</small>
                        <select
                          value={specific.length ? opEdition : ""}
                          onChange={(e) => setEdition(e.target.value)}
                        >
                          <option value="">{t[13]}</option>
                          {profiles
                            .filter((p) => p.guides.some(filter))
                            .map((p) => (
                              <option key={p.label} value={p.label}>
                                {p.label}
                              </option>
                            ))}
                        </select>
                      </label>
                    )}
                    {cards(specific)}
                    {candidates.length && !specific.length ? (
                      <>
                        <label>
                          {tr("Fahrzeugvariante")}
                          <select
                            value={matches.length ? v.variant : ""}
                            onChange={(e) => change("variant", e.target.value)}
                          >
                            <option value="">{t[13]}</option>
                            {Array.from(
                              new Set(candidates.map((g) => g.variant)),
                            ).map((x) => (
                              <option key={x} value={x}>
                                {variant(x)}
                              </option>
                            ))}
                          </select>
                        </label>
                        {matches.length ? (
                          cards(matches)
                        ) : (
                          <p>
                            {tr(
                              "Bitte gleiche Baureihe, Ausführung und die angezeigten Merkmale mit deinem Fahrzeug ab.",
                            )}
                          </p>
                        )}
                      </>
                    ) : (
                      !general.length &&
                      !specific.length &&
                      !availableTitles.length && <p>{t[32]}</p>
                    )}
                    <div className="row">
                      <button onClick={() => go("edit")}>
                        <Plus />
                        {t[2]}
                      </button>
                      <button onClick={() => go("")}>{t[8]}</button>
                    </div>
                  </>
                ) : (
                  <button className="hot" onClick={() => go("")}>
                    {t[8]}
                  </button>
                )}
                {general.length > 0 ? (
                  <>
                    <h3>
                      {isBike ? t[39] : tr("Pkw-Grundlagen")} · {general.length}
                    </h3>
                    {!isBike && (
                      <small>
                        {tr(
                          "Allgemeine Schritte für Pkw. Prüfe Ausstattung und Herstellervorgaben vor dem Start.",
                        )}
                      </small>
                    )}
                    {cards(general)}
                  </>
                ) : (
                  !complete && <p>{tr("Keine Anleitung zu diesem Filter.")}</p>
                )}
                <button onClick={() => search()}>{t[16]}</button>
              </>
            )}
            {panel === "garage" && (
              <>
                <h2>{t[2]}</h2>
                <small>{email || tr("Gast · auf diesem Gerät")}</small>
                {cars.map((c) => (
                  <button
                    key={c.id}
                    className="entry"
                    onClick={() => {
                      I(c.id);
                      free(false);
                      V(c.vehicle);
                      Custom(
                        !Object.hasOwn(vehicles, c.vehicle.brand) ||
                          !vehicles[c.vehicle.brand]
                            ?.split("|")
                            .includes(c.vehicle.model),
                      );
                      go("edit");
                    }}
                  >
                    <span>
                      {title(c.vehicle)}
                      <small>
                        {c.vehicle.km} km · {c.vehicle.date}
                      </small>
                    </span>
                    <ChevronRight />
                  </button>
                ))}
                <button className="hot" onClick={reset}>
                  <Plus />
                  {t[37]}
                </button>
              </>
            )}
            {panel === "edit" && (
              <>
                <h2>
                  {v.brand} {tr(v.model)} · {v.year}
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    save();
                  }}
                >
                  {engine}
                  {extras}
                  <div className="pair">
                    <label>
                      km
                      <input
                        type="number"
                        min="0"
                        value={v.km}
                        onChange={(e) => change("km", e.target.value)}
                      />
                    </label>
                    <label>
                      {tr("Nächste Wartung")}
                      <input
                        type="date"
                        value={v.date}
                        onChange={(e) => change("date", e.target.value)}
                      />
                    </label>
                  </div>
                  <textarea
                    placeholder={tr("Serviceheft / Notizen")}
                    maxLength={5000}
                    value={v.notes}
                    onChange={(e) => change("notes", e.target.value)}
                  />
                  <button className="hot">{t[27]}</button>
                </form>
                <button onClick={() => search()}>{t[14]}</button>
                {id && (
                  <button onClick={() => confirm(t[49] + "?") && save(true)}>
                    {t[49]}
                  </button>
                )}
              </>
            )}
            {illustratedGuide && (panel === "guide" || panel === "work") && (
              <Illustrated
                step={step}
                move={move}
                go={go}
                work={panel === "work"}
                guide={rawGuide}
              />
            )}
            {panel === "guide" && (
              <>
                {!illustratedGuide && (
                  <>
                    <h2>{guide.title}</h2>
                    <small>
                      {guide.variant || (isBasic ? tr("Pkw-Grundlagen") : "")}
                    </small>
                    <CareSketch id={guide.id} />
                    {note && (
                      <p className="sourcepage">
                        {tr(note.label)}{" "}
                        <a href={note.url} target="_blank" rel="noreferrer">
                          {tr("Original öffnen ↗")}
                        </a>
                      </p>
                    )}
                    {guide.id.startsWith("svc-") &&
                      guide.source.startsWith(
                        "https://static.oneweb.mercedes-benz.com/",
                      ) && (
                        <p className="sourcepage">
                          {tr(
                            "Prüfe zuerst die Abbildung im Handbuch. Nur bei gleicher Ausführung fortfahren.",
                          )}
                        </p>
                      )}
                    {guide.comparisonYear ? (
                      <div className="sourcepage">
                        <strong>{tr("Bordbuch für dieses Modelljahr prüfen")} · {v.year}</strong>
                        <p>{tr("Die Vergleichsausgabe zeigt nur die Befestigung. Prüfe die Servicestellung im Bordbuch deines Fahrzeugs, bevor du die Wischer anhebst.")}</p>
                        {audiManual}
                      </div>
                    ) : comparison && (
                      <p className="sourcepage">
                        {tr(
                          "Vergleichsanleitung. Prüfe vor dem Start die Bilder der Quelle und die Ausführung am Fahrzeug. Bei Abweichungen stoppen.",
                        )}
                      </p>
                    )}
                    {guide.source.startsWith("https://") ? (
                      <a target="_blank" rel="noreferrer" href={guide.source}>
                        {guide.comparisonYear
                          ? tr("Vergleichsausgabe") + " " + guide.comparisonYear + " ↗"
                          : comparison
                          ? autodoc
                            ? "AUTODOC ↗"
                            : tr("Quelle öffnen ↗")
                          : isBasic
                            ? tr("Quelle öffnen ↗")
                            : tr("Herstellerhandbuch ↗")}
                      </a>
                    ) : (
                      <small>{guide.source}</small>
                    )}
                    {!guide.comparisonYear && audiManual}
                    <h3>{t[3]}</h3>
                    <p>{guide.tools}</p>
                    <ol>
                      {guide.steps.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ol>
                    <button className="hot" onClick={() => go("work")}>
                      {t[30]} <ArrowRight />
                    </button>
                    <button onClick={() => print()}>
                      {tr("PDF / Drucken")}
                    </button>
                  </>
                )}
                {uid && guide.published && (
                  <div className="row">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <button
                        key={stars}
                        onClick={async () => {
                          const { error } = await db
                            .from("ratings")
                            .upsert({ guide: guide.id, stars });
                          M(
                            error
                              ? tr(
                                  "Aktion fehlgeschlagen. Bitte erneut versuchen.",
                                )
                              : tr("Bewertung gespeichert"),
                          );
                        }}
                      >
                        {stars} ★
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            {!illustratedGuide && panel === "work" && (
              <>
                <h2>{guide.title}</h2>
                <select value={level} onChange={(e) => D(+e.target.value)}>
                  <option value="0">{tr("Ausführlich")}</option>
                  <option value="1">{tr("Kompakt")}</option>
                </select>
                <progress value={step + 1} max={guide.steps.length} />
                {step + 1} / {guide.steps.length}
                <CareSketch id={guide.id} />
                {step === 0 && note && <p>{tr(note.label)}</p>}
                {guide.comparisonYear && (
                  <div className="sourcepage">
                    {tr("Bordbuch für dieses Modelljahr prüfen")} · {v.year}
                    {audiManual}
                    <a href={guide.source} target="_blank" rel="noreferrer">
                      {tr("Vergleichsausgabe")} {guide.comparisonYear} ↗
                    </a>
                  </div>
                )}
                <h2>
                  {level
                    ? guide.steps[step]?.split(". ")[0]
                    : guide.steps[step]}
                </h2>
                {!!level && (
                  <p>{guide.steps[step]?.split(". ").slice(1).join(". ")}</p>
                )}
                <button
                  onClick={() => {
                    speechSynthesis.cancel();
                    const sound = new SpeechSynthesisUtterance(
                      guide.steps[step],
                    );
                    sound.lang = voice;
                    speechSynthesis.speak(sound);
                  }}
                >
                  <Volume2 />
                  {t[48]}
                </button>
                <div className="pair">
                  <button onClick={() => (step ? move(step - 1) : go("guide"))}>
                    {t[28]}
                  </button>
                  <button
                    className="hot"
                    onClick={() => {
                      if (step + 1 < guide.steps.length) move(step + 1);
                      else {
                        move(0);
                        go("");
                      }
                    }}
                  >
                    {step + 1 === guide.steps.length ? t[31] : t[29]}
                  </button>
                </div>
              </>
            )}
            {(panel === "tools" || panel === "glossary") && (
              <Toolbox
                initialTab={panel === "glossary" ? 44 : 40}
                t={t}
                all={[...basics, ...shared, ...matches]}
                open={open}
              />
            )}
            {[
              "expired",
              "invalid",
              "verified",
              "checking",
              "resend",
              "sent",
            ].includes(panel) && (
              <section className="confirmBox">
                <div className="eyebrow">{tr("REPAIR&FIX · KONTO")}</div>
                {panel === "checking" ? (
                  <h2>{tr("Bestätigung wird geprüft …")}</h2>
                ) : panel === "verified" ? (
                  <>
                    <h2>{tr("E-Mail-Adresse bestätigt")}</h2>
                    <p>
                      {tr(
                        "Dein Konto ist bereit. Jetzt kannst du deine Fahrzeuge speichern und Wartungen planen.",
                      )}
                    </p>
                    <button
                      className="hot"
                      onClick={() => go(admin ? "admin" : "garage")}
                    >
                      {admin ? tr("Redaktion öffnen") : tr("Meine Garage")}
                    </button>
                    <button onClick={() => go("")}>
                      {tr("Zur Fahrzeugsuche")}
                    </button>
                  </>
                ) : panel === "sent" ? (
                  <>
                    <h2>{tr("Prüfe dein Postfach")}</h2>
                    <p>
                      {tr(
                        "Falls deine Adresse noch bestätigt werden muss, öffne den neuesten Link aus deiner E-Mail. Schau auch im Spam-Ordner nach.",
                      )}
                    </p>
                    <button className="hot" onClick={() => go("login")}>
                      {tr("Zur Anmeldung")}
                    </button>
                    <button onClick={() => go("resend")}>
                      {tr("Link erneut anfordern")}
                    </button>
                  </>
                ) : (
                  <>
                    <h2>
                      {panel === "expired"
                        ? tr("Link abgelaufen oder schon verwendet")
                        : panel === "invalid"
                          ? tr("Bestätigung nicht möglich")
                          : tr("Neuen Link anfordern")}
                    </h2>
                    {panel !== "resend" && (
                      <>
                        <p>
                          {tr(
                            "Hast du deine E-Mail-Adresse schon bestätigt? Dann kannst du dich direkt anmelden.",
                          )}
                        </p>
                        <button
                          className="hot"
                          onClick={() => go(uid ? "garage" : "login")}
                        >
                          {uid ? tr("Meine Garage") : tr("Anmelden")}
                        </button>
                      </>
                    )}
                    {!uid && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (resending) return;
                          const address = String(
                            new FormData(e.currentTarget).get("email") || "",
                          ).trim();
                          Resending(true);
                          try {
                            const { error } = await db.auth.resend({
                              type: "signup",
                              email: address,
                              options: { emailRedirectTo: confirmationURL },
                            });
                            if (error)
                              M(
                                error.status === 429
                                  ? tr(
                                      "Bitte warte einen Moment, bevor du es erneut versuchst.",
                                    )
                                  : tr(
                                      "Versand nicht möglich. Bitte versuche es später erneut.",
                                    ),
                              );
                            else go("sent");
                          } catch {
                            M(tr("Keine Verbindung. Bitte erneut versuchen."));
                          } finally {
                            Resending(false);
                          }
                        }}
                      >
                        <label>
                          {tr("Bestätigungslink per E-Mail erhalten")}
                          <input
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder={tr("E-Mail-Adresse")}
                          />
                        </label>
                        <button disabled={resending}>
                          {resending
                            ? tr("Wird gesendet …")
                            : tr("Neuen Link senden")}
                        </button>
                      </form>
                    )}
                  </>
                )}
              </section>
            )}
            {panel === "login" && (
              <>
                <h2>{email || t[4]}</h2>
                {admin && (
                  <button className="hot" onClick={() => go("admin")}>
                    {tr("Redaktion öffnen")}
                  </button>
                )}
                {uid ? (
                  <button
                    onClick={async () => {
                      await db.auth.signOut({ scope: "local" });
                      go("");
                    }}
                  >
                    {t[50]}
                  </button>
                ) : (
                  <>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const f = new FormData(e.currentTarget),
                          creds = {
                            email: String(f.get("email")),
                            password: String(f.get("password")),
                          };
                        const signup =
                          (e.nativeEvent as SubmitEvent).submitter?.id ===
                          "register";
                        const { data, error } = signup
                          ? await db.auth.signUp({
                              ...creds,
                              options: {
                                emailRedirectTo: confirmationURL,
                              },
                            })
                          : await db.auth.signInWithPassword(creds);
                        if (error?.code === "email_not_confirmed") go("resend");
                        else if (error)
                          M(
                            error.code === "invalid_credentials"
                              ? tr("E-Mail oder Passwort stimmt nicht.")
                              : error.status === 429
                                ? tr(
                                    "Bitte warte einen Moment, bevor du es erneut versuchst.",
                                  )
                                : tr(
                                    "Aktion fehlgeschlagen. Bitte erneut versuchen.",
                                  ),
                          );
                        else if (data.session)
                          go(location.hash === "#konto" ? "login" : "garage");
                        else go("sent");
                      }}
                    >
                      <input
                        required
                        name="email"
                        type="email"
                        placeholder={tr("E-Mail")}
                      />
                      <input
                        required
                        minLength={8}
                        name="password"
                        type="password"
                        placeholder={t[35]}
                        title={tr("Mindestens 8 Zeichen")}
                      />
                      <button className="hot">{t[4]}</button>
                      <button id="register">{t[34]}</button>
                      <button type="button" onClick={() => go("resend")}>
                        {tr("Bestätigungsmail fehlt?")}
                      </button>
                    </form>
                    {(["google", "apple"] as const).map((provider) => (
                      <button
                        key={provider}
                        disabled={
                          !(provider === "google"
                            ? process.env.NEXT_PUBLIC_GOOGLE
                            : process.env.NEXT_PUBLIC_APPLE)
                        }
                        onClick={() =>
                          db.auth.signInWithOAuth({
                            provider,
                            options: {
                              redirectTo: new URL("./", location.href).href,
                            },
                          })
                        }
                      >
                        {provider === "google" ? "Google" : "Apple"}
                      </button>
                    ))}
                    <button onClick={() => go("")}>{t[33]}</button>
                  </>
                )}
              </>
            )}
            {panel === "community" && (
              <>
                <h2>{tr("Community")}</h2>
                {uid ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const f = e.currentTarget;
                      const { error } = await db
                        .from("posts")
                        .insert({ body: new FormData(f).get("body") });
                      M(
                        error
                          ? tr("Aktion fehlgeschlagen. Bitte erneut versuchen.")
                          : tr("Zur Prüfung eingereicht"),
                      );
                      if (!error) {
                        f.reset();
                        Reload(tick + 1);
                      }
                    }}
                  >
                    <textarea
                      required
                      name="body"
                      maxLength={1500}
                      placeholder={tr("Deine Frage oder Erfahrung")}
                    />
                    <button className="hot">{tr("Einreichen")}</button>
                  </form>
                ) : (
                  <button onClick={() => go("login")}>{t[4]}</button>
                )}
                {!posts.length && <p>{tr("Noch keine Beiträge")}</p>}
                {posts.map((p) => (
                  <section key={p.id}>
                    <p>{p.body}</p>
                    {!p.approved && <small>{tr("In Prüfung")}</small>}
                    {admin && (
                      <div className="row">
                        {[tr("Freigeben"), tr("Löschen")].map((x, i) => (
                          <button
                            key={x}
                            onClick={async () => {
                              const { error } = await (
                                i
                                  ? db.from("posts").delete()
                                  : db.from("posts").update({ approved: true })
                              ).eq("id", p.id);
                              M(
                                error
                                  ? tr(
                                      "Aktion fehlgeschlagen. Bitte erneut versuchen.",
                                    )
                                  : "OK",
                              );
                              Reload(tick + 1);
                            }}
                          >
                            {x}
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                ))}
              </>
            )}
            {panel === "reader" && <ManualReader guides={guides} open={open} />}
            {panel === "admin" && admin && (
              <>
                <Admin guides={guides} reload={() => Reload(tick + 1)} />
                {guides.map((g) => (
                  <details key={g.id}>
                    <summary>
                      {tr(g.title)} · {variant(g.variant)}
                    </summary>
                    {g.brand} {tr(g.model || "")} {g.year_start}–{g.year_end} ·{" "}
                    {g.source} · {tr(g.tools)}
                    {g.steps.map((s, i) => (
                      <p key={i}>{tr(s)}</p>
                    ))}
                    <button
                      onClick={async () => {
                        if (
                          !g.published &&
                          !confirm(
                            tr(
                              "Quelle, Nutzungsrechte, Fahrzeugzuordnung und alle Schritte geprüft?",
                            ),
                          )
                        )
                          return;
                        const { error } = await db
                          .from("guides")
                          .update({ published: !g.published })
                          .eq("id", g.id);
                        M(
                          error
                            ? tr(
                                "Aktion fehlgeschlagen. Bitte erneut versuchen.",
                              )
                            : "OK",
                        );
                        Reload(tick + 1);
                      }}
                    >
                      {g.published
                        ? tr("Zurückziehen")
                        : tr("Geprüft veröffentlichen")}
                    </button>
                  </details>
                ))}
              </>
            )}
            {msg && <p role="status">{msg}</p>}
          </article>
        </dialog>
      </div>
    </Language.Provider>
  );
}
