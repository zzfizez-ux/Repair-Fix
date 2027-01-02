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
const filterElement = (
  <>
    <rect x="64" y="46" width="190" height="70" rx="5" />
    <path d="M75 52H244V109H75Z" />
    {Array.from({ length: 16 }, (_, i) => (
      <path
        key={i}
        transform={"translate(" + (81 + i * 10) + " 0)"}
        d="M0 54L5 107"
        opacity=".65"
      />
    ))}
    <path
      stroke={accent}
      d="M130 35V9M120 19L130 9L140 19M190 35V9M180 19L190 9L200 19"
    />
  </>
);
function levelSketch(scale: "line" | "mini" | "range") {
  return (
    <>
      <path d="M22 68Q60 30 98 68Q60 106 22 68Z" />
      <circle cx="60" cy="68" r="13" />
      <circle cx="60" cy="68" r="5" fill="currentColor" />
      <path d="M104 68H151" strokeDasharray="4 7" opacity=".65" />
      <path d="M156 16V120M282 16V120" opacity=".6" />
      <path
        d="M157 68H281V120H157Z"
        fill={accent}
        fillOpacity=".15"
        stroke="none"
      />
      {scale !== "line" && <path d="M172 34H216" strokeWidth="5" />}
      <path
        d={scale === "mini" ? "M172 80H216" : "M172 102H216"}
        strokeWidth="5"
      />
      <path d="M157 68H281" stroke={accent} strokeWidth="5" />
      {scale === "range" && <path d="M240 34H252V102H240" stroke={accent} />}
    </>
  );
}
const lampAt = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`} stroke={accent}>
    <rect
      x="-15"
      y="-6"
      width="30"
      height="12"
      rx="4"
      fill={accent}
      fillOpacity=".25"
    />
    <path d="M-12 13l-6 7M0 14v10M12 13l6 7" />
  </g>
);
const washerSymbol = (
  <>
    <circle cx="160" cy="68" r="60" opacity=".45" />
    <path d="M143 9V5H177V9M102 57H96V79H102M218 57H224V79H218" opacity=".45" />
    <g stroke={accent}>
      <path d="M116 66Q160 46 204 66L193 98Q160 85 127 98Z" />
      <path
        strokeDasharray="4 6"
        d="M160 89Q146 25 123 46M160 89Q174 25 197 46M160 89V22"
      />
    </g>
  </>
);
const windowSwitch = (
  <>
    <path d="M56 110V70L104 24Q109 19 119 19H203V110ZM56 70H203M166 85H187" />
    <path d="M75 61L101 36H192V61Z" fill="currentColor" opacity=".14" />
    <g stroke={accent}>
      <path d="M135 60V31M126 40L135 31L144 40M75 61H192" />
    </g>
    <rect x="224" y="30" width="46" height="74" rx="9" />
    <path d="M231 80V43H263V80L258 91H236ZM231 80H263" />
    <path stroke={accent} d="M238 63L243 54H256V63Z" />
  </>
);
const cameraLens = (
  <>
    <path
      d="M56 34Q56 24 66 24H174Q184 24 184 34V104Q184 114 174 114H66Q56 114 56 104Z"
      opacity=".55"
    />
    <circle cx="120" cy="69" r="37" />
    <g stroke={accent}>
      <circle cx="120" cy="69" r="25" />
      <path d="M107 67Q108 58 117 56M205 50Q194 39 212 17Q232 43 219 51Q212 56 205 50ZM244 64Q236 57 249 41Q263 59 254 65Q249 68 244 64Z" />
    </g>
    <path d="M197 111L217 76L273 86L253 120ZM210 106L222 86L249 91" />
  </>
);
const frontWipers = (
  <>
    {screen}
    <path stroke={accent} strokeWidth="5" d="M120 32L111 86M217 32L208 86" />
    <path d="M116 57L140 103M213 57L237 103" />
  </>
);
// Audi A4 8K2, figs. 306–308. Highlight both boot lid sections, not a socket position.
const a4Lid = (bulb: string) => (
  <>
    <path d="M18 98V62L41 32H151L174 62V98ZM18 62H174M40 62V98M152 62V98M77 72H115V87H77Z" />
    <path stroke={accent} fill={accent} fillOpacity=".25" d="M40 66H65L48 82H40ZM152 66H127L144 82H152Z" />
    <path d="M220 42L277 38L280 85L216 99Z" />
    <path stroke={accent} d="M249 15V37L241 28M249 37L257 28M249 118V96L241 105M249 96L257 105" />
    <text x="96" y="123" textAnchor="middle" fill={accent} stroke="none" fontSize="19">{bulb}</text>
  </>
);
const drawings: Record<string, React.ReactNode> = {
  "svc-a4-reverse": a4Lid("W16W"),
  "svc-a4-fog": a4Lid("H21W"),
  "svc-op-window": windowSwitch,
  "svc-vw-window": windowSwitch,
  "svc-au-window": windowSwitch,
  "svc-p-window": windowSwitch,
  "svc-p-level": (
    <>
      <rect x="68" y="16" width="184" height="106" rx="14" />
      <path stroke={accent} d="M108 43Q68 93 108 95Q148 93 108 43Z" />
      <path d="M150 40H230M150 98H230M165 54H215M165 69H215M165 84H215" />
    </>
  ),
  "svc-op-camera": cameraLens,
  "svc-op-light-cover": (
    <>
      <path d="M37 106L45 48L78 25H226L258 48L274 106M50 46L182 59L209 91H63Q42 91 45 67Z" />
      <path stroke={accent} d="M56 56L174 67L188 82H68Q55 82 56 56Z" />
      <path stroke={accent} d="M238 45Q211 79 238 79Q265 79 238 45Z" />
    </>
  ),
  "svc-op-rim": (
    <>
      {wheel}
      <circle cx="145" cy="68" r="37" stroke={accent} strokeWidth="4" />
      <path
        stroke={accent}
        d="M232 30Q202 70 232 70Q262 70 232 30ZM220 86H266L256 108H210Z"
      />
    </>
  ),
  "svc-vw-camera": cameraLens,
  "svc-bm-lens": cameraLens,
  "svc-op-wash": washerSymbol,
  "svc-vw-wash": washerSymbol,
  "svc-bm-wash": washerSymbol,
  "svc-au-wash": washerSymbol,
  "svc-sm-wash": washerSymbol,
  "svc-p-wash": washerSymbol,
  "svc-sm-level": levelSketch("range"),
  "svc-ft-wash": (
    <>
      <g transform="translate(-19 2) scale(.96)">{washerSymbol}</g>
      <path d="M197 62H235V74H197" />
      <path stroke={accent} d="M221 53V17M210 28L221 17L232 28" />
    </>
  ),
  "svc-op-room": (
    <>
      <path d="M49 105L66 34Q70 19 90 19H230Q250 19 254 34L271 105M75 110V98Q75 86 88 86H121Q134 86 134 98V110M186 110V98Q186 86 199 86H232Q245 86 245 98V110" />
      <rect x="88" y="58" width="33" height="24" rx="7" />
      <rect x="199" y="58" width="33" height="24" rx="7" />
      {lampAt(160, 34)}
    </>
  ),
  "svc-op-boot": (
    <>
      <path d="M63 112V74L83 31Q87 21 102 21H218Q233 21 237 31L257 74V112ZM109 51H211L221 72V99H99V72ZM138 98V77H182V98M152 77V71H168V77" />
      {lampAt(160, 35)}
    </>
  ),
  "svc-op-door": (
    <>
      <path d="M69 111V60L119 21H244V111ZM69 60H244M205 72H226M94 91H172" />
      {lampAt(213, 95)}
    </>
  ),
  "svc-op-glove": (
    <>
      <path d="M51 34Q94 15 252 25L263 52H51ZM78 53L96 110H224L242 53M95 108L77 88H243L224 108M147 98H173M188 36H231" />
      {lampAt(160, 61)}
    </>
  ),

  "svc-vw-level": levelSketch("range"),
  "svc-op-range": levelSketch("range"),
  "svc-op-line": levelSketch("line"),
  "svc-op-mini": levelSketch("mini"),
  "svc-b8-dip": (
    <>
      <path d="M92 10V25L86 32V109L92 116V126H106V116L112 109V32L106 25V10M199 10V109L205 126H212L218 109V10" />
      {[86, 199].map((x, i) => (
        <g key={x}>
          <rect x={x} y="39" width={i ? 19 : 26} height="61" fill={accent} fillOpacity=".22" stroke={accent} />
          <path d={`M${x} 39h-16M${x} 100h-16`} />
          {["A", "B", "C"].map((char, n) => (
            <text key={char} x={x-36} y={45+n*30} fill="currentColor" stroke="none" fontSize="18">{char}</text>
          ))}
        </g>
      ))}
    </>
  ),
  "svc-vw-dip": (
    <>
      <g transform="rotate(-12 160 68)">
        <path d="M225 63H94l-9-4H43a9 9 0 0 0 0 18h42l9-4h131" />
        <path stroke={accent} strokeWidth="7" d="M44 68h26" />
        <g stroke={accent} strokeWidth="5">
          <rect x="225" y="56" width="17" height="24" rx="4" />
          <circle cx="266" cy="68" r="20" />
        </g>
      </g>
      <path
        stroke={accent}
        d="M58 25Q46 43 46 49a12 12 0 0 0 24 0Q70 43 58 25Z"
      />
      <path d="M188 91l58-12 37 22-60 15zM188 99l35 25 60-15" opacity=".65" />
    </>
  ),
  "svc-stick": (
    <>
      <path d="M66 21H254Q268 21 268 35V58Q268 71 254 71H66L35 46Z" />
      <path d="M100 21V71M221 21V71M268 40H304V52H268" />
      <path d="M100 82V92H221V82M160 92V108" opacity=".65" />
      <g stroke={accent}>
        <path d="M40 46L68 27H168V65H68Z" fill={accent} fillOpacity=".15" />
        <path
          d="M168 17V75M160 126C142 126 152 114 160 104C168 114 178 126 160 126Z"
          fill={accent}
        />
      </g>
      <path d="M84 110H104M214 110H234M224 100V120" />
    </>
  ),
  "svc-mat": (
    <>
      <path d="M40 112L56 52H79L94 24H168L184 112Z M49 104L61 61H85L100 32H160L174 104Z" />
      {[70, 77, 84].map((y) => (
        <path key={y} d={"M79 " + y + "H147"} opacity=".4" />
      ))}
      <g stroke={accent}>
        <circle cx="70" cy="96" r="6" />
        <circle cx="154" cy="96" r="6" />
        <path d="M161 92L209 47M247 14V42M238 33L247 42L256 33" />
      </g>
      <path d="M208 52H236V66H258V52H286M207 98H237V84H257V98H287M207 106H287" />
    </>
  ),
  "svc-inlet": (
    <>
      <path d="M43 83L70 23Q162 13 250 23L277 83M32 114Q160 94 288 114M43 83Q160 62 277 83" />
      <path d="M80 66L163 54M178 66L239 55" />
      {Array.from({ length: 18 }, (_, i) => (
        <path key={i} d={"M" + (59 + i * 12) + " 89l-4 9"} stroke={accent} />
      ))}
      <g transform="translate(158 35)" stroke={accent}>
        <path d="M0 26Q-19 5 15 0Q15 23 0 26ZM-6 34L8 10" />
      </g>
    </>
  ),
  "svc-sensors": (
    <>
      <path d="M29 52L50 21H178L199 52M19 54H209L214 96H14ZM25 97V113H53V97M175 97V113H203V97M87 64H141V85H87Z" />
      {[33, 68, 160, 195].map((x) => (
        <circle key={x} cx={x} cy="75" r="5" stroke={accent} />
      ))}
      <path d="M199 70L240 34M199 80L240 107" strokeDasharray="4 5" />
      <circle cx="267" cy="70" r="40" />
      <circle cx="267" cy="70" r="20" stroke={accent} />
      <circle cx="267" cy="70" r="15" opacity=".45" />
    </>
  ),
  "svc-cabin": filterElement,
  "svc-intake": filterElement,
  "svc-b8-plugs": (
    <>
      <path d="M56 18H90V33H103V50H86V91H61V50H43V33H56ZM61 82H86M61 91V105H86V91M48 33V24H34V33" />
      <path stroke={accent} d="M61 101H86M99 100L120 81" />
      <path d="M184 20H196V33H201V56H179V33H184ZM179 39H201M179 46H201M174 56H206L210 70H170ZM178 70V105H202V70M190 105V111M178 105V118H190" />
      {[76,82,88,94,100].map(y => <path key={y} d={`M178 ${y}l24 -4`} />)}
      <g stroke="none" fill="currentColor" fontSize="16">
        <text x="9" y="16">8 Nm</text>
        <text x="235" y="68">22 Nm</text>
      </g>
      <path stroke={accent} d="M28 20L40 28M228 63H212" />
    </>
  ),
  "svc-b8-visual": (
    <>
      <path d="M25 42h74q40 0 40 40v10h72V72q0-30 30-30h54M25 65h74q17 0 17 17v33h118V72q0-7 7-7h54" />
      <path d="M61 35h13v37H61zM252 35h13v37h-13z" fill="var(--orange)" />
      <path stroke={accent} d="M67 82q-21 29 0 29t0-29ZM159 42l8 9-6 10 12 10" />
      <circle cx="166" cy="56" r="32" />
      <path d="M189 33l20-20" strokeWidth="7" />
    </>
  ),
  "svc-b8-key": (
    <>
      <rect x="36" y="23" width="147" height="82" rx="22" />
      <rect x="47" y="32" width="126" height="64" rx="16" strokeDasharray="5 5" />
      <circle cx="140" cy="64" r="24" stroke={accent} />
      <path d="M197 52h69V36h14q13 0 13 13v30q0 13-13 13h-14V73h-69Zm9 11h49" />
      <path stroke={accent} d="M211 30h38m-9-8 9 8-9 8" />
    </>
  ),
  "svc-b8-tsi-air": (
    <>
      <path d="M58 34V15H214V34ZM58 81V99H214V81ZM214 83H251V95H214M78 127V109M72 127H84M194 127V109M188 127H200" />
      <g stroke={accent}>
        <rect x="69" y="46" width="134" height="22" rx="3" />
        <path d="M136 65V36L129 43M136 36L143 43" />
      </g>
      {[[1,39,30],[2,39,63],[3,39,96],[4,39,125]].map(([n,x,y]) => (
        <text key={n} x={x} y={y} stroke="none" fill="currentColor" fontSize="16">{n}</text>
      ))}
    </>
  ),
  "svc-round-key": (
    <>
      <ellipse cx="76" cy="75" rx="57" ry="43" />
      <ellipse cx="76" cy="75" rx="38" ry="30" />
      <path d="M56 77L91 61L95 69L60 85Z" />
      <path
        stroke={accent}
        d="M41 32Q84 2 123 34M110 35L123 34L121 21M153 75H185M174 64L185 75L174 86"
      />
      <ellipse cx="245" cy="80" rx="42" ry="31" />
      <ellipse cx="245" cy="52" rx="32" ry="22" stroke={accent} />
      <path
        stroke={accent}
        d="M213 52V60A32 22 0 0 0 277 60V52M245 28V6M236 15L245 6L254 15"
      />
    </>
  ),
  "svc-astra-electronic": (
    <>
      <rect x="28" y="46" width="136" height="62" rx="27" />
      <path d="M56 58H119Q139 58 139 77T119 96H56Q39 96 39 77T56 58Z" />
      <rect x="110" y="68" width="16" height="18" rx="4" />
      <path d="M164 70H236L246 59H275Q289 59 289 77T275 95H246L236 84H164" />
      <g stroke={accent}>
        <path d="M145 70H164V84H145Z" strokeDasharray="3 4" />
        <path d="M145 59V33M164 59V33M145 38H164M197 52H229M208 44L197 52L208 60" />
        <text
          x="154"
          y="25"
          textAnchor="middle"
          fill={accent}
          stroke="none"
          fontSize="18"
        >
          ≈ 6 mm
        </text>
      </g>
    </>
  ),
  "svc-key": (
    <>
      <rect x="56" y="35" width="112" height="67" rx="21" />
      <path d="M56 59H13V77H23V70H34V77H56" />
      <circle cx="127" cy="68" r="26" strokeDasharray="4 6" />
      <g stroke={accent}>
        <circle cx="249" cy="68" r="32" />
        <path d="M249 56V80M237 68H261M207 68H178L188 58M178 68L188 78" />
      </g>
    </>
  ),
  "svc-rear": (
    <>
      <path d="M58 103L73 29Q160 14 247 29L262 103Z" />
      <circle cx="160" cy="94" r="6" />
      <path d="M160 88L112 62" />
      <path stroke={accent} strokeWidth="6" d="M82 64Q144 51 203 59" />
    </>
  ),
  "svc-front": frontWipers,
  "svc-ft-clean-front": frontWipers,
  "svc-au-clean-front": frontWipers,
  "svc-op-clean-front": frontWipers,
  "svc-vw-clean-front": frontWipers,
  "svc-beam": (
    <>
      <path d="M66 45H122L146 58V78L122 91H66Q48 68 66 45ZM146 40H160V96H146ZM160 55H195V81H160M195 61H220M195 75H220" />
      <g stroke={accent}>
        <path d="M76 68H132M180 31Q206 15 235 36L237 21M235 36L217 37M180 105Q206 121 235 100L237 115M235 100L217 99" />
      </g>
    </>
  ),
  "svc-ft-room451": (
    <>
      <ellipse cx="145" cy="68" rx="92" ry="51" />
      <ellipse cx="145" cy="68" rx="80" ry="39" opacity=".5" />
      <rect x="177" y="49" width="21" height="38" rx="5" />
      <path d="M92 49Q77 68 92 87H153V49Z" strokeDasharray="4 5" />
      <path
        d="M285 68H230M247 55L230 68L247 81"
        stroke={accent}
        strokeWidth="5"
      />
    </>
  ),
  "svc-ft-room453": (
    <>
      <rect x="57" y="30" width="206" height="76" rx="36" />
      <rect x="72" y="44" width="176" height="48" rx="23" stroke={accent} />
      <path
        d="M110 46V90M210 46V90M130 57H190M130 68H190M130 79H190"
        opacity=".6"
      />
    </>
  ),
  "svc-ft-side": (
    <>
      <path d="M35 108V62Q40 41 110 38L144 12H171L160 111H142M35 108H50M50 108a45 45 0 0 1 90 0M182 16L172 111H280L286 37L198 29Z" />
      <circle cx="95" cy="107" r="20" />
      <ellipse cx="139" cy="53" rx="15" ry="8" stroke={accent} />
      <path
        d="M187 36L172 24M187 36L170 46M187 36L221 60"
        stroke={accent}
        strokeWidth="4"
      />
    </>
  ),
  "svc-repeater": (
    <>
      {/* Front wing and enlarged lens. Release direction depends on the edition. */}
      <path d="M12 108V71Q13 59 30 55L104 41L139 15H174M102 42H174M167 43L160 108H134M12 108H30M30 108a52 52 0 0 1 104 0" />
      <circle cx="82" cy="106" r="22" />
      <circle cx="82" cy="106" r="7" />
      <path d="M14 68H39L27 80H13" />
      <rect x="124" y="58" width="24" height="10" rx="5" stroke={accent} />
      <path d="M148 63L195 43" stroke={accent} strokeDasharray="4 5" />
      <circle cx="249" cy="68" r="56" opacity=".45" />
      <rect
        x="204"
        y="52"
        width="90"
        height="32"
        rx="14"
        stroke={accent}
        strokeWidth="4"
      />
      <path
        d="M218 62V74M226 59V77M234 59V77M264 59V77M272 59V77M280 62V74"
        opacity=".55"
      />
      <circle cx="249" cy="68" r="9" stroke={accent} />
      <path
        d="M249 30V42M222 35L229 44M276 35L269 44M249 94V106M222 101L229 92M276 101L269 92"
        stroke={accent}
      />
    </>
  ),
  "svc-p-side": (
    <>
      <path d="M37 107V72Q37 50 68 45L178 29H282M37 107H161A56 56 0 0 1 273 107H284" />
      <path d="M173 107A44 44 0 0 1 261 107M196 107A21 21 0 0 1 238 107" />
      <rect
        stroke={accent}
        fill={accent}
        fillOpacity=".18"
        x="85"
        y="58"
        width="69"
        height="23"
        rx="6"
      />
      <path stroke={accent} d="M101 70H138" />
    </>
  ),
  "svc-p-clean-front": (
    <>
      {screen}
      <path d="M145 105L105 83M237 105L198 83" />
      <path stroke={accent} strokeWidth="5" d="M64 83H146M157 83H239" />
    </>
  ),
  "svc-e90-fog": (
    <>
      <path d="M22 104Q24 44 55 42L185 53L182 103ZM101 31L127 114M28 75L183 80M30 90L182 93" />
      <path stroke={accent} fill={accent} fillOpacity=".3" d="M121 92L182 93L182 103L124 103Z" />
      <path stroke={accent} d="M202 81L162 98L173 87M162 98L179 100" />
      <circle cx="217" cy="71" r="18" stroke={accent} />
      <text x="217" y="78" textAnchor="middle" fill={accent} stroke="none" fontSize="21">6</text>
      <text x="265" y="39" textAnchor="middle" fill={accent} stroke="none" fontSize="19">H21W</text>
    </>
  ),
  "svc-e90-reverse": (
    <>
      <path d="M22 104Q24 44 55 42L185 53L182 103ZM101 31L127 114M28 75L183 80M30 90L182 93" />
      <path
        stroke={accent}
        fill={accent}
        fillOpacity=".18"
        d="M108 47L185 53L183 80L118 78Z"
      />
      <path stroke={accent} d="M202 50L163 63L173 51M163 63L179 67" />
      <circle cx="226" cy="42" r="18" stroke={accent} />
      <text
        x="226"
        y="49"
        textAnchor="middle"
        fill={accent}
        stroke="none"
        fontSize="21"
      >
        4
      </text>
      <path d="M259 78Q259 71 252 63A25 25 0 1 1 287 63Q280 71 280 78ZM259 78V99H280V78M259 88H280M265 105H274" />
    </>
  ),
  "svc-lamp": (
    <>
      <rect x="81" y="76" width="158" height="42" rx="5" />
      <path d="M65 47H255M131 47V31H189V47M145 31V21H175V31" />
      <path stroke={accent} d="M138 55L120 68M160 55V68M182 55L200 68" />
    </>
  ),
  "svc-due": (
    <>
      <rect x="75" y="23" width="170" height="96" rx="11" />
      <path d="M75 48H245M108 12V34M212 12V34" />
      {[97, 122, 147].map((x) => (
        <path key={x} d={`M${x} 70h10m-10 20h10`} />
      ))}
      <path stroke={accent} strokeWidth="5" d="M182 83l13 13 29-31" />
    </>
  ),
  "svc-coolant": (
    <>
      <path d="M126 27H194V42L234 59V110Q234 116 228 116H92Q86 116 86 110V59L126 42ZM120 14H200V27H120ZM97 63H116M97 99H116" />
      <path
        stroke={accent}
        strokeWidth="4"
        d="M93 81q11-9 22 0t22 0t22 0t22 0t22 0t22 0"
      />
      <path d="M160 38Q141 61 160 65Q179 61 160 38Z" stroke={accent} />
    </>
  ),
  "svc-fuse": (
    <>
      <rect x="52" y="24" width="128" height="88" rx="6" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect
          key={i}
          x={64 + (i % 4) * 28}
          y={34 + Math.floor(i / 4) * 24}
          width="19"
          height="18"
        />
      ))}
      <path d="M221 76V102H230V76M246 76V102H255V76" />
      <path
        stroke={accent}
        d="M213 37H263V76H213ZM225 68V51Q238 71 251 51V68"
      />
    </>
  ),
  "svc-oil": (
    <>
      <rect x="77" y="25" width="166" height="86" rx="16" />
      <path d="M122 44Q91 87 122 90Q153 87 122 44Z" />
      <g stroke={accent}>
        <circle cx="168" cy="55" r="8" />
        <circle cx="200" cy="81" r="8" />
        <path d="M166 90L202 46" />
      </g>
    </>
  ),
  "svc-jump": (
    <>
      <path d="M83 43H237V111H83ZM75 31H245V43H75ZM102 31V19H124V31M196 31V19H218V31" />
      <path
        stroke={accent}
        strokeWidth="5"
        d="M102 74H124M113 63V85M196 74H218"
      />
    </>
  ),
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
  if (id === "svc-high") id = "svc-beam";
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
