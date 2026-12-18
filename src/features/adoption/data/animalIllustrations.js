/**
 * Generates self-contained inline SVG illustrations encoded as data URIs
 * so mock animal cards never rely on external URLs or fail with 404 errors.
 */
function buildCardIllustration({ bgTop, bgBottom, accent, silhouette }) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" role="img">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgTop}" />
          <stop offset="100%" stop-color="${bgBottom}" />
        </linearGradient>
      </defs>
      <rect width="640" height="420" fill="url(#bg)" />
      <circle cx="530" cy="84" r="68" fill="${accent}" opacity="0.16" />
      <circle cx="110" cy="340" r="88" fill="${accent}" opacity="0.12" />
      ${silhouette}
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DOG_SILHOUETTE = (coat, ear, nose = '#1E4D3B') => `
  <g transform="translate(200,72)">
    <ellipse cx="120" cy="242" rx="74" ry="52" fill="${coat}" />
    <circle cx="120" cy="130" r="70" fill="${coat}" />
    <ellipse cx="64" cy="126" rx="24" ry="50" transform="rotate(-14 64 126)" fill="${ear}" />
    <ellipse cx="176" cy="126" rx="24" ry="50" transform="rotate(14 176 126)" fill="${ear}" />
    <ellipse cx="120" cy="152" rx="36" ry="26" fill="#F8F5EE" opacity="0.92" />
    <circle cx="96" cy="116" r="7" fill="${nose}" />
    <circle cx="144" cy="116" r="7" fill="${nose}" />
    <ellipse cx="120" cy="144" rx="12" ry="9" fill="${nose}" />
    <path d="M108 160 Q120 172 132 160" stroke="${nose}" stroke-width="4" fill="none" stroke-linecap="round" />
  </g>
`;

const CAT_SILHOUETTE = (coat, innerEar, accent = '#1E4D3B') => `
  <g transform="translate(200,72)">
    <ellipse cx="120" cy="244" rx="68" ry="50" fill="${coat}" />
    <polygon points="62,118 82,42 114,96" fill="${coat}" />
    <polygon points="178,118 158,42 126,96" fill="${coat}" />
    <polygon points="72,108 85,58 106,94" fill="${innerEar}" />
    <polygon points="168,108 155,58 134,94" fill="${innerEar}" />
    <circle cx="120" cy="138" r="64" fill="${coat}" />
    <circle cx="96" cy="128" r="7" fill="${accent}" />
    <circle cx="144" cy="128" r="7" fill="${accent}" />
    <polygon points="113,146 127,146 120,155" fill="${innerEar}" />
    <path d="M56 146 L88 144 M54 158 L88 154 M184 146 L152 144 M186 158 L152 154" stroke="${accent}" stroke-width="3" stroke-linecap="round" opacity="0.55" />
  </g>
`;

const RABBIT_SILHOUETTE = (coat, innerEar) => `
  <g transform="translate(200,56)">
    <ellipse cx="120" cy="260" rx="70" ry="52" fill="${coat}" />
    <ellipse cx="76" cy="124" rx="22" ry="62" transform="rotate(-16 76 124)" fill="${coat}" />
    <ellipse cx="164" cy="124" rx="22" ry="62" transform="rotate(16 164 124)" fill="${coat}" />
    <ellipse cx="76" cy="128" rx="11" ry="44" transform="rotate(-16 76 128)" fill="${innerEar}" />
    <ellipse cx="164" cy="128" rx="11" ry="44" transform="rotate(16 164 128)" fill="${innerEar}" />
    <circle cx="120" cy="162" r="60" fill="${coat}" />
    <circle cx="98" cy="154" r="6.5" fill="#1A2820" />
    <circle cx="142" cy="154" r="6.5" fill="#1A2820" />
    <ellipse cx="120" cy="172" rx="8" ry="6" fill="#E39D5C" />
  </g>
`;

