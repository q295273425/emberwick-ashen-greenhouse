// Hand-drawn inline SVG art: every fighter portrait and card motif is vector shapes
// authored here — no emoji, no image files, no network. Each portrait is a small
// flat-illustration scene (silhouette, rim light, glowing core) inside the avatar ring.

const svg = (inner) => `<svg class="portrait" viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;

const PORTRAITS = {
  wren: svg(`
    <defs><linearGradient id="wr-cloak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e6f6a"/><stop offset="1" stop-color="#123a3c"/></linearGradient>
    <radialGradient id="wr-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#ff8c3a" stop-opacity="0"/></radialGradient></defs>
    <circle cx="60" cy="62" r="46" fill="url(#wr-glow)" opacity=".55"/>
    <path d="M28 112 C30 84 42 70 60 70 C78 70 90 84 92 112 Z" fill="url(#wr-cloak)"/>
    <path d="M28 112 C30 84 42 70 60 70 L60 112 Z" fill="#0e2e30" opacity=".55"/>
    <circle cx="60" cy="56" r="19" fill="#f2c894"/>
    <path d="M41 52 C42 34 52 24 66 22 C58 30 56 36 58 42 C70 40 80 44 84 50 C74 56 48 58 41 52 Z" fill="#1d4e63"/>
    <path d="M37 50 C50 43 72 43 85 50 C72 55 50 55 37 50 Z" fill="#2b6a7d"/>
    <circle cx="53" cy="57" r="2.6" fill="#26303a"/><circle cx="67" cy="57" r="2.6" fill="#26303a"/>
    <path d="M54 66 Q60 70 66 66" stroke="#a85f3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="47" cy="63" r="3.4" fill="#e89a7a" opacity=".7"/><circle cx="73" cy="63" r="3.4" fill="#e89a7a" opacity=".7"/>
    <path d="M44 78 L60 92 L76 78 L72 74 L60 84 L48 74 Z" fill="#ffb45e"/>
    <g><rect x="90" y="76" width="17" height="24" rx="4" fill="#3a2410" stroke="#ffb45e" stroke-width="2"/>
    <rect x="94" y="81" width="9" height="14" rx="3" fill="#ffd27a"/>
    <path d="M98 88 C95 84 98 80 98 80 C98 80 102 84 100 88 C99 90 99 90 98 88Z" fill="#ff8c3a"/>
    <path d="M92 76 Q98 68 106 76" stroke="#ffb45e" stroke-width="2.4" fill="none"/></g>
    <circle cx="34" cy="40" r="2" fill="#ffd27a"/><circle cx="88" cy="34" r="1.6" fill="#ffd27a"/>
    <circle cx="26" cy="66" r="1.6" fill="#ffb45e"/>`),

  sprout: svg(`
    <defs><linearGradient id="sp-leaf" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7ed957"/><stop offset="1" stop-color="#2e7d46"/></linearGradient></defs>
    <ellipse cx="60" cy="106" rx="30" ry="7" fill="#000" opacity=".35"/>
    <path d="M60 104 C58 84 58 70 60 56" stroke="#3f9e57" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M60 62 C40 62 28 48 28 30 C46 30 58 42 60 62Z" fill="url(#sp-leaf)"/>
    <path d="M60 56 C62 36 74 24 92 22 C92 42 78 54 60 56Z" fill="url(#sp-leaf)"/>
    <path d="M60 62 C44 58 34 46 31 34" stroke="#1e5c33" stroke-width="2" fill="none" opacity=".6"/>
    <path d="M60 56 C70 44 80 32 89 26" stroke="#1e5c33" stroke-width="2" fill="none" opacity=".6"/>
    <path d="M40 104 L46 84 L74 84 L80 104 Z" fill="#8a4a26"/>
    <rect x="42" y="80" width="36" height="8" rx="3" fill="#a85f30"/>
    <path d="M52 96 C50 90 54 86 54 86 C54 86 58 90 56 96 C55 98 53 98 52 96Z" fill="#ffb45e"/>
    <circle cx="68" cy="94" r="2.4" fill="#ffd27a"/>
    <circle cx="54" cy="70" r="2.4" fill="#17351f"/><circle cx="66" cy="70" r="2.4" fill="#17351f"/>
    <path d="M55 76 Q60 73 65 76" stroke="#17351f" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),

  moth: svg(`
    <defs><radialGradient id="mo-wing" cx=".4" cy=".4" r=".8">
      <stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#e8862e"/><stop offset="1" stop-color="#8a3d08"/>
    </radialGradient></defs>
    <circle cx="60" cy="58" r="42" fill="#ffb45e" opacity=".16"/>
    <path d="M58 52 C34 26 12 24 10 44 C8 62 34 66 56 62Z" fill="url(#mo-wing)"/>
    <path d="M62 52 C86 26 108 24 110 44 C112 62 86 66 64 62Z" fill="url(#mo-wing)"/>
    <path d="M57 66 C38 66 24 78 30 92 C35 103 52 94 58 80Z" fill="#c96a14"/>
    <path d="M63 66 C82 66 96 78 90 92 C85 103 68 94 62 80Z" fill="#c96a14"/>
    <circle cx="32" cy="46" r="7" fill="#3a2410"/><circle cx="32" cy="46" r="3.4" fill="#ffe9b0"/>
    <circle cx="88" cy="46" r="7" fill="#3a2410"/><circle cx="88" cy="46" r="3.4" fill="#ffe9b0"/>
    <ellipse cx="60" cy="68" rx="9" ry="26" fill="#4a2c14"/>
    <path d="M53 56 Q60 60 67 56 M52 68 Q60 72 68 68 M53 80 Q60 84 67 80" stroke="#ffb45e" stroke-width="2.4" fill="none"/>
    <circle cx="60" cy="40" r="9" fill="#5c3a1a"/>
    <circle cx="56" cy="39" r="2.6" fill="#ffe9b0"/><circle cx="64" cy="39" r="2.6" fill="#ffe9b0"/>
    <path d="M55 33 C48 22 40 18 34 18 M65 33 C72 22 80 18 86 18" stroke="#ffb45e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="33" cy="18" r="3" fill="#ffd27a"/><circle cx="87" cy="18" r="3" fill="#ffd27a"/>`),

  tortoise: svg(`
    <defs><linearGradient id="to-shell" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a85f30"/><stop offset="1" stop-color="#5c2c08"/></linearGradient></defs>
    <ellipse cx="60" cy="104" rx="40" ry="7" fill="#000" opacity=".35"/>
    <path d="M18 92 C20 54 40 34 62 34 C86 34 102 56 102 92 Z" fill="url(#to-shell)"/>
    <path d="M30 88 C34 60 48 44 62 44 C78 44 90 62 92 88Z" fill="#7a3d14"/>
    <path d="M46 52 L62 44 L78 52 L82 70 L70 84 L52 84 L40 70Z" fill="#c96a14"/>
    <path d="M52 60 L62 54 L72 60 L74 72 L66 79 L56 79 L49 72Z" fill="#ffb45e"/>
    <path d="M58 70 C55 63 60 57 60 57 C60 57 66 63 63 70 C62 73 59 73 58 70Z" fill="#fff3da"/>
    <circle cx="104" cy="84" r="11" fill="#7a9e57"/>
    <circle cx="107" cy="81" r="2.4" fill="#17351f"/>
    <path d="M100 90 Q105 93 110 90" stroke="#3f6128" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <rect x="28" y="92" width="14" height="12" rx="5" fill="#5c7d3f"/>
    <rect x="78" y="92" width="14" height="12" rx="5" fill="#5c7d3f"/>
    <path d="M38 40 C36 32 40 28 38 22 M62 32 C60 24 64 20 62 14 M84 42 C82 34 86 30 84 24"
      stroke="#cfe8dd" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`),

  wisp: svg(`
    <defs><linearGradient id="wi-body" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8f4f2"/><stop offset=".7" stop-color="#9fc6c0"/><stop offset="1" stop-color="#5e8f8a"/>
    </linearGradient></defs>
    <circle cx="60" cy="56" r="44" fill="#8fd8cc" opacity=".14"/>
    <path d="M32 96 C26 60 36 28 60 26 C84 28 94 60 88 96 L76 84 L66 98 L56 84 L45 98 L38 86Z" fill="url(#wi-body)"/>
    <path d="M40 88 C36 58 44 36 58 32 C46 46 42 66 44 90Z" fill="#fff" opacity=".35"/>
    <ellipse cx="49" cy="56" rx="4.6" ry="7" fill="#173a3c"/>
    <path d="M66 50 Q74 56 66 62" stroke="#173a3c" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="60" cy="72" rx="7" ry="9" fill="#173a3c"/>
    <path d="M54 74 Q60 82 66 74 L64 82 Q60 85 56 82Z" fill="#e86a8a"/>
    <circle cx="42" cy="68" r="4" fill="#9fd8d0" opacity=".8"/><circle cx="78" cy="68" r="4" fill="#9fd8d0" opacity=".8"/>
    <circle cx="28" cy="34" r="2.4" fill="#3a3a3a" opacity=".7"/><circle cx="94" cy="44" r="3" fill="#3a3a3a" opacity=".6"/>
    <circle cx="88" cy="24" r="2" fill="#3a3a3a" opacity=".7"/>`),

  bramble: svg(`
    <defs><linearGradient id="br-fur" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a5d3a"/><stop offset="1" stop-color="#22301c"/></linearGradient></defs>
    <ellipse cx="60" cy="106" rx="38" ry="7" fill="#000" opacity=".35"/>
    <path d="M26 88 C24 62 40 48 62 48 C84 48 96 64 94 88 L86 96 L34 96Z" fill="url(#br-fur)"/>
    <path d="M30 66 L18 52 L34 56 L26 40 L42 50 L40 32 L52 46 L56 28 L64 44 L76 30 L78 48 L94 40 L88 56 L102 54 L90 66"
      stroke="#2e4423" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <circle cx="88" cy="62" r="17" fill="#3c5230"/>
    <path d="M78 50 L72 32 L88 44 M96 48 L100 30 L106 46" fill="#2e4423"/>
    <ellipse cx="102" cy="70" rx="11" ry="8" fill="#5c7d46"/>
    <circle cx="109" cy="66" r="3.6" fill="#141c10"/>
    <circle cx="90" cy="58" r="3" fill="#ffd27a"/>
    <path d="M96 76 L99 82 L103 76 L106 82 L109 75" stroke="#f3e9d2" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
    <rect x="36" y="92" width="11" height="14" rx="4" fill="#22301c"/>
    <rect x="72" y="92" width="11" height="14" rx="4" fill="#22301c"/>
    <path d="M28 78 C16 76 10 66 12 56" stroke="#2e4423" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="48" cy="66" r="3" fill="#e86a8a"/><circle cx="64" cy="58" r="2.6" fill="#e86a8a"/>`),

  orchid: svg(`
    <defs><radialGradient id="or-petal" cx=".5" cy=".35" r=".8">
      <stop offset="0" stop-color="#5c2c5e"/><stop offset="1" stop-color="#1c0f24"/></radialGradient></defs>
    <ellipse cx="60" cy="108" rx="30" ry="6" fill="#000" opacity=".35"/>
    <path d="M60 108 C58 88 58 76 60 64" stroke="#2e5c3a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M60 92 C44 92 34 82 32 68 C46 70 56 78 60 92Z" fill="#2e7d46"/>
    <path d="M60 98 C76 98 86 88 88 74 C74 76 64 84 60 98Z" fill="#256b3a"/>
    <g fill="url(#or-petal)" stroke="#b07aff" stroke-width="1.6">
      <ellipse cx="60" cy="30" rx="13" ry="22"/>
      <ellipse cx="34" cy="44" rx="12" ry="20" transform="rotate(-52 34 44)"/>
      <ellipse cx="86" cy="44" rx="12" ry="20" transform="rotate(52 86 44)"/>
      <ellipse cx="42" cy="68" rx="11" ry="18" transform="rotate(-118 42 68)"/>
      <ellipse cx="78" cy="68" rx="11" ry="18" transform="rotate(118 78 68)"/>
    </g>
    <circle cx="60" cy="52" r="15" fill="#2a1230"/>
    <circle cx="54" cy="50" r="3.4" fill="#e6c8ff"/><circle cx="66" cy="50" r="3.4" fill="#e6c8ff"/>
    <path d="M52 60 Q60 55 68 60" stroke="#e6c8ff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="52" r="4" fill="#ffb45e"/>`),

  golem: svg(`
    <defs><linearGradient id="go-clay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c97a4a"/><stop offset="1" stop-color="#7a3d1e"/></linearGradient></defs>
    <ellipse cx="60" cy="108" rx="40" ry="7" fill="#000" opacity=".4"/>
    <path d="M34 106 L38 58 L82 58 L86 106Z" fill="url(#go-clay)"/>
    <path d="M38 58 L82 58 L80 74 L40 74Z" fill="#a85f30"/>
    <rect x="42" y="22" width="36" height="34" rx="9" fill="url(#go-clay)"/>
    <path d="M42 34 L78 34" stroke="#5c2c08" stroke-width="3"/>
    <circle cx="52" cy="45" r="3.6" fill="#ffd27a"/><circle cx="68" cy="45" r="3.6" fill="#ffd27a"/>
    <rect x="52" y="50" width="16" height="4" rx="2" fill="#3a1e04"/>
    <path d="M60 84 C54 74 60 64 60 64 C60 64 68 74 64 84 C62 88 61 88 60 84Z" fill="#ffd27a"/>
    <path d="M34 62 L16 88 L28 96 L40 78Z" fill="#a85f30"/>
    <path d="M86 62 L104 88 L92 96 L80 78Z" fill="#a85f30"/>
    <circle cx="22" cy="94" r="9" fill="#8a4a26"/><circle cx="98" cy="94" r="9" fill="#8a4a26"/>
    <path d="M46 96 L52 88 L58 96 M66 100 L72 92" stroke="#5c2c08" stroke-width="2.4" fill="none"/>`),

  widow: svg(`
    <defs><radialGradient id="wd-body" cx=".42" cy=".36" r=".85">
      <stop offset="0" stop-color="#4a5a66"/><stop offset="1" stop-color="#10181e"/></radialGradient></defs>
    <g stroke="#8fd8cc" stroke-width="1.4" opacity=".5">
      <path d="M60 8 L14 34 M60 8 L106 34 M60 8 L60 40 M14 34 L60 40 L106 34 M30 22 L44 40 M90 22 L76 40"/>
    </g>
    <g stroke="#1c262e" stroke-width="5.5" fill="none" stroke-linecap="round">
      <path d="M44 62 L20 44 L10 66"/><path d="M42 74 L16 70 L8 92"/>
      <path d="M46 86 L26 96 L24 112"/><path d="M76 62 L100 44 L110 66"/>
      <path d="M78 74 L104 70 L112 92"/><path d="M74 86 L94 96 L96 112"/>
    </g>
    <ellipse cx="60" cy="76" rx="24" ry="28" fill="url(#wd-body)"/>
    <path d="M60 58 C52 68 52 80 60 92 C68 80 68 68 60 58Z" fill="#c93a4a"/>
    <circle cx="60" cy="48" r="14" fill="#232f38"/>
    <circle cx="54" cy="46" r="3.2" fill="#ff6b5e"/><circle cx="66" cy="46" r="3.2" fill="#ff6b5e"/>
    <circle cx="49" cy="52" r="2" fill="#ffb0a0"/><circle cx="71" cy="52" r="2" fill="#ffb0a0"/>
    <path d="M52 56 L55 63 L58 56 M62 56 L65 63 L68 56" stroke="#f3e9d2" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`),

  heart: svg(`
    <defs><linearGradient id="kh-rock" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5c3a2e"/><stop offset="1" stop-color="#241210"/></linearGradient>
    <radialGradient id="kh-core" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff3da"/><stop offset=".45" stop-color="#ffb45e"/><stop offset="1" stop-color="#d63a24"/>
    </radialGradient></defs>
    <circle cx="60" cy="60" r="50" fill="#ff6b3a" opacity=".18"/>
    <path d="M14 108 L38 44 L50 30 L70 30 L84 46 L106 108Z" fill="url(#kh-rock)"/>
    <path d="M38 44 L50 30 L58 44 L48 66 L36 80Z" fill="#3a241c"/>
    <path d="M84 46 L70 30 L64 48 L76 70 L90 84Z" fill="#2e1a14"/>
    <ellipse cx="60" cy="30" rx="13" ry="6" fill="#ff8c3a"/>
    <ellipse cx="60" cy="30" rx="8" ry="3.6" fill="#ffd27a"/>
    <path d="M60 96 C40 78 34 64 42 52 C49 42 60 46 60 56 C60 46 71 42 78 52 C86 64 80 78 60 96Z" fill="url(#kh-core)"/>
    <path d="M50 34 C48 52 44 60 40 72 M70 34 C72 50 78 58 82 68" stroke="#ff8c3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="24" r="2.6" fill="#ffb45e"/><circle cx="88" cy="18" r="2.2" fill="#ffb45e"/>
    <circle cx="76" cy="10" r="1.8" fill="#ffd27a"/>`),
};

