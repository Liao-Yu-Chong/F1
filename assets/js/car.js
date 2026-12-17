// 原創側視插畫。共用底盤，車漆來自 _teams.scss，預設為隊上第一位車手的號碼。
// 每次只掛載一部車，兩輪共用 SVG 定義。輪圈與胎紋一起轉，煞車卡鉗固定。
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");

const wheels = `
  <radialGradient id="rubber">
    <stop offset=".59" stop-color="#060709"/><stop offset=".68" stop-color="#232429"/>
    <stop offset=".75" stop-color="#17181c"/><stop offset=".93" stop-color="#111217"/>
    <stop offset=".98" stop-color="#25262b"/><stop offset="1" stop-color="#040508"/>
  </radialGradient>
  <linearGradient id="metal" x2=".18" y2="1">
    <stop stop-color="#c8cbd1"/><stop offset=".17" stop-color="#41424a"/>
    <stop offset=".42" stop-color="#111117"/><stop offset=".79" stop-color="#797981"/>
    <stop offset="1" stop-color="#202126"/>
  </linearGradient>
  <linearGradient id="rim" x2=".3" y2="1">
    <stop stop-color="#87888f"/><stop offset=".45" stop-color="#292a30"/>
    <stop offset=".8" stop-color="#06070a"/><stop offset="1" stop-color="#45464b"/>
  </linearGradient>
  <path id="tread" d="M-84 0a84 84 0 1 1 168 0"/>
  <g id="tire">
    <circle r="103" fill="url(#rubber)" stroke="#07080a" stroke-width="2"/>
    <g fill="none">
      <circle r="99" stroke="#505154" stroke-opacity=".35" stroke-dasharray=".6 1.8" stroke-width="3"/>
      <circle r="96" stroke="#040408"/>
      <circle r="75" stroke="#030308" stroke-width="2"/>
      <circle r="78" stroke="#343436" stroke-dasharray="1 2"/>
      <circle r="91" stroke="#ffce36" stroke-width="2.6" stroke-dasharray="167 119" transform="rotate(-52)"/>
      <circle r="85" stroke="#ffce36" stroke-width="1" stroke-dasharray="92 175" transform="rotate(-31)"/>
    </g>
    <g fill="#ffd132" font-size="16" font-style="italic" font-weight="900" text-anchor="middle">
      <text letter-spacing="1.6"><textPath href="#tread" startOffset="50%">P ZERO</textPath></text>
      <text transform="rotate(180)" letter-spacing="1.3"><textPath href="#tread" startOffset="50%">PIRELLI</textPath></text>
    </g>
    <path d="M-99 -7h6v12h-6z" fill="#d7d4bc"/><path d="M-97 -6V4m2-9v8" stroke="#111"/>
    <circle r="70" stroke="url(#metal)" stroke-width="4" fill="#08090b"/>
    <circle r="63" stroke="#2e2e33" stroke-width="3" fill="none"/>
    <circle r="48" stroke="#373738" stroke-width="8" stroke-dasharray="3 1" fill="#151619"/>
    <circle r="44" stroke="#060709" stroke-width="7" stroke-dasharray="1 2" fill="none"/>
  </g>
  <g id="spokes">
    ${repeat(12, i => `<g transform="rotate(${30*i})">
      <path d="M-3-12L-10-59L-6-64L1-23L6-64L10-60L5-14Z" fill="url(#rim)" stroke="#55565c" stroke-width=".55"/>
      <path d="M-3-23L-7-61M4-26L8-61" stroke="#07090c" stroke-width="2"/>
      <circle cy="-66" r="1" fill="#ccc"/>
    </g>`)}
    <circle r="22" fill="#080a0d" stroke="url(#metal)" stroke-width="4"/>
    <circle r="16" fill="url(#metal)" stroke="#050609" stroke-width="2"/>
    <path d="M0-13L12-6V6L0 13L-12 6V-6Z" fill="#272931" stroke="#111"/>
    <circle r="8" fill="#090b10" stroke="#919399" stroke-dasharray="1 2" stroke-width="2"/>
    <circle r="4" fill="#181a1f"/>
  </g>`;

