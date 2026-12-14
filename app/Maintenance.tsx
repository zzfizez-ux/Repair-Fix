import { useLanguage } from "./locale";
import { useId } from "react";
export const maintenance: Record<string, string[]> = {
  "key-lid": [
    "Batterietyp abgleichen",
    "Notschlüssel entnehmen",
    "Deckel entriegeln",
    "Plusseite nach oben",
    "Schlüssel prüfen",
  ],
  "key-tray": [
    "Batterietyp abgleichen",
    "Notschlüssel entnehmen",
    "Batteriefach herausziehen",
    "Plusmarkierungen abgleichen",
    "Schlüssel prüfen",
  ],
  "service-menu": [
    "Zündung einschalten",
    "Servicemenü öffnen",
    "ASSYST PLUS auswählen",
    "Fälligkeit notieren",
  ],
  "oil-screen": [
    "Warnungen beachten",
    "Messbedingungen prüfen",
    "Motorölstand aufrufen",
    "Anzeige auswerten",
  ],
  "oil-stick": [
    "Nach der Fahrt warten",
    "Sicherer Zugang",
    "Messstab abwischen",
    "Erneut messen",
    "Markierungen vergleichen",
  ],
  "wash-fill": [
    "Motor abkühlen lassen",
    "Waschbehälter finden",
    "Waschmittel einfüllen",
    "Deckel schließen",
  ],
  "coolant-cold": [
    "Vollständig abkühlen lassen",
    "Temperatur prüfen",
    "Behälter abgleichen",
    "Restdruck beachten",
    "Kaltstand ablesen",
  ],
};
export function MaintenanceSketch({ kind, n }: { kind: string; n: number }) {
  const { tr } = useLanguage();
  const id = useId().replaceAll(":", "");
  const orange = "#ff812f",
    green = "#73dfb8",
    dark = "#18202a",
    grey = "#455262";
  const label = (x: number, y: number, t: string, c = "#fff", s = 17) => (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill={c}
      stroke="none"
      fontWeight="650"
      fontSize={s}
    >
      {tr(t)}
    </text>
  );
  const arrow = (d: string) => (
    <path
      d={d}
      fill="none"
      stroke={orange}
      strokeWidth="4"
      markerEnd={"url(#a" + id + ")"}
    />
  );
  const ok = (
    <path d="M338 86l14 14 33-38" fill="none" stroke={green} strokeWidth="7" />
  );
  const tray = kind === "key-tray",
    oil = kind === "oil-screen",
    wash = kind === "wash-fill";
  const cell = (x: number, y: number) => (
    <g transform={"translate(" + x + " " + y + ")"}>
      <circle r="46" fill="#8794a2" />
      <circle r="40" fill="#303c4a" />
      <path d="M-11 -10h22M0 -21V1" stroke={orange} strokeWidth="4" />
      {label(0, 22, tray ? "2032" : "2025")}
    </g>
  );
  const gauge = (
    <>
      <path d="M129 116a91 91 0 0 1 182 0" fill="none" strokeWidth="9" />
      <path
        d="M129 116a91 91 0 0 1 25-63"
        stroke="#61bee6"
        strokeWidth="9"
        fill="none"
      />
      <path d="M220 116l-68-24" stroke={orange} strokeWidth="5" />
      <circle cx="220" cy="116" r="8" />
      {label(116, 141, "kalt", "#81d2f3")}
      {label(324, 141, "heiß", orange)}
    </>
  );
  return (
    <svg
      className="sketch"
      role="img"
      aria-label={tr(maintenance[kind][n])}
      viewBox="0 0 440 194"
    >
      <defs>
        <marker
          id={"a" + id}
          markerWidth="4"
          markerHeight="4"
          refX="3.3"
          refY="2"
          orient="auto"
        >
          <path fill={orange} d="M0 0L4 2L0 4Z" />
        </marker>
      </defs>
      <g
        fill={grey}
        stroke="#c1ccd9"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {kind.startsWith("key-") ? (
          <>
            {n === 0 || n === 3 ? (
              <>
                {cell(147, 85)}
                {label(286, 75, tray ? "CR2032" : "CR2025", orange, 24)}
                {label(286, 108, "3 V")}
                {label(
                  220,
                  169,
                  n === 0
                    ? "Von Kindern fernhalten"
                    : tray
                      ? "Pluszeichen am Fach beachten"
                      : "Plusseite oben",
                )}
              </>
            ) : (
              <>
                <rect x="76" y="46" width="193" height="88" rx="31" />
                <rect
                  x="90"
                  y="56"
                  width="152"
                  height="68"
                  rx="22"
                  fill={dark}
                />
                {n === 1 ? (
                  <>
                    <rect x="251" y="73" width="12" height="32" fill={orange} />
                    <path d="M278 85h89v-13h21v36h-21V96h-89Z" />
                    {arrow("M284 48h78")}
                    {label(220, 170, "Entriegeln und herausziehen")}
                  </>
                ) : n === 2 ? (
                  tray ? (
                    <>
                      <path d="M231 57H360V123H231Z" fill="#637282" />
                      <circle cx="310" cy="90" r="27" />
                      {arrow("M283 34h80")}
                      {label(220, 170, "Schublade herausziehen")}
                    </>
                  ) : (
                    <>
                      <path d="M91 52L216 10L230 25L103 64Z" />
                      <path d="M280 85h89v-13h21v36h-21V96h-89Z" />
                      {arrow("M338 57L269 80")}
                      {label(220, 170, "Deckel frei halten")}
                    </>
                  )
                ) : (
                  <>
                    {[126, 166, 206].map((x) => (
                      <circle key={x} cx={x} cy="90" r="15" />
                    ))}
                    {ok}
                    {label(220, 170, "Deckel fest · Tasten prüfen")}
                  </>
                )}
              </>
            )}
          </>
        ) : kind === "service-menu" || oil ? (
          <>
            <rect x="69" y="20" width="302" height="125" rx="19" fill={dark} />
            {n === 0 ? (
              <>
                <circle cx="220" cy="81" r="40" stroke={orange} fill="none" />
                {label(220, 90, oil ? "!" : "ON", orange, 30)}
              </>
            ) : oil && n === 3 ? (
              <>
                <rect x="120" y="76" width="200" height="14" rx="7" />
                <rect x="159" y="76" width="122" height="14" fill={green} />
                {label(220, 59, "OK", green, 23)}
                {label(159, 119, "MIN")}
                {label(281, 119, "MAX")}
              </>
            ) : (
              <>
                {label(
                  220,
                  60,
                  oil && n === 1
                    ? "Im Freien"
                    : n === 3
                      ? "Fällig in …"
                      : "Bordcomputer",
                )}
                <rect
                  x="93"
                  y="76"
                  width="254"
                  height="47"
                  rx="8"
                  stroke={orange}
                />
                {label(
                  220,
                  106,
                  n === 1
                    ? oil
                      ? "Ebene · Leerlauf"
                      : "Service"
                    : oil
                      ? "Motorölstand"
                      : n === 2
                        ? "ASSYST PLUS"
                        : "Tagen oder km",
                  orange,
                  21,
                )}
              </>
            )}
            {label(
              220,
              177,
              oil
                ? [
                    "Öldruckwarnung? Motor aus",
                    "Haube geschlossen",
                    "Service → Motorölstand",
                    "Beispiel für den Sollbereich",
                  ][n]
                : [
                    "Fahrzeug steht",
                    "Am Lenkrad auswählen",
                    "Auswahl bestätigen",
                    "Kein Zurücksetzen",
                  ][n],
            )}
          </>
        ) : kind === "oil-stick" ? (
          <>
            {n === 0 ? (
              <>
                <circle cx="220" cy="81" r="58" fill={dark} />
                <path
                  d="M220 23A58 58 0 0 1 249 31"
                  fill="none"
                  stroke={orange}
                  strokeWidth="8"
                />
                {label(220, 89, "≈ 5 min", orange, 24)}
                {label(220, 174, "Betriebswarm abgestellt")}
              </>
            ) : n === 1 ? (
              <>
                <g transform="translate(220 80)">
                  {[0, 90, 180, 270].map((a) => (
                    <path
                      key={a}
                      transform={"rotate(" + a + ")"}
                      d="M0 0q-50-65 11-54Q29-50 0 0"
                    />
                  ))}
                  <circle r="11" />
                  <circle r="68" fill="none" stroke={orange} />
                  <path d="M-48-48l96 96" stroke={orange} strokeWidth="6" />
                </g>
                {label(220, 178, "Abstand zum Lüfter")}
              </>
            ) : n === 3 ? (
              <>
                <path d="M196 151V91h48v60" fill={dark} />
                <circle
                  cx="220"
                  cy="34"
                  r="18"
                  stroke={orange}
                  fill="none"
                  strokeWidth="7"
                />
                <path d="M220 54v81" strokeWidth="7" />
                {arrow("M160 36v95")}
                {arrow("M279 131V36")}
                {label(220, 178, "Bis zum Anschlag · Text beachten")}
              </>
            ) : (
              <>
                <rect x="48" y="78" width="344" height="22" rx="10" />
                {n === 2 ? (
                  <>
                    <path d="M155 51L239 37L268 122L180 141Z" />
                    {arrow("M132 28H55")}
                    {label(220, 171, "Sauber und fusselfrei")}
                  </>
                ) : (
                  <>
                    <rect
                      x="49"
                      y="79"
                      width="174"
                      height="20"
                      rx="9"
                      fill={orange}
                      stroke="none"
                    />
                    <path d="M143 66v48M299 66v48" />
                    {label(143, 55, "MIN")}
                    {label(299, 55, "MAX")}
                    <path d="M143 125v6h156v-6" fill="none" stroke={green} />
                    {label(220, 172, "Ölspur im Sollbereich", green)}
                  </>
                )}
              </>
            )}
          </>
        ) : (
          <>
            {n === 0 || (!wash && n === 1) ? (
              <>
                {gauge}
                {label(
                  220,
                  178,
                  n === 0
                    ? "Nur bei kaltem Motor"
                    : "Unter 70 °C und vollständig kalt",
                )}
              </>
            ) : wash && n === 1 ? (
              <>
                <circle cx="220" cy="82" r="68" fill="#226390" />
                <path
                  d="M168 86Q220 66 272 86L260 117H180Z M220 110V64M209 60Q193 37 179 56M231 60Q247 37 261 56"
                  fill="none"
                  strokeWidth="4"
                />
                {label(220, 176, "Scheibenwaschsymbol")}
              </>
            ) : (
              <>
                <path
                  d="M112 115Q112 81 186 78V52H254V78Q327 81 327 115V142H112Z"
                  fill={dark}
                />
                <path
                  d={
                    n === 4
                      ? "M116 112Q116 92 190 82H250Q323 92 323 112V138H116Z"
                      : "M116 114H323V138H116Z"
                  }
                  fill="#3586a5"
                  stroke="none"
                />
                {wash && n === 2 ? (
                  <>
                    <path d="M258 39L302 8L363 47L330 90L290 62L282 47Z" />
                    <path
                      d="M259 39Q221 26 221 103"
                      fill="none"
                      strokeWidth="6"
                      stroke="#68d5ff"
                    />
                  </>
                ) : n === 4 ? (
                  <>
                    <path d="M186 82h68" stroke={orange} strokeWidth="6" />
                    {arrow("M320 49L260 78")}
                  </>
                ) : (
                  <>
                    <rect
                      x="174"
                      y="32"
                      width="92"
                      height="24"
                      rx="5"
                      fill={orange}
                    />
                    {wash
                      ? ok
                      : n === 3
                        ? arrow("M271 24Q220 0 168 24")
                        : label(220, 112, "?", orange, 27)}
                  </>
                )}
                {label(
                  220,
                  175,
                  wash
                    ? n === 2
                      ? "Fertigmischung"
                      : "Deckel fest schließen"
                    : n === 2
                      ? "Mit Originalbild vergleichen"
                      : n === 3
                        ? "Bei Druck stoppen"
                        : "Kalt bis zum Steg",
                )}
              </>
            )}
          </>
        )}
      </g>
    </svg>
  );
}
