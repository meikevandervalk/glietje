'use strict';
// Draws a cute cat as inline SVG. The same seed always gives the same cat,
// so every measurement keeps its own cat. Works offline: no images to load.
const CAT_FURS = [
  { fur: '#f4a259', stripe: '#d9772b' }, // ginger
  { fur: '#9aa3ab', stripe: '#6f7880' }, // grey tabby
  { fur: '#3b3b3f', stripe: null },      // black
  { fur: '#f5f0e8', stripe: null },      // white
  { fur: '#c8a27a', stripe: '#8e6b4a' }, // brown tabby
  { fur: '#f5f0e8', patch: '#f4a259', patch2: '#3b3b3f' }, // calico
];
const CAT_EYES = ['#7bc96f', '#f2c14e', '#5aa9e6', '#c98b3c'];
const CAT_EXTRAS = ['none', 'bow', 'none', 'hearts', 'none', 'collar'];

function catHash(str) {
  let h = 2166136261;
  for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// mood: 'happy' (weight went down), 'neutral', or 'sleepy'
function catSvg(seed, mood = 'neutral') {
  const h = catHash(seed);
  const pick = (arr, shift) => arr[(h >>> shift) % arr.length];
  const c = pick(CAT_FURS, 0), eye = pick(CAT_EYES, 5), extra = pick(CAT_EXTRAS, 10);
  const dark = c.fur === '#3b3b3f';
  const line = dark ? '#1b1b1d' : '#5a4636';
  const inner = '#f7b6c2';

  const stripes = c.stripe ? `
    <path d="M44 22 q6 6 12 0 M42 30 q8 5 16 0" stroke="${c.stripe}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M20 52 q6 2 10 -2 M70 50 q4 4 10 2" stroke="${c.stripe}" stroke-width="3" fill="none" stroke-linecap="round"/>` : '';
  const patches = c.patch ? `
    <path d="M22 28 Q26 14 40 22 Q36 36 22 40 Z" fill="${c.patch}"/>
    <path d="M78 30 Q74 16 62 22 Q66 34 78 40 Z" fill="${c.patch2}"/>` : '';

  let eyes;
  if (mood === 'happy') {
    eyes = `<path d="M33 50 q5 -7 10 0 M57 50 q5 -7 10 0" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (mood === 'sleepy') {
    eyes = `<path d="M33 49 q5 5 10 0 M57 49 q5 5 10 0" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else {
    eyes = `
      <ellipse cx="38" cy="49" rx="5.5" ry="6.5" fill="${eye}"/><ellipse cx="62" cy="49" rx="5.5" ry="6.5" fill="${eye}"/>
      <ellipse cx="38" cy="50" rx="2.2" ry="4.5" fill="#1b1b1d"/><ellipse cx="62" cy="50" rx="2.2" ry="4.5" fill="#1b1b1d"/>
      <circle cx="40" cy="46.5" r="1.6" fill="#fff"/><circle cx="64" cy="46.5" r="1.6" fill="#fff"/>`;
  }

  let deco = '';
  if (extra === 'bow') deco = `<g transform="translate(70 20)"><path d="M0 0 L-9 -6 L-9 6 Z M0 0 L9 -6 L9 6 Z" fill="#e85d8a"/><circle r="3" fill="#c2386a"/></g>`;
  if (extra === 'collar') deco = `<path d="M30 80 Q50 88 70 80" stroke="#e05252" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="50" cy="87" r="4" fill="#f2c14e"/>`;
  if (extra === 'hearts') deco = `<path d="M84 12 c-3-4-9-1-6 3 l6 6 6-6 c3-4-3-7-6-3z" fill="#e85d8a"/><path d="M12 20 c-2-3-6-1-4 2 l4 4 4-4 c2-3-2-5-4-2z" fill="#f7b6c2"/>`;

  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="cat">
    <path d="M18 40 L22 6 L44 26 Z" fill="${c.fur}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M82 40 L78 6 L56 26 Z" fill="${c.fur}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 34 L25 15 L37 26 Z M76 34 L75 15 L63 26 Z" fill="${inner}"/>
    <ellipse cx="50" cy="55" rx="36" ry="31" fill="${c.fur}" stroke="${line}" stroke-width="2"/>
    ${patches}${stripes}
    ${eyes}
    <ellipse cx="30" cy="62" rx="5" ry="3" fill="${inner}" opacity=".7"/><ellipse cx="70" cy="62" rx="5" ry="3" fill="${inner}" opacity=".7"/>
    <path d="M47 58 h6 l-3 3.5 z" fill="${inner}" stroke="${line}" stroke-width="1"/>
    <path d="M50 61.5 v2 M50 63.5 q-4 4 -7 0 M50 63.5 q4 4 7 0" stroke="${line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M14 56 h14 M15 62 l13 -2 M86 56 h-14 M85 62 l-13 -2" stroke="${line}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
    ${deco}
  </svg>`;
}