const wheel = (x) => `
  <g transform="translate(${x} 208)">
    <use class="rotor" href="#tire"/>
    <path d="M38-40Q66-3 46 29L34 21Q43-9 28-30Z" fill="#656266"/>
    <path d="M39-33Q61-5 44 22" fill="none" stroke="#292828" stroke-width="6" stroke-dasharray="1 2"/>
    <use class="rotor" href="#spokes"/>
    <path d="M-90-48Q-40-133 51-88" opacity=".27" fill="none" stroke="#d9dee6" stroke-width="2"/>
  </g>`;

const materials = `
  <pattern id="carbon" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="skewX(-25)">
    <rect width="5" height="5" fill="#0a0b10"/>
    <path d="M0 1h2.5M2.5 3.5H5" stroke="#24252b" stroke-width="2"/>
  </pattern>
  <linearGradient id="enamel" x2=".04" y2="1">
    <stop stop-color="#fff" stop-opacity=".56"/><stop offset=".09" stop-color="#d8ebff" stop-opacity=".06"/>
    <stop offset=".26" stop-color="#fff" stop-opacity="0"/><stop offset=".52" stop-opacity=".22"/>
    <stop offset=".65" stop-opacity=".64"/><stop offset=".8" stop-opacity=".91"/>
    <stop offset=".96" stop-opacity=".54"/><stop offset="1" stop-color="#efefff" stop-opacity=".32"/>
  </linearGradient>
  <linearGradient id="hull" x2=".1" y2="1">
    <stop stop-color="var(--car-paint)"/><stop offset=".6" stop-color="var(--car-paint)"/>
    <stop offset="1" stop-color="#05060a"/>
  </linearGradient>
  <linearGradient id="shade" x2=".08" y2="1">
    <stop stop-color="#fff" stop-opacity=".45"/><stop offset=".12" stop-color="#fff" stop-opacity=".03"/>
    <stop offset=".38" stop-opacity="0"/><stop offset=".84" stop-opacity=".6"/>
    <stop offset="1" stop-opacity=".93"/>
  </linearGradient>
  <linearGradient id="glass">
    <stop stop-color="#f98011"/><stop offset=".35" stop-color="#f1fbff"/><stop offset=".54" stop-color="#4e86b8"/>
    <stop offset="1" stop-color="#090910"/>
  </linearGradient>
  <path id="cover" d="M611 145L682 106L707 50Q711 36 727 36L774 40L995 100L1042 109L1072 141L1141 163L1165 224L1040 266H590Z"/>
  <clipPath id="cowling"><use href="#cover"/></clipPath>
  <path id="pod" d="M511 190L605 154Q672 143 751 153L954 164Q1028 169 1135 211L1163 256L1110 280H613L575 253Z"/>
  <clipPath id="pod-clip"><use href="#pod"/></clipPath>`;

