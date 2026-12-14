import { useLanguage } from "./locale";
import { maintenance, MaintenanceSketch } from "./Maintenance";
import { useId } from "react";
export const series: Record<string, string[]> = {
  ...maintenance,
  "front-slider": [
    "Aufnahme vergleichen",
    "Wechselposition anfahren",
    "Blatt ausschwenken",
    "Schieber entriegeln",
    "Neues Blatt sichern",
    "Arme zurücklegen",
  ],
  "air-inlet": [
    "Wischer ausschalten",
    "Einlass finden",
    "Öffnungen freihalten",
  ],
  "stud-mat": [
    "Fußraum freimachen",
    "Matte lösen",
    "Druckknöpfe befestigen",
    "Pedalweg kontrollieren",
  ],
  "hatch-shelf": [
    "Gepäck sichern",
    "Aufhänger lösen",
    "Abdeckung herausziehen",
    "Schienen treffen",
    "Aufhänger einrasten",
  ],
  "twin-lug": [
    "Aufnahme vergleichen",
    "Wechselposition erreichen",
    "Blatt ausclipsen",
    "Beide Zapfen einsetzen",
    "Sitz prüfen",
  ],
  "h7-low": [
    "Licht aus und abkühlen lassen",
    "Radhaus öffnen",
    "Deckel und Fassung lösen",
    "Lampe wechseln",
    "Fassung und Deckel verriegeln",
    "Radhaus schließen",
  ],
};
export function Diagram({ kind, n }: { kind: string; n: number }) {
  const { tr } = useLanguage();
  const id = useId().replaceAll(":", "");
  if (Object.hasOwn(maintenance, kind))
    return <MaintenanceSketch kind={kind} n={n} />;
  const accent = "#ff812f",
    fill = "#475261";
  const arrow = (d: string) => (
    <path
      d={d}
      stroke={accent}
      fill="none"
      strokeWidth="4"
      markerEnd={"url(#end" + id + ")"}
    />
  );
  const text = (x: number, y: number, t: string) => (
    <text
      fontSize="16"
      stroke="none"
      fill="#fafafa"
      fontWeight="600"
      textAnchor="middle"
      x={x}
      y={y}
    >
      {tr(t)}
    </text>
  );
  const check = (
    <path
      stroke="#6de1a3"
      strokeWidth="6"
      fill="none"
      d="M352 98l13 13 32-35"
    />
  );
  const head = series[kind]?.[n] || "Zündung aus";
  return (
    <svg
      className="sketch"
      role="img"
      aria-label={tr(head)}
      viewBox="0 0 440 194"
    >
      <defs>
        <marker
          id={"end" + id}
          markerWidth="4"
          markerHeight="4"
          refX="3.3"
          refY="2"
          orient="auto"
        >
          <path fill={accent} d="M0 0L4 2L0 4Z" />
        </marker>
      </defs>
      <g stroke="#c1ccd9" strokeWidth="2" fill={fill} strokeLinejoin="round">
        {(kind === "air-inlet" ||
          (kind === "front-slider" && (n === 1 || n === 5))) && (
          <>
            <path
              d="M56 133 L103 26 Q220 12 337 26 L384 133 Z"
              fill="#263441"
            />
            <path d="M43 168 L56 133 H384 L397 168" />
            <path
              d="M68 115 H372 L379 132 H61Z"
              fill={kind === "air-inlet" && n !== 0 ? accent : "#222a34"}
            />
            {Array.from({ length: 29 }, (_, i) => (
              <path
                key={i}
                d={"M" + (80 + i * 10) + " 119l-3 9"}
                stroke="#263441"
              />
            ))}
            <path
              d={
                kind === "front-slider" && n === 1
                  ? "M182 107l-39-68m156 68l-39-68"
                  : "M193 108l-99-9m230 9l-99-9"
              }
              strokeWidth="6"
            />
            {kind === "air-inlet" ? (
              n === 0 ? (
                text(220, 67, "Zündung und Wischer aus")
              ) : n === 1 ? (
                <>
                  {[139, 201, 275].map((x) => (
                    <path
                      key={x}
                      d={"M" + x + " 122q-15-19 18-25q2 21-18 25"}
                      fill="#dd9d4f"
                    />
                  ))}
                  {arrow("M220 53v49")}
                  {text(220, 159, "Zwischen Haube und Scheibe")}
                </>
              ) : (
                <>
                  {arrow("M148 87L96 64")}
                  {arrow("M290 87l52-23")}
                  {text(220, 157, "Einlass frei")}
                </>
              )
            ) : n === 1 ? (
              <>
                {arrow("M238 95Q215 83 209 46")}
                {text(220, 157, "Innerhalb von 15 s · ca. 3 s halten")}
              </>
            ) : (
              <>
                {arrow("M165 42Q200 46 206 87")}
                {text(220, 158, "Beide Arme auf dem Glas")}
              </>
            )}
          </>
        )}
        {kind === "front-slider" && [0, 2, 3, 4].includes(n) && (
          <>
            <path d="M45 119 L193 89 H265 V107 H196 L49 138Z" />
            <g
              transform={
                n === 2
                  ? "rotate(-30 220 92)"
                  : n === 3
                    ? "translate(0 -35)"
                    : ""
              }
            >
              <path
                d="M82 85 Q220 58 358 85 V94 Q220 73 82 94Z"
                fill="#222b37"
              />
              <rect x="177" y="58" width="94" height="33" rx="6" />
              <rect
                x={n === 3 ? 244 : 207}
                y="56"
                width="54"
                height="36"
                rx="5"
                fill={accent}
              />
              {[0, 8, 16].map((k) => (
                <path
                  key={k}
                  d={"M" + ((n === 3 ? 262 : 225) + k) + " 65v17"}
                  stroke="#503124"
                />
              ))}
            </g>
            {n === 0 && arrow("M233 15v31")}
            {n === 2 && arrow("M354 96Q366 62 336 31")}
            {n === 3 && arrow("M315 55h63")}
            {n === 4 && (
              <>
                {arrow("M292 34h-68")}
                {check}
              </>
            )}
            {text(
              220,
              174,
              [
                "Schiebeverschluss",
                "",
                "Arm festhalten",
                "Entriegeln und abnehmen",
                "Einrasten und Sitz prüfen",
              ][n],
            )}
          </>
        )}
        {kind === "stud-mat" && (
          <>
            <path d="M99 164L127 28H276L321 164Z" fill="#1e252d" />
            {[160, 236].map((x) => (
              <g key={x}>
                <rect x={x} y="14" width="23" height="43" rx="6" />
                <path d={"M" + (x + 5) + " 27h13m-13 9h13m-13 9h13"} />
              </g>
            ))}
            <path d="M112 154L133 76H277L301 154Z" />
            <path d="M149 88H262M145 99H267M142 110H271" stroke="#8594a6" />
            {[158, 251].map((x) => (
              <g key={x}>
                <circle cx={x} cy="134" r="10" stroke={accent} fill="#12171e" />
                {n === 1 && arrow("M" + x + " 119v-37")}
                {n === 2 && arrow("M" + x + " 82v37")}
              </g>
            ))}
            {n === 0 && arrow("M340 77v70")}
            {n === 3 && (
              <>
                {check}
                <path d="M122 66h159" stroke={accent} strokeDasharray="5 4" />
              </>
            )}
            {text(
              211,
              186,
              [
                "Sitz zurück",
                "An den Haltern anheben",
                "Beide Seiten andrücken",
                "Abstand zu den Pedalen",
              ][n],
            )}
          </>
        )}
        {kind === "hatch-shelf" && (
          <>
            <path d="M45 145L119 29H321L395 145Z" fill="#1c252d" />
            {[0, 1].map((i) => (
              <path
                key={i}
                d={i ? "M319 45L378 139" : "M121 45L62 139"}
                stroke={accent}
                strokeWidth="6"
              />
            ))}
            <path
              d={
                n === 2 ? "M108 87H332L389 164H51Z" : "M124 54H316L361 125H79Z"
              }
            />
            {n === 0 && (
              <>
                <rect x="177" y="58" width="86" height="56" rx="5" />
                <path
                  d="M193 58V114M247 58V114"
                  stroke={accent}
                  strokeWidth="6"
                />
                {text(220, 178, "Ladung separat sichern")}
              </>
            )}
            {(n === 1 || n === 4) && (
              <>
                {[93, 347].map((x, i) => (
                  <g key={x}>
                    <path
                      d={"M" + x + " 117V45"}
                      stroke={accent}
                      strokeWidth="4"
                    />
                    <circle cx={x} cy="32" r="12" />
                    {arrow(
                      "M" +
                        (x + (i ? 27 : -27)) +
                        (n === 1 ? " 78V31" : " 25V75"),
                    )}
                  </g>
                ))}
                {text(
                  221,
                  173,
                  n === 1 ? "Anheben und aushängen" : "Nach unten einrasten",
                )}
              </>
            )}
            {(n === 2 || n === 3) && (
              <>
                {[160, 280].map((x) => (
                  <g key={x}>
                    {arrow("M" + x + (n === 2 ? " 101V153" : " 111V60"))}
                  </g>
                ))}
                {text(220, 20, "Rücksitz")}
                {text(220, 186, "Heckklappe")}
              </>
            )}
          </>
        )}
        {kind === "twin-lug" && (
          <>
            <path d="M35 164H401" stroke="#81b5cf" strokeWidth="5" />
            <g
              transform={
                n === 1
                  ? "rotate(17 377 137)"
                  : "translate(0 " + (n === 4 ? "44" : "0") + ")"
              }
            >
              <path d="M167 47H314L385 81V95L303 73H248V60H193V73H167Z" />
              <g
                transform={
                  "translate(0 " + (n === 2 || n === 3 ? "51" : "0") + ")"
                }
              >
                <path d="M62 88Q200 73 351 88L351 101Q200 88 62 101Z" />
                <rect
                  x="193"
                  y="63"
                  width="55"
                  height="17"
                  rx="6"
                  fill="#222831"
                />
                {[201, 240].map((x) => (
                  <circle
                    key={x}
                    cx={x}
                    cy="70"
                    r="6"
                    fill={accent}
                    stroke="none"
                  />
                ))}
              </g>
            </g>
            {n === 0 && (
              <>
                {text(218, 22, "Zwei Zapfen")}
                {arrow("M201 30V57")}
                {arrow("M240 30V57")}
              </>
            )}
            {n === 1 && arrow("M95 134Q61 110 64 63")}
            {(n === 2 || n === 3) && (
              <>
                {arrow(n === 2 ? "M218 77V108" : "M218 108V77")}
                {text(219, 25, n === 2 ? "Vom Arm weg" : "Zum Arm hin")}
              </>
            )}
            {n === 4 && check}
            {text(213, 187, "Heckscheibe")}
          </>
        )}
        {kind === "h7-low" && (
          <>
            {n === 0 || n === 3 ? (
              <>
                <path
                  d="M194 106V46Q194 25 218 25Q242 25 242 46V106Z"
                  fill="#849eb34d"
                />
                <path d="M212 104V55H225V104" fill="none" />
                <path d="M178 105H258V114H239V137H197V114H178ZM203 137V153H211V137M225 137V153H233V137" />
                {n === 0 ? (
                  <>
                    {text(100, 80, "Licht aus")}
                    {text(328, 80, "Abkühlen")}
                  </>
                ) : (
                  <>
                    {arrow("M110 109H165")}
                    {text(86, 92, "Sockel")}
                    {text(333, 66, "Glas frei")}
                  </>
                )}
                {text(218, 180, "H7 · 55 W")}
              </>
            ) : (
              <>
                <circle cx="219" cy="94" r="58" />
                <circle cx="219" cy="94" r="47" fill="#212932" />
                <rect x="185" y="86" width="68" height="16" rx="4" />
                {arrow(
                  n < 3
                    ? "M293 105A76 76 0 0 0 151 64"
                    : "M145 105A76 76 0 0 1 287 64",
                )}
                {text(
                  220,
                  181,
                  n < 3 ? "Gegen den Uhrzeigersinn" : "Im Uhrzeigersinn",
                )}
                {text(73, 98, n === 1 || n === 5 ? "Radhaus" : "Gehäuse")}
                {n === 5 && check}
              </>
            )}
          </>
        )}
        {kind === "off" && (
          <>
            <circle cx="220" cy="82" r="46" />
            <path d="M220 49V82" stroke={accent} strokeWidth="5" />
            {text(220, 162, "Zündung und Wischer aus")}
          </>
        )}
      </g>
    </svg>
  );
}
