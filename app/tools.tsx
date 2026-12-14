import { useLanguage } from "./locale";
import { useState } from "react";
import type { Guide } from "./data";
export function Toolbox({
  t,
  initialTab,
  all,
  open,
}: {
  t: string[];
  initialTab: number;
  all: Guide[];
  open: (g: Guide) => void;
}) {
  const { tr, search, voice } = useLanguage();
  const [tab, T] = useState(initialTab),
    [q, Q] = useState(""),
    [a, A] = useState(""),
    [b, B] = useState("");
  const lex =
    tab === 43
      ? [
          tr("P0300 · Zufällige oder mehrfache Verbrennungsaussetzer"),
          tr("P0301 · Verbrennungsaussetzer an Zylinder 1"),
          tr("P0420 · Katalysatorwirkung unter Schwellenwert, Bank 1"),
          tr("P0171 · Gemisch zu mager, Bank 1"),
        ]
      : [
          tr("FIN · Fahrzeug-Identifizierungsnummer"),
          tr("HSN · Herstellerschlüsselnummer"),
          tr("TSN · Typschlüsselnummer"),
          tr("OBD · On-Board-Diagnose"),
          tr("BEV · Batterieelektrisches Fahrzeug"),
          tr("PHEV · Plug-in-Hybrid"),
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
            {t[47]} ·{" "}
            {new Intl.NumberFormat(voice, {
              style: "currency",
              currency: "EUR",
            }).format(Math.max(0, +a) + Math.max(0, +b))}
          </h3>
        </>
      ) : (
        <>
          <input
            value={q}
            placeholder={tab === 42 ? tr("PLZ / Ort") : t[45]}
            onChange={(e) => Q(e.target.value)}
          />
          {tab === 42 ? (
            <a
              target="_blank"
              rel="noreferrer"
              href={
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(tr("Autowerkstatt") + " " + q)
              }
            >
              {t[42]} ↗ Google Maps
            </a>
          ) : tab === 40 ? (
            all
              .filter((g) =>
                search(tr(g.title) + tr(g.tools)).includes(search(q)),
              )
              .map((g) => (
                <button key={g.id} onClick={() => open(g)}>
                  {tr(g.title)} · {tr(g.tools)}
                </button>
              ))
          ) : (
            <>
              {lex
                .filter((x) => search(x).includes(search(q)))
                .map((x) => (
                  <p key={x}>{x}</p>
                ))}
              {tab === 43 && (
                <small>
                  {tr(
                    "Beispielauswahl · Ein Code allein bestätigt keinen Bauteildefekt.",
                  )}
                </small>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