// 獨立的引擎蓋圖樣及側箱字樣，縮小後仍能辨認各隊。
const covers = {
  "red-bull": `<circle cx="846" cy="116" r="59" fill="var(--car-tip)"/>
    <g transform="translate(116 -2) scale(.88 .92)">
    <path fill="var(--car-stripe)" stroke="#ffcb04" stroke-width="2" d="M759 120L744 119L732 110L741 122L754 128L763 142L778 135L784 142L817 126L841 131L804 146L777 147L767 153L805 154L859 140L886 132L915 136L950 144L964 140L985 141L1007 144L990 136L970 132L936 117L917 101L898 100L874 104L852 96L834 86L808 86L791 92L782 102L763 106L753 101Z"/>
    <path d="M905 109Q940 109 953 120T1014 132L997 127" fill="none" stroke="var(--car-stripe)" stroke-width="4"/>
    <path d="M746 123L767 113L741 112L729 104L734 114Z" fill="#ffcf15"/>
    <path d="M796 104L808 93L824 91L814 96Z M765 124L773 120L770 125Z" fill="#ffd135"/></g>`,
  ferrari: `<path d="M686 89L831 42L1048 108L825 91L714 122Z" fill="white"/>
    <path d="M860 51L935 79L760 94Z" fill="#178948"/>
    <path d="M826 91Q849 85 872 91L866 125L849 138L831 125Z" fill="#fdce15" stroke="#141414" stroke-width="2"/>
    <text x="849" y="121" text-anchor="middle" font-size="26" fill="#151515">F</text>`,
  mclaren: `<path d="M685 130L789 46L1030 98L1160 167L882 110L829 120Z" fill="#14161a"/>
    <path fill="#ff8000" d="M779 95Q887 49 936 96Q874 81 837 120L862 93Z"/>`,
  mercedes: `<path fill="#111a1d" d="M760 28L1016 88L1130 161L871 124Z"/>
    <g transform="translate(854 100)" stroke="#eef5fb" stroke-width="3" fill="#eef5fb">
      <circle r="34" fill="none"/><path d="M0-30L4-2L27 16L0 4L-27 16L-4-2Z"/>
    </g>`,
  audi: `<path fill="#ff1035" d="M874 10L1150 80V185H981Z"/>
    <g transform="translate(805 100)" stroke="#17171a" fill="none" stroke-width="5">
      ${repeat(4,i=>`<circle cx="${i*31}" r="19"/>`)}
    </g>`
};
const badges = {
  "red-bull": "ORACLE", ferrari: "Ferrari", mclaren: "McLaren", mercedes: "PETRONAS",
  "aston-martin": "aramco", alpine: "BWT", williams: "WILLIAMS",
  "racing-bulls": "VISA", haas: "HAAS", audi: "Audi", cadillac: "Cadillac"
};
const rear = `
  <path d="M1047 183L1441 198L1445 237L1402 256L1324 261L1092 295Z" fill="url(#carbon)"/>
  <path d="M1272 215L1371 188L1396 83L1424 67L1406 198L1338 224Z" fill="#0b0b10" stroke="#393b42" stroke-width="2"/>
  <path d="M1279 281L1412 239L1456 239L1444 257L1410 262L1356 284L1294 296Z" fill="url(#carbon)" stroke="#2e3038" stroke-width="2"/>
  <path d="M1341 60L1464 54Q1478 53 1478 61L1473 149Q1469 175 1418 184L1383 206H1346L1355 146L1343 116Z" fill="var(--car-paint)" stroke="#11131a" stroke-width="3"/>
  <path d="M1341 60L1477 55L1476 67L1344 71ZM1355 150L1477 118Q1475 161 1437 170L1352 184Z" fill="var(--car-stripe)"/>
  <path d="M1343 77L1476 71M1351 139L1473 109M1355 147L1473 117" stroke="#0b0e12" stroke-width="5"/>
  <path d="M1351 146L1469 116M1346 62L1473 56" stroke="#fff" opacity=".58" stroke-width="2"/>
  <path d="M1352 148L1471 116Q1475 171 1414 181L1347 202Z" fill="url(#shade)"/>
  <path d="M1351 185L1453 167L1450 175L1350 199Z" fill="#0e1014"/>
  <g fill="#90929a">${repeat(4,i=>`<circle cx="${1367+i*30}" cy="${133-i*7}" r="2"/>`)}</g>
  <path d="M359 232L470 237L499 271H924L1142 235L1240 253L1110 300H509L429 286L380 271Z" fill="url(#carbon)"/>
  <path d="M359 270L478 283H1076L1132 263L1150 292L1091 302H476L391 286Z" fill="#08090d"/>
  <path d="M409 286L475 297L1100 298L1140 284" fill="none" stroke="#414247" stroke-width="3"/>
  <path d="M476 302H1087L1067 306H492Z" fill="#4e4233"/>
  <path d="M1118 128L1188 118L1195 141L1156 150L1127 147Z" fill="url(#metal)"/>
  <path d="M1098 157L1195 119L1201 131L1102 172Z" fill="#18191d"/>`;

