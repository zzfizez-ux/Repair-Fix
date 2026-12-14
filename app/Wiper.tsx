import { useLanguage } from "./locale";
import { series, Diagram } from "./Diagrams";
import { useId } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Volume2,
  Printer,
  ExternalLink,
  Check,
  BookOpen,
  Wrench,
} from "lucide-react";
import type { Guide } from "./data";
const originalNames = [
  "Halterung prüfen",
  "Fahrzeug ausschalten",
  "Arm anheben",
  "Altes Blatt lösen",
  "Neues Blatt einsetzen",
  "Sitz kontrollieren",
];
const hints = [
  "Das Blatt ist der lange Teil mit der Gummilippe. Der Arm verbindet es mit dem Fahrzeug. Schau am Übergang auf beide Seiten.",
  "Bei einem Startknopf reicht das Abschalten des Motors allein für diesen Schritt nicht aus.",
  "Greif den stabilen Arm und halte ihn auch dann fest, wenn du das alte Blatt schon abgenommen hast.",
  "Klemmt das Blatt? Nicht hebeln. Prüfe, ob beide Clips frei sind, bevor du es weiter schwenkst.",
  "Die Nase ist der kleine Vorsprung am Ende des Arms. Er dient beim Einklappen als Drehpunkt.",
  "Beide Seiten müssen in der Halterung sitzen. Wenn eine Seite absteht, kontrolliere die Verbindung noch einmal.",
];
const alts = [
  "Draufsicht auf das Wischerblatt mit je einem orange markierten Clip auf beiden Seiten der Aufnahme.",
  "Zündung aus. Schlüssel abziehen oder bei KEYLESS-GO die Fahrertür öffnen.",
  "Seitenansicht des Wischerarms, der sich vom Glas weg bewegt.",
  "Das Blatt schwenkt von der Aufnahme weg und wird über das freie Ende abgezogen.",
  "Die Aussparung greift über die Nase. Das Wischerblatt klappt zurück zum Arm.",
  "Beide Clips sind eingerastet. Der Arm wird langsam auf die Heckscheibe abgesenkt.",
];
function Sketch({ n, keyOnly }: { n: number; keyOnly: boolean }) {
  const { tr } = useLanguage();
  const id = useId().replaceAll(":", "");
  const orange = "#ff822f";
  const arrow = (d: string) => (
    <path
      d={d}
      stroke={orange}
      strokeWidth="4"
      fill="none"
      strokeLinecap="round"
      markerEnd={"url(#a" + id + ")"}
    />
  );
  const label = (x: number, y: number, s: string) => (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill="#fafafa"
      fontSize="16"
      fontWeight="600"
    >
      {tr(s)}
    </text>
  );
  const blade = (
    <g>
      <path
        d="M37 0 Q205 -20 368 0 L366 15 Q205 -2 39 15Z"
        fill={"url(#g" + id + ")"}
        stroke="#b3bfca"
      />
      <path
        d="M42 20 Q205 3 362 20"
        fill="none"
        stroke="#828c99"
        strokeWidth="5"
      />
      <path d="M162 -6 l14 -17 h83 l16 17z" fill="#505b66" stroke="#c1cbd4" />
    </g>
  );
  return (
    <svg
      className="sketch"
      role="img"
      aria-label={tr(keyOnly && n === 1 ? "Zündschlüssel abziehen" : alts[n])}
      viewBox="0 0 440 194"
    >
      <defs>
        <linearGradient id={"g" + id} x2="0" y2="1">
          <stop stopColor="#788594" />
          <stop offset="1" stopColor="#252b32" />
        </linearGradient>
        <marker
          id={"a" + id}
          markerWidth="4"
          markerHeight="4"
          refX="3.3"
          refY="2"
          orient="auto"
        >
          <path d="M0 0L4 2L0 4Z" fill={orange} />
        </marker>
      </defs>
      {n === 0 && (
        <>
          <path
            d="M22 85H419V110H22Z"
            fill={"url(#g" + id + ")"}
            stroke="#a8b7c8"
          />
          <path
            d="M152 76L166 65H271L424 77V117L271 129H166L152 118Z"
            fill="#333b46"
            stroke="#a2afbf"
            strokeWidth="2"
          />
          <rect
            x="177"
            y="71"
            width="93"
            height="52"
            rx="8"
            fill="#151a20"
            stroke="#8794a2"
          />
          {[64, 115].map((y) => (
            <rect
              key={y}
              x="197"
              y={y}
              rx="4"
              width="52"
              height="15"
              fill={orange}
            />
          ))}
          {label(222, 28, "Clip 1")}
          {arrow("M223 37V57")}
          {label(222, 183, "Clip 2")}
          {arrow("M223 158V137")}
          {label(79, 70, "Blatt")}
          {label(348, 103, "Arm")}
        </>
      )}
      {n === 1 && (
        <>
          <g
            stroke="#c2ced9"
            strokeWidth="5"
            fill="none"
            strokeLinejoin="round"
          >
            <path d="M105 41a30 30 0 1 0 18 47h57v-15h-14V60h-42a30 30 0 0 0-19-19Z" />
            <circle cx="87" cy="70" r="7" />
            <g opacity={keyOnly ? 0 : 1}>
              <path d="M277 112V65L305 33H365V112ZM294 65L312 46H352V65Z" />
              <path d="M339 79h14" stroke={orange} />
            </g>
          </g>
          {label(114, 152, "Schlüssel raus")}
          {keyOnly ? (
            label(313, 78, "Zündung aus")
          ) : (
            <>
              {label(321, 152, "Tür öffnen")}
              {label(321, 175, "(KEYLESS-GO)")}
              {label(221, 88, "oder")}
            </>
          )}
        </>
      )}
      {(n === 2 || n === 5) && (
        <>
          <path d="M22 152H418L403 164H37Z" fill="#435665" stroke="#91b5cd" />
          {label(217, 185, "Heckscheibe")}
          <g transform={n === 2 ? "rotate(15 391 129)" : "rotate(2 391 129)"}>
            <g transform="translate(0 128)">{blade}</g>
            <path
              d="M185 103L198 85H281L394 118V139L276 107Z"
              fill="#505a67"
              stroke="#adb9c7"
              strokeWidth="2"
            />
            <circle
              cx="391"
              cy="129"
              r="16"
              fill="#252c35"
              stroke="#a8b7c3"
              strokeWidth="4"
            />
          </g>
          {n === 2 ? (
            <>
              {arrow("M84 123Q57 94 61 48")}
              {label(213, 28, "Arm festhalten")}
            </>
          ) : (
            <>
              {arrow("M87 35Q82 68 103 93")}
              {label(221, 42, "Langsam ablegen")}
              <path
                d="M197 63l12 10 24-23"
                stroke={orange}
                strokeWidth="5"
                fill="none"
              />
            </>
          )}
        </>
      )}
      {(n === 3 || n === 4) && (
        <>
          <path
            d="M155 131H246L376 142L421 166H276L245 155H143V119H155Z"
            fill="#485360"
            stroke="#b8c2ce"
            strokeWidth="2"
          />
          <path
            d="M143 131V118H156"
            stroke={orange}
            strokeWidth="7"
            fill="none"
          />
          <g transform="translate(146 111) rotate(-12)">
            <path
              d="M-120 -25H232V-13H-120Z"
              fill={"url(#g" + id + ")"}
              stroke="#c4cbd3"
            />
            <path
              d="M-14 -13H108V9H63V0H6V10H-4V-1H-14Z"
              fill="#596573"
              stroke="#c4cbd3"
            />
            <rect x="72" y="0" width="28" height="12" rx="3" fill={orange} />
          </g>
          {n === 3 ? (
            <>
              {arrow("M311 125Q347 105 336 71")}
              {arrow("M129 124L64 124")}
              {label(306, 24, "1 · Schwenken")}
              {label(78, 154, "2 · Abziehen")}
            </>
          ) : (
            <>
              {arrow("M334 69Q347 101 311 125")}
              {label(310, 24, "Einklappen")}
              {label(79, 172, "Nase")}
              <path d="M104 165L135 130" stroke={orange} strokeWidth="2" />
              {label(105, 35, "Aussparung")}
              <path
                d="M111 43L144 101"
                stroke={orange}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            </>
          )}
        </>
      )}
    </svg>
  );
}
export function Illustrated({
  step,
  move,
  work,
  go,
  guide: rawGuide,
}: {
  guide: Guide;
  step: number;
  move: (n: number) => void;
  work: boolean;
  go: (s: string) => void;
}) {
  const { tr, voice, localGuide } = useLanguage();
  const guide = localGuide(rawGuide);
  const kind = guide.illustration || "";
  const names = (series[kind] || originalNames).map(tr);
  const eClass = rawGuide.model === "E-Klasse";
  const draw = (n: number) =>
    series[kind] ? (
      <Diagram kind={kind} n={n} />
    ) : eClass && n === 1 ? (
      <Diagram kind="off" n={n} />
    ) : (
      <Sketch keyOnly={keyOnly} n={n} />
    );
  const keyOnly = rawGuide.variant?.includes("Zündschlüssel") || false;
  const tip = (i: number) =>
    eClass && i === 1
      ? tr("Warte, bis der Wischer vollständig stillsteht.")
      : keyOnly && i === 1
        ? tr(
            "Bei Startknopf oder KEYLESS-GO ist diese Variante nicht bestätigt.",
          )
        : tr(hints[i]);
  const start = (n: number) => {
    move(n);
    go("work");
  };
  return (
    <div className="illustrated">
      <div className="series">
        {guide.brand} · {guide.model} · {guide.year_start}
        {guide.year_start !== guide.year_end ? "–" + guide.year_end : ""}
      </div>
      <h2>{guide.title}</h2>
      <div className="meta">{guide.variant}</div>
      <a
        className="sourceLink"
        href={guide.source}
        target="_blank"
        rel="noreferrer"
      >
        {guide.brand} {tr("· Original")}{" "}
        {guide.printed_page
          ? tr("auf S.") + " " + guide.printed_page
          : tr("öffnen")}{" "}
        <ExternalLink size={14} />
      </a>
      {!work ? (
        <>
          <div className="kit">
            <Wrench size={20} />
            <span>
              <strong>{guide.tools}</strong>
            </span>
          </div>
          <button className="hot" onClick={() => start(step)}>
            {step
              ? tr("Weiter bei Schritt") + " " + (step + 1)
              : tr("Werkstattmodus starten")}{" "}
            <ArrowRight size={19} />
          </button>
          <small>
            {tr(
              "Skizzen zur Orientierung. Prüfe Ausführung und Einbauort im verlinkten Original.",
            )}
          </small>
          <h3>
            {tr("Die")} {names.length} {tr("Schritte im Überblick")}
          </h3>
          {names.map((x, i) => (
            <section className="instruction" key={x}>
              <button className="jump" onClick={() => start(i)}>
                <span>{i + 1}</span>
                {x}
                <ArrowRight size={17} />
              </button>
              {draw(i)}
              <p>{guide.steps[i]}</p>
              {!series[kind] && (
                <details>
                  <summary>
                    {i === 3
                      ? tr("Was tun, wenn es klemmt?")
                      : tr("Tipp anzeigen")}
                  </summary>
                  {tip(i)}
                </details>
              )}
            </section>
          ))}
        </>
      ) : (
        <>
          <div className="rail">
            {names.map((s, i) => (
              <button
                key={i}
                aria-label={s}
                aria-current={step === i ? "step" : undefined}
                onClick={() => move(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <section aria-live="polite">
            <h3>{names[step]}</h3>
            {draw(step)}
            <p>{guide.steps[step]}</p>
            {!series[kind] && (
              <details key={step}>
                <summary>{tr("Tipp anzeigen")}</summary>
                {tip(step)}
              </details>
            )}
          </section>
          <div className="pair">
            <button onClick={() => (step ? move(step - 1) : go("guide"))}>
              <ArrowLeft size={17} />
              {step ? tr("Zurück") : tr("Übersicht")}
            </button>
            <button
              className="hot"
              onClick={() => {
                if (step < names.length - 1) move(step + 1);
                else {
                  move(0);
                  go("guide");
                }
              }}
            >
              {step === names.length - 1 ? tr("Fertig") : tr("Weiter")}
              {step === names.length - 1 ? <Check /> : <ArrowRight />}
            </button>
          </div>
          <div className="pair">
            <button onClick={() => go("guide")}>
              <BookOpen size={17} />
              {tr("Alle Schritte")}
            </button>
            {typeof speechSynthesis !== "undefined" && (
              <button
                onClick={() => {
                  speechSynthesis.cancel();
                  const sound = new SpeechSynthesisUtterance(guide.steps[step]);
                  sound.lang = voice;
                  speechSynthesis.speak(sound);
                }}
              >
                <Volume2 size={17} />
                {tr("Vorlesen")}
              </button>
            )}
          </div>
        </>
      )}
      <a
        className="manual"
        target="_blank"
        rel="noreferrer"
        href={guide.source}
      >
        <BookOpen size={21} />
        <span>
          {guide.brand} {tr("Originalhandbuch")}
          <small>
            {guide.printed_page
              ? tr("S.") + " " + guide.printed_page + " · "
              : ""}
            {tr("PDF-Seite")} {guide.source.split("#page=")[1]}
          </small>
        </span>
        <ExternalLink size={17} />
      </a>
      <small>
        {tr("Eigene schematische Zeichnungen · nicht maßstabsgetreu")}
      </small>
      {!work && (
        <button onClick={() => print()}>
          <Printer size={17} />
          {tr("PDF / Drucken")}
        </button>
      )}
    </div>
  );
}
