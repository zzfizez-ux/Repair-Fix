import { useEffect, useState } from "react";
import { useLanguage } from "./locale";
import { findTypes, vinBrand, parseCard, type Catalog } from "./vehicleSearch";
import { makeWorker } from "./importer";
import { ScanLine, ArrowRight } from "lucide-react";
export type Choice = {
  brand: string;
  model: string;
  power: string;
  engine: string;
  hsn: string;
  tsn: string;
};
export function Identify({ apply }: { apply: (choice: Choice) => void }) {
  const { tr } = useLanguage();
  const [tab, T] = useState(0),
    [h, H] = useState(""),
    [s, S] = useState(""),
    [vin, V] = useState(""),
    [q, Q] = useState(""),
    [db, B] = useState<Catalog>([]),
    [fail, F] = useState(false),
    [busy, P] = useState(false),
    [note, N] = useState("");
  useEffect(() => {
    const c = new AbortController();
    fetch("./public/fz2-2026.json", { signal: c.signal })
      .then((r) => r.json())
      .then(B)
      .catch(() => {
        if (!c.signal.aborted) F(true);
      });
    return () => c.abort();
  }, []);
  const brand = vinBrand(vin);
  const list = tab === 1 ? [] : findTypes(db, h, s, tab === 2 ? q.trim() : "");
  async function scan(file: File) {
    P(true);
    N("");
    let worker;
    try {
      if (file.size > 15 * 1024 * 1024) throw Error();
      const pic = await createImageBitmap(file);
      const canvas = document.createElement("canvas"),
        scale = Math.min(2, 2400 / Math.max(pic.width, pic.height));
      canvas.width = pic.width * scale;
      canvas.height = pic.height * scale;
      canvas
        .getContext("2d")!
        .drawImage(pic, 0, 0, canvas.width, canvas.height);
      pic.close();
      worker = await makeWorker("deu");
      const r = parseCard((await worker.recognize(canvas)).data.text);
      H(r.hsn);
      S(r.tsn);
      V(r.vin);
      T(r.hsn && r.tsn ? 0 : r.vin ? 1 : 0);
      N(
        r.hsn || r.vin || r.tsn
          ? tr("Erkannte Angaben bitte prüfen.")
          : tr("Keine Daten erkannt. Bitte manuell eingeben."),
      );
    } catch {
      N(tr("Scan fehlgeschlagen. Bild bis 15 MB verwenden."));
    } finally {
      P(false);
      await worker?.terminate();
    }
  }
  return (
    <div className="identify">
      <h2>{tr("Fahrzeug erkennen")}</h2>
      <div className="switcher">
        {["HSN / TSN", tr("FIN"), tr("Handelsname")].map((x, i) => (
          <button
            key={i}
            aria-pressed={tab === i}
            onClick={() => T(i)}
            disabled={busy}
          >
            {x}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <div className="pair">
          <label>
            HSN · 2.1
            <input
              placeholder="1313"
              inputMode="numeric"
              value={h}
              onChange={(e) => H(e.target.value.replace(/\D/g, "").slice(0, 4))}
            />
          </label>
          <label>
            TSN · 2.2
            <input
              placeholder="BQB"
              value={s}
              onChange={(e) =>
                S(
                  e.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 3),
                )
              }
            />
          </label>
        </div>
      ) : tab === 1 ? (
        <label>
          {tr("FIN")} · E · {vin.length}/17
          <input
            autoComplete="off"
            spellCheck={false}
            value={vin}
            onChange={(e) =>
              V(e.target.value.toUpperCase().replace(/\s/g, "").slice(0, 17))
            }
          />
        </label>
      ) : (
        <label>
          {tr("Handelsname")} · D.3
          <input
            value={q}
            placeholder="C 220"
            onChange={(e) => Q(e.target.value)}
          />
        </label>
      )}
      {tab !== 2 && (
        <>
          <label className="upload">
            <ScanLine />
            {busy ? tr("Texterkennung") + " …" : tr("Fahrzeugschein scannen")}
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) scan(f);
                e.target.value = "";
              }}
            />
          </label>
          <small>
            {tr(
              "Nur auf diesem Gerät. Fotografiere den Ausschnitt mit 2.1 und 2.2 oder E.",
            )}
          </small>
          <p role="status">{note}</p>
        </>
      )}
      {tab === 1 ? (
        <>
          <p>
            {tr(
              "Die ersten drei Zeichen geben einen Herstellerhinweis. Modell und Baujahr bitte ergänzen.",
            )}
          </p>
          {brand ? (
            <button
              className="entry"
              disabled={busy}
              onClick={() =>
                apply({
                  brand,
                  model: "",
                  hsn: "",
                  tsn: "",
                  power: "",
                  engine: "",
                })
              }
            >
              {brand}
              <ArrowRight />
            </button>
          ) : (
            vin.length === 17 && (
              <p>{tr("FIN ungültig oder Hersteller unbekannt.")}</p>
            )
          )}
        </>
      ) : (
        <>
          <small>
            {tr(
              "Vorschläge aus Herstellergruppen. Typ, Leistung und Baujahr selbst abgleichen.",
            )}
          </small>
          {fail ? (
            <p>{tr("Katalog nicht verfügbar.")}</p>
          ) : !db.length ? (
            <p>…</p>
          ) : (
            !list.length &&
            (tab === 0
              ? h.length === 4 && s.length === 3
              : q.trim().length >= 2) && (
              <p>
                {tr("Kein Treffer. Bitte Marke und Modell manuell wählen.")}
              </p>
            )
          )}
          {list.some((x) => !x.brand) && (
            <small>
              {tr("Bei weiteren Marken bitte Hersteller und Modell ergänzen.")}
            </small>
          )}
          {list.map((x, i) => (
            <button
              className="entry"
              disabled={busy}
              key={i}
              onClick={() =>
                apply({
                  brand: x.brand || x.maker,
                  model: x.model,
                  hsn: tab === 0 ? h : "",
                  tsn: tab === 0 ? s : "",
                  power: x.power,
                  engine: [x.name, x.kw && x.kw + " kW"]
                    .filter(Boolean)
                    .join(" · "),
                })
              }
            >
              <span>
                {x.name}
                <small>
                  {[
                    [tr("Pkw"), tr("Kraftrad"), tr("Nutzfahrzeug")][
                      x.group === 1 ? 0 : x.group === 5 ? 1 : 2
                    ],
                    x.maker,
                    x.type,
                    x.kw && x.kw + " kW",
                    tr(x.power),
                    tr(x.model),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
              </span>
              <ArrowRight />
            </button>
          ))}
          {list.length === 40 && (
            <small>{tr("Erste 40 Treffer. Suche eingrenzen.")}</small>
          )}
          <small>
            © Kraftfahrt-Bundesamt, Flensburg ·{" "}
            <a
              href="https://www.kba.de/DE/Statistik/Produktkatalog/produkte/Fahrzeuge/fz2_b_uebersicht.html"
              target="_blank"
              rel="noreferrer"
            >
              FZ 2 · 01.01.2026
            </a>{" "}
            · {tr("Auszug, bearbeitet")} ·{" "}
            <a
              href="https://www.govdata.de/dl-de/by-2-0"
              target="_blank"
              rel="noreferrer"
            >
              dl-de/by-2-0
            </a>
          </small>
        </>
      )}
    </div>
  );
}
