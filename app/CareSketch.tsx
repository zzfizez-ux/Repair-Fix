const wheel = (
  <>
    <circle cx="145" cy="68" r="52" strokeWidth="14" opacity=".38" />
    <circle cx="145" cy="68" r="37" />
    <circle cx="145" cy="68" r="11" />
    {[0, 72, 144, 216, 288].map((a) => (
      <path
        key={a}
        transform={"rotate(" + a + " 145 68)"}
        d="M140 57L136 33M150 57L154 33"
      />
    ))}
  </>
);
const screen = (
  <path d="M52 96L73 36Q77 24 97 24H223Q243 24 247 36L268 96Q165 84 52 96Z" />
);
const accent = "var(--orange)";
const drawings: Record<string, React.ReactNode> = {
  pressure: (
    <>
      {wheel}
      <path
        stroke={accent}
        d="M174 50L194 38Q216 28 216 72Q216 111 242 101L254 89"
      />
      <circle cx="265" cy="65" r="25" />
      <path stroke={accent} d="M265 65l11 -12M246 65a19 19 0 0 1 38 0" />
    </>
  ),
  sidewall: (
    <>
      {wheel}
      <path d="M182 36l-4 9 10 -2 -1 9" stroke={accent} />
      <circle cx="182" cy="44" r="22" stroke={accent} />
      <path d="M202 33l30 -16h27" stroke={accent} />
    </>
  ),
  tread: (
    <>
      <path d="M34 108V78H92V99H112V78H176V99H196V78H253V99H273V78H296V112" />
      <path
        stroke={accent}
        d="M117 76V65H174V21H198V65H246V76ZM186 76V98M181 32h7M181 43h10M181 54h7"
      />
    </>
  ),
  lights: (
    <>
      <path d="M78 105V65L94 49L111 21H209L226 49L242 65V105H214V95H106V105ZM94 49H226M130 75H190L183 86H137Z" />
      <g stroke={accent}>
        <path d="M90 62L120 68V76H92ZM230 62L200 68V76H228ZM63 60L32 51M63 70H23M63 80L32 89M257 60L288 51M257 70H297M257 80L288 89" />
      </g>
    </>
  ),
  washer: (
    <>
      <path d="M68 103L45 62Q160 3 275 62L252 103Q160 58 68 103Z" />
      <path
        stroke={accent}
        d="M160 111V11M160 82Q118 7 83 21M160 82Q202 7 237 21"
        strokeDasharray="9 7"
      />
    </>
  ),
  rubber: (
    <>
      {screen}
      <path d="M218 103L132 75" />
      <path stroke={accent} strokeWidth="6" d="M90 78L204 58" />
    </>
  ),
  seal: (
    <>
      <path d="M65 111V57L119 18H242V111ZM80 59L124 28H229V59ZM201 75H224" />
      <path stroke={accent} strokeWidth="5" d="M55 114V52L115 9H251V114" />
    </>
  ),
  push: (
    <>
      <path d="M37 92Q160 73 283 92L282 104Q160 85 38 104ZM117 80V52H203V80M203 57H287V70H203" />
      <path
        stroke={accent}
        strokeWidth="4"
        d="M146 51V44H174V51M160 7V35M151 26L160 35L169 26"
      />
    </>
  ),
  tabs: (
    <>
      <path d="M135 40V94H185V40ZM147 40V9H173V40M147 94V124H173V94M185 55H279V79H185" />
      <path
        stroke={accent}
        strokeWidth="4"
        d="M135 56H128V78H135M185 56H192V78H185M82 67H118M108 57L118 67L108 77M238 67H202M212 57L202 67L212 77"
      />
    </>
  ),
};
export function CareSketch({ id }: { id: string }) {
  if (!drawings[id]) return null;
  return (
    <svg
      className="careSketch"
      viewBox="0 0 320 136"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {drawings[id]}
    </svg>
  );
}
