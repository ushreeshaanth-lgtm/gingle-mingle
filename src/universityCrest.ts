/**
 * Clean, crisp academic crest emblem for Bharathiar University displayed inside
 * the cream-white badge with a soft gold ring. Vector SVG keeps original colors
 * sharp on every screen density without external asset dependencies.
 */
export function getUniversityCrestSVG(): string {
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bharathiar University Crest">
      <circle cx="50" cy="50" r="46" fill="none" stroke="#8B1E32" stroke-width="2.4" />
      <circle cx="50" cy="50" r="41" fill="none" stroke="#C8962E" stroke-width="1.2" stroke-dasharray="2.5 2.5" />
      <!-- Shield body -->
      <path
        d="M27 25 H73 V50 C73 68 50 79 50 79 C50 79 27 68 27 50 Z"
        fill="#13295B"
        stroke="#C8962E"
        stroke-width="2.4"
      />
      <!-- Rising sun rays (Knowledge & Enlightenment) -->
      <circle cx="50" cy="40" r="7.5" fill="#F2C14E" />
      <g stroke="#F2C14E" stroke-width="1.8" stroke-linecap="round">
        <line x1="50" y1="28.5" x2="50" y2="30.8" />
        <line x1="39.5" y1="33" x2="41.5" y2="34.5" />
        <line x1="60.5" y1="33" x2="58.5" y2="34.5" />
        <line x1="36.5" y1="40" x2="39" y2="40" />
        <line x1="63.5" y1="40" x2="61" y2="40" />
      </g>
      <!-- Open book -->
      <path
        d="M34 51 Q42 47 50 52 Q58 47 66 51 V62 Q58 58 50 63 Q42 58 34 62 Z"
        fill="#FFF8EC"
        stroke="#C8962E"
        stroke-width="1.3"
      />
      <line x1="50" y1="52" x2="50" y2="63" stroke="#8B1E32" stroke-width="1.2" />
      <!-- Torch / flame accent at crest top -->
      <path d="M50 13 C53 17 53 20 50 22 C47 20 47 17 50 13 Z" fill="#9E1B32" />
      <!-- Laurel leaves flanking shield -->
      <path d="M23 56 C18 47 18 37 23 30" fill="none" stroke="#1E6B47" stroke-width="2.2" stroke-linecap="round" />
      <path d="M77 56 C82 47 82 37 77 30" fill="none" stroke="#1E6B47" stroke-width="2.2" stroke-linecap="round" />
      <!-- Ribbon base -->
      <path d="M31 83 Q50 88 69 83" fill="none" stroke="#8B1E32" stroke-width="3" stroke-linecap="round" />
    </svg>
  `;
}