export function portraitHtml(id) {
  return PORTRAITS[id] || PORTRAITS.wisp;
}

// Card art motifs, keyed by what the card does — a painted window, not an emoji.
const MOTIFS = {
  flame: `<path d="M50 12 C40 30 30 38 30 54 C30 68 39 78 50 78 C61 78 70 68 70 54 C70 40 58 32 54 20 C52 28 48 32 45 34 C46 26 48 18 50 12Z" fill="#ff8c3a"/>
    <path d="M50 38 C44 47 40 51 40 59 C40 67 44 72 50 72 C56 72 60 67 60 59 C60 50 54 46 50 38Z" fill="#ffd27a"/>`,
  blade: `<path d="M72 10 L34 62 L26 58 L62 12Z" fill="#dfe9ec"/><path d="M62 12 L72 10 L66 22Z" fill="#fff"/>
    <rect x="22" y="58" width="20" height="7" rx="3" transform="rotate(-52 32 61)" fill="#ffb45e"/>
    <path d="M28 66 L16 80" stroke="#8a4a26" stroke-width="7" stroke-linecap="round"/>`,
  shield: `<path d="M50 10 L76 20 L76 44 C76 62 64 74 50 82 C36 74 24 62 24 44 L24 20Z" fill="#9fd8e8"/>
    <path d="M50 17 L69 24 L69 44 C69 58 60 68 50 74 C40 68 31 58 31 44 L31 24Z" fill="#4a90b8"/>
    <path d="M50 24 L50 68 M36 34 L64 34" stroke="#d3ecff" stroke-width="3" opacity=".7"/>`,
  venom: `<path d="M50 12 C50 12 28 40 28 56 C28 70 38 80 50 80 C62 80 72 70 72 56 C72 40 50 12 50 12Z" fill="#7ed957"/>
    <circle cx="42" cy="58" r="5" fill="#d8ffb0" opacity=".8"/><circle cx="58" cy="66" r="3.4" fill="#d8ffb0" opacity=".7"/>
    <circle cx="56" cy="46" r="2.6" fill="#eaffd8" opacity=".8"/>`,
  heart: `<path d="M50 80 C24 60 18 44 28 32 C37 21 50 26 50 38 C50 26 63 21 72 32 C82 44 76 60 50 80Z" fill="#e84a5e"/>
    <path d="M34 36 C38 30 46 30 48 36" stroke="#ffb0ba" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  bolt: `<path d="M56 6 L26 52 L46 52 L38 86 L74 38 L52 38Z" fill="#ffd27a" stroke="#c96a14" stroke-width="2.4" stroke-linejoin="round"/>`,
  candle: `<rect x="40" y="44" width="20" height="38" rx="4" fill="#f3e9d2"/>
    <path d="M40 52 C46 58 54 58 60 52 L60 44 L40 44Z" fill="#e0cfa8"/>
    <path d="M50 14 C44 24 42 30 50 38 C58 30 56 24 50 14Z" fill="#ffb45e"/>
    <circle cx="50" cy="30" r="16" fill="#ffb45e" opacity=".25"/>`,
  thorn: `<path d="M50 84 C48 60 48 40 50 16" stroke="#3f9e57" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M50 58 L32 44 L48 44 M50 42 L68 28 L52 28 M50 72 L34 62 L48 60" fill="#2e7d46"/>`,
  eye: `<path d="M10 46 C26 24 74 24 90 46 C74 68 26 68 10 46Z" fill="#e8f4f2"/>
    <circle cx="50" cy="46" r="15" fill="#7a4a9e"/><circle cx="50" cy="46" r="7" fill="#1c0f24"/>
    <circle cx="55" cy="41" r="2.6" fill="#fff"/>`,
  star: `<path d="M50 8 L60 36 L90 38 L66 56 L74 86 L50 68 L26 86 L34 56 L10 38 L40 36Z" fill="#ffd27a" stroke="#c96a14" stroke-width="2.4" stroke-linejoin="round"/>`,
  fist: `<path d="M30 84 L30 44 C30 34 40 30 44 38 L44 30 C44 22 56 22 56 30 L56 26 C56 18 68 20 68 30 L68 52 C68 72 58 84 44 84Z" fill="#e8a06a"/>
    <path d="M44 44 L44 60 M56 42 L56 60" stroke="#b8743f" stroke-width="3"/>`,
};