const BIRD_SILHOUETTE = (body, crest, cheek) => `
  <g transform="translate(200,68)">
    <path d="M120 42 Q144 58 134 94" stroke="${crest}" stroke-width="10" fill="none" stroke-linecap="round" />
    <path d="M112 52 Q132 66 126 94" stroke="${crest}" stroke-width="7" fill="none" stroke-linecap="round" />
    <ellipse cx="120" cy="206" rx="58" ry="82" fill="${body}" />
    <circle cx="120" cy="126" r="46" fill="#F8F5EE" />
    <circle cx="102" cy="120" r="6" fill="#1A2820" />
    <circle cx="100" cy="134" r="10" fill="${cheek}" opacity="0.8" />
    <polygon points="122,126 146,134 122,144" fill="#C98241" />
    <line x1="70" y1="286" x2="176" y2="286" stroke="#234C36" stroke-width="8" stroke-linecap="round" />
  </g>
`;

export const ANIMAL_ILLUSTRATIONS = {
  goldenDog: buildCardIllustration({
    bgTop: '#EAF2EC',
    bgBottom: '#F7F3E8',
    accent: '#DDA66C',
    silhouette: DOG_SILHOUETTE('#DDA66C', '#C98241'),
  }),
  goldenDogPark: buildCardIllustration({
    bgTop: '#F7F3E8',
    bgBottom: '#DDEBE0',
    accent: '#234C36',
    silhouette: `
      <g>
        <path d="M0 320 Q180 285 360 315 T640 300 L640 420 L0 420 Z" fill="#789B78" opacity="0.28" />
        ${DOG_SILHOUETTE('#E2B078', '#B87639')}
      </g>
    `,
  }),
  creamCat: buildCardIllustration({
    bgTop: '#F7F3E8',
    bgBottom: '#EAF2EC',
    accent: '#789B78',
    silhouette: CAT_SILHOUETTE('#E7D5BA', '#DDA66C'),
  }),
  creamCatSunlit: buildCardIllustration({
    bgTop: '#EAF2EC',
    bgBottom: '#F9EEDB',
    accent: '#E39D5C',
    silhouette: `
      <g>
        <rect x="44" y="44" width="130" height="160" rx="16" fill="#FFFFFF" opacity="0.55" />
        ${CAT_SILHOUETTE('#DFC9AA', '#C98241')}
      </g>
    `,
  }),
  hollandLop: buildCardIllustration({
    bgTop: '#EAF2EC',
    bgBottom: '#E0EBE3',
    accent: '#234C36',
    silhouette: RABBIT_SILHOUETTE('#D7C2AA', '#E39D5C'),
  }),
  cockatiel: buildCardIllustration({
    bgTop: '#F7F3E8',
    bgBottom: '#F2E7D3',
    accent: '#789B78',
    silhouette: BIRD_SILHOUETTE('#8FA992', '#E39D5C', '#DDA66C'),
  }),
  seniorDog: buildCardIllustration({
    bgTop: '#EAF2EC',
    bgBottom: '#F7F3E8',
    accent: '#789B78',
    silhouette: DOG_SILHOUETTE('#B68356', '#7A5434'),
  }),
  siameseCat: buildCardIllustration({
    bgTop: '#F2ECE1',
    bgBottom: '#EAF2EC',
    accent: '#234C36',
    silhouette: CAT_SILHOUETTE('#D9CEBE', '#8D735B'),
  }),
  beagleDog: buildCardIllustration({
    bgTop: '#EAF2EC',
    bgBottom: '#F7F3E8',
    accent: '#DDA66C',
    silhouette: DOG_SILHOUETTE('#C98241', '#5D4029'),
  }),
  tabbyCat: buildCardIllustration({
    bgTop: '#EAF2EC',
    bgBottom: '#F7F3E8',
    accent: '#DDA66C',
    silhouette: CAT_SILHOUETTE('#A6876B', '#DDA66C'),
  }),
  labMixDog: buildCardIllustration({
    bgTop: '#EAF2EC',
    bgBottom: '#F2ECE1',
    accent: '#789B78',
    silhouette: DOG_SILHOUETTE('#8C6A4A', '#543D29'),
  }),
};