const cockpit = `
  <path d="M720 42L732 16L727 11L729 6H772L770 17L750 19L743 42Z" fill="#0d0e12"/>
  <path d="M732 8H762V14H732Z" fill="var(--car-tip)"/>
  <path d="M719 37Q694 39 696 80L712 89L750 48Z" fill="#111215" stroke="#3e4048" stroke-width="3"/>
  <path d="M701 73L710 46L727 44L711 78Z" fill="#030303"/>
  <path d="M559 134L610 92L722 41L721 75L704 149L579 170Z" fill="#0b0d12"/>
  <path d="M600 125L599 99Q606 68 638 67Q674 67 679 107L668 131Z" fill="var(--car-tip)" stroke="#17181e" stroke-width="3"/>
  <path d="M599 105L647 72L665 78L627 111L670 98L663 121L604 127Z" fill="var(--car-stripe)"/>
  <path d="M602 89L646 96L643 108L594 105Z" fill="url(#glass)" stroke="#09090d" stroke-width="3"/>
  <path d="M556 137L552 91Q552 81 583 80L688 81L715 120" fill="none" stroke="#0b0f16" stroke-width="13"/>
  <path d="M549 130L549 90Q552 78 582 76L688 78L707 100" fill="none" stroke="#575b68" stroke-width="2"/>
  <path d="M554 82Q570 78 615 80L689 83" stroke="var(--car-paint)" stroke-width="5"/>`;

const nose = `
  <path d="M73 252L94 219L187 197L446 147L541 124L581 120L593 132L740 103L845 152L658 207L547 207L376 192L142 250Z" fill="var(--car-paint)" stroke="#151821" stroke-width="2"/>
  <path d="M73 252L94 219L187 197L386 160L290 201L185 242L115 257Z" fill="var(--car-tip)"/>
  <path d="M114 243L213 194L442 151L519 134L448 154L236 207L163 240Z" fill="var(--car-stripe)"/>
  <path d="M84 237L94 219L482 141L542 123L585 120L438 158L245 202Z" fill="url(#shade)"/>
  <path d="M380 169L547 126L704 117L766 139L645 207L444 207L362 195Z" fill="url(#enamel)"/>
  <path d="M105 218L473 147L545 126L595 124" stroke="#fff" stroke-opacity=".54" stroke-width="2" fill="none"/>
  <path d="M465 142L461 103L464 95L468 139ZM488 138L484 112L487 111L492 138Z" fill="#151721"/>
  <path d="M268 183L473 224L408 216L305 193ZM285 230L469 159L481 160L344 227Z" fill="url(#carbon)" stroke="#141519" stroke-width="3"/>
  <path d="M366 214L451 221L509 263L525 285L445 276L402 259Z" fill="url(#carbon)"/>
  <path d="M406 230L451 233L478 263L420 251ZM408 246L471 266L470 271L428 266Z" fill="#040509" stroke="#34343f" stroke-width="2"/>
  <path d="M391 274L480 283L512 293L425 287Z" fill="var(--car-stripe)"/>
  <path d="M16 286L83 264L151 224L218 220L231 254L171 275L166 296L37 299Z" fill="url(#carbon)"/>
  <path d="M16 289L74 273L159 229L214 224M14 298L166 296" fill="none" stroke="#61606a" stroke-width="3"/>
  <path d="M28 291L67 261L122 253L169 229L181 231L152 288L132 294H36Z" fill="var(--car-paint)" stroke="#141619" stroke-width="2"/>
  <path d="M27 292L166 276L153 291L133 294H28Z" fill="var(--car-stripe)"/>
  <path d="M58 268L103 256L153 246L150 251L60 275Z" fill="var(--car-tip)"/>
  <path d="M23 291L79 257L176 231L151 290L83 298Z" fill="url(#shade)"/>
  <path d="M11 295H163L188 301L146 305L15 301Z" fill="#090a0e"/>`;

