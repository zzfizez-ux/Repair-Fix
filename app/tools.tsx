import { useState } from "react";
import { db } from "./db";
import { labels, Guide } from "./data";
export function Admin({ reload }: { reload: () => void }) {
  const [notice, set] = useState("");
  return (
    <>
      <h2>Redaktion</h2>Quellenarchiv · PDF bis 50 MB
      <input
        type="file"
        accept="application/pdf"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            const { error } = await db.storage
              .from("manuals")
              .upload(crypto.randomUUID() + ".pdf", f);
            set(error?.message || "Privat archiviert");
          }
        }}
      />
      <h3>Anleitung als Entwurf erfassen</h3>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget,
            d = Object.fromEntries(new FormData(f));
          const { error } = await db
            .from("guides")
            .insert({
              ...d,
              steps: String(d.steps).split("\n").filter(Boolean),
            });
          set(error?.message || "Gespeichert");
          if (!error) {
            f.reset();
            reload();
          }
        }}
      >
        {Object.entries({
          brand: "Marke",
          model: "Modell",
          year_start: "Ab Baujahr",
          year_end: "Bis Baujahr",
          variant: "Baureihe und Motorcode",
          title: "Titel",
          source: "Öffentliche Quellenangabe",
          tools: "Werkzeuge",
        }).map(([k, v]) => (
          <input
            key={k}
            name={k}
            required
            placeholder={v}
            type={k.startsWith("year") ? "number" : "text"}
          />
        ))}
        <select name="category">
          {labels[0].slice(17, 27).map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <textarea name="steps" required placeholder="Ein Schritt pro Zeile" />
        <button>Entwurf speichern</button>
      </form>
      {notice}
    </>
  );
}
export function Toolbox({
  t,
  all,
  open,
}: {
  t: string[];
  all: Guide[];
  open: (g: Guide) => void;
}) {
  const [tab, T] = useState(40),
    [q, Q] = useState(""),
    [a, A] = useState(""),
    [b, B] = useState("");
  const lex =
    tab === 43
      ? [
          "P0300 · Zufällige oder mehrfache Verbrennungsaussetzer",
          "P0301 · Verbrennungsaussetzer an Zylinder 1",
          "P0420 · Katalysatorwirkung unter Schwellenwert, Bank 1",
          "P0171 · Gemisch zu mager, Bank 1",
        ]
      : [
          "FIN · Fahrzeug-Identifizierungsnummer",
          "HSN · Herstellerschlüsselnummer",
          "TSN · Typschlüsselnummer",
          "OBD · On-Board-Diagnose",
          "BEV · Batterieelektrisches Fahrzeug",
          "PHEV · Plug-in-Hybrid",
        ];
  return (
    <>
      <h2>{t[3]}</h2>
      <div className="row">
        {t.slice(40, 45).map((v, i) => (
          <button
            key={v}
            className={tab === 40 + i ? "hot" : ""}
            onClick={() => {
              T(i + 40);
              Q("");
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {tab === 41 ? (
        <>
          {t[46]} (€)
          <input
            type="number"
            min="0"
            value={a}
            onChange={(e) => A(e.target.value)}
          />
          {t[3]} (€)
          <input
            type="number"
            min="0"
            value={b}
            onChange={(e) => B(e.target.value)}
          />
          <h3>
            {t[47]} · {(Math.max(0, +a) + Math.max(0, +b)).toFixed(2)} €
          </h3>
        </>
      ) : (
        <>
          <input
            value={q}
            placeholder={tab === 42 ? "PLZ / Ort" : t[45]}
            onChange={(e) => Q(e.target.value)}
          />
          {tab === 42 ? (
            <a
              target="_blank"
              rel="noreferrer"
              href={
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent("Autowerkstatt " + q)
              }
            >
              {t[42]} ↗ Google Maps
            </a>
          ) : tab === 40 ? (
            all
              .filter((g) =>
                (g.title + g.tools).toLowerCase().includes(q.toLowerCase()),
              )
              .map((g) => (
                <button key={g.id} onClick={() => open(g)}>
                  {g.title} · {g.tools}
                </button>
              ))
          ) : (
            <>
              {lex
                .filter((x) => x.toLowerCase().includes(q.toLowerCase()))
                .map((x) => (
                  <p key={x}>{x}</p>
                ))}
              {tab === 43 && (
                <small>
                  Beispielauswahl · Ein Code allein bestätigt keinen
                  Bauteildefekt.
                </small>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