export function cardArtHtml(def) {
  const fx = def.fx || {};
  let motif = 'star';
  if (fx.venom || fx.venomAll) motif = 'venom';
  else if (fx.burn || fx.burnAll || fx.ember) motif = 'flame';
  else if (fx.block || fx.ward) motif = 'shield';
  else if (fx.heal) motif = 'heart';
  else if (fx.energy) motif = 'bolt';
  else if (fx.thorns) motif = 'thorn';
  else if (fx.vuln || fx.vulnAll || fx.weak || fx.weakAll) motif = 'eye';
  else if (fx.str) motif = 'fist';
  else if (fx.dmg) motif = 'blade';
  if (def.id === 'kindle') motif = 'candle';
  return `<svg class="card-motif motif-${motif}" viewBox="0 0 100 92" aria-hidden="true">${MOTIFS[motif]}</svg>`;
}

// The greenhouse itself: arched glass panes, hanging lanterns, plant silhouettes,
// a low ember glow on the floor — drawn once behind every fight.
export function backdropHtml() {
  const panes = [];
  for (let i = 0; i < 7; i++) {
    const x = 60 + i * 180;
    panes.push(`<path d="M${x} 470 L${x} 150 Q${x + 90} 30 ${x + 180} 150 L${x + 180} 470"
      fill="none" stroke="rgba(160,230,220,.20)" stroke-width="3"/>
      <path d="M${x + 90} 62 L${x + 90} 470" stroke="rgba(160,230,220,.10)" stroke-width="2"/>`);
  }
  const lanterns = [150, 420, 700, 980, 1180].map((x, i) => `
    <g class="hang-lantern" style="animation-delay:${i * 0.7}s">
      <line x1="${x}" y1="0" x2="${x}" y2="${52 + (i % 3) * 26}" stroke="rgba(255,190,110,.4)" stroke-width="2"/>
      <rect x="${x - 9.5}" y="${52 + (i % 3) * 26}" width="19" height="25" rx="6"
        fill="rgba(58,36,16,.85)" stroke="#ffb45e" stroke-width="2"/>
      <rect x="${x - 5}" y="${59 + (i % 3) * 26}" width="10" height="15" rx="4" fill="#ffd27a" opacity=".92"/>
      <circle cx="${x}" cy="${69 + (i % 3) * 26}" r="22" fill="#ffb45e" opacity=".13"/>
    </g>`).join('');
  const leaves = [];
  for (let i = 0; i < 26; i++) {
    const x = 10 + i * 52, h = 30 + ((i * 37) % 44), lean = (i % 5 - 2) * 9;
    leaves.push(`<path d="M${x} 500 C${x + lean} ${500 - h * 0.6} ${x + lean * 2} ${500 - h} ${x + lean * 2 + 12} ${492 - h}
      C${x + lean + 16} ${500 - h * 0.55} ${x + 14} ${500 - h * 0.3} ${x + 16} 500Z"
      fill="rgba(10,38,28,${0.5 + (i % 3) * 0.15})"/>`);
  }
  return `<svg id="backdrop" viewBox="0 0 1280 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="1090" cy="104" r="34" fill="#f3e9d2" opacity=".85"/>
    <circle cx="1076" cy="96" r="30" fill="#0d3d3a" opacity=".9"/>
    ${panes.join('')}
    <path d="M0 210 Q640 120 1280 210" fill="none" stroke="rgba(160,230,220,.14)" stroke-width="3"/>
    <path d="M0 330 Q640 250 1280 330" fill="none" stroke="rgba(160,230,220,.10)" stroke-width="3"/>
    ${lanterns}
    <ellipse cx="640" cy="518" rx="620" ry="58" fill="rgba(255,110,30,.15)"/>
    ${leaves.join('')}
  </svg>`;
}