export function renderCar(team) {
  const redBull = team.slug === "red-bull";
  const racingNumber = team.drivers[0].number;
  const label = badges[team.slug];
  return `<svg class="racecar" viewBox="0 0 1500 328" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
    fill="var(--car-decal)" font-family="Archivo, Arial, sans-serif" font-weight="900">
    <defs>${materials}${wheels}</defs>
    ${rear}
    <use href="#cover" fill="url(#hull)" stroke="#141519" stroke-width="2"/>
    <g clip-path="url(#cowling)">
      ${covers[team.slug] ?? `<path d="M711 126L832 25L983 85L795 118L1110 152L1003 176L788 131Z" fill="var(--car-stripe)"/>
        <path d="M725 106L798 47L898 56Z" fill="var(--car-tip)"/>`}
      <use href="#cover" fill="url(#shade)"/>
      <path d="M717 39L770 43L996 102" fill="none" stroke="#fff" stroke-opacity=".58" stroke-width="3"/>
    </g>
    <text class="racecar__number" x="1064" y="140" text-anchor="end" font-size="36" transform="skewX(-10)"
      stroke="var(--car-paint)" stroke-width="3" paint-order="stroke"
      fill="${["mercedes", "mclaren"].includes(team.slug) ? "white" : "var(--car-decal)"}">${racingNumber}</text>
    ${cockpit}${nose}
    <g font-size="14" letter-spacing=".8">
      <text x="1411" y="105" text-anchor="middle" transform="rotate(-8 1411 105)" textLength="99" lengthAdjust="spacingAndGlyphs">${redBull ? "Red Bull" : label}</text>
      <text x="438" y="176" transform="rotate(-10 438 176)" textLength="53" lengthAdjust="spacingAndGlyphs" font-size="13">${redBull ? "Mobil 1" : label}</text>
      <text x="122" y="286" fill="white" font-style="italic" font-size="11" text-anchor="middle">YC 01</text>
    </g>
    <use href="#pod" fill="url(#hull)"/>
    <g clip-path="url(#pod-clip)">
      <path d="M623 241Q906 290 1146 196L1160 221L990 271L729 291Z" fill="#050508" opacity=".64"/>
      <path d="M578 274Q796 319 1145 199L1138 217L872 293H691Z" fill="var(--car-stripe)"/>
      <path d="M616 270Q930 289 1151 197Q928 308 614 274Z" fill="var(--car-tip)"/>
      <use href="#pod" fill="url(#enamel)"/>
      <path d="M644 164Q706 147 891 177Q997 191 1030 185" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="3"/>
    </g>
    <path d="M506 181Q517 150 570 146L644 146Q597 162 602 185L631 225L578 272L509 268Z" fill="#07090e"/>
    <path d="M503 183Q507 151 553 144L667 145L639 151Q564 152 540 188L524 224L518 278L491 265Z" fill="var(--car-paint)" stroke="#12131e" stroke-width="2"/>
    <path d="M504 186Q518 139 636 149Q523 150 521 215L514 265L491 265Z" fill="url(#shade)"/>
    <path d="M486 264L518 280L630 279L600 260L573 202L548 253L530 258L529 197L515 239L513 269Z" fill="url(#carbon)"/>
    <path d="M489 270L630 279L904 281L1113 255L1125 280L1039 293L533 292Z" fill="url(#carbon)" stroke="#181920" stroke-width="2"/>
    <path d="M490 280L590 287H980L1109 272" fill="none" stroke="var(--car-stripe)" stroke-width="4"/>
    <path d="M566 143L576 112L627 119L630 126L589 124L583 148Z" fill="#14151b"/>
    <rect x="560" y="109" width="56" height="13" rx="5" fill="var(--car-paint)" stroke="#0b0c11" stroke-width="2"/>
    <path d="M565 112H612" stroke="#fff" stroke-width="2" opacity=".44"/>
    <g transform="rotate(2 813 201)">
      <text x="803" y="218" text-anchor="middle" font-size="55" font-weight="${redBull ? 500 : 900}"
        textLength="${Math.min(330, label.length * 52)}" lengthAdjust="spacingAndGlyphs">${label}</text>
    </g>
    ${redBull ? `<text x="817" y="252" font-size="33" fill="#ec1234" stroke="#fff" stroke-width="1.5" paint-order="stroke" text-anchor="middle">Red Bull</text>` : ""}
    <g fill="#ddd" font-weight="700" font-size="12" letter-spacing="1">
      <text x="552" y="195" transform="rotate(69 552 195)">F1 GRID</text>
      <text x="1064" y="231" text-anchor="middle" font-style="italic">${redBull ? "FORD" : "YC 01"}</text>
    </g>
    ${repeat(7,i=>`<path d="M${928+i*11} ${150+i*1.45}l7-13l-2 13Z" fill="#04050a" opacity=".7"/>`)}
    ${wheel(305)}${wheel(1225)}
  </svg>`;
}
