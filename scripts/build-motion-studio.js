#!/usr/bin/env node
/**
 * ArshiaAi — Pythonic Live-Runtime GitHub Profile Motion Studio (v3 Production)
 * Zero-dependency procedural SVG motion engine.
 *
 * Harmonized 100% with Arshia's Obsidian Dot-Matrix Studio Design System
 * (#0B0F1A / #0D1117 + #00FFCC mint-cyan, #38BDF8 sky, #A78BFA violet, #FFB84D gold, #34D399 emerald)
 * while adding full Light Mode (#FFFFFF Architectural Ice) <picture> adaptation,
 * zero JS, strict GitHub CSP compliance, and prefers-reduced-motion accessibility.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const { compileSphereOrbitKeyframes, build3DRingPath, projectIso, f2 } = require('./math3d');
const { loadStudioFonts } = require('./typography');

const FONT_MONO = "'JetBrains Mono','Fira Code','Cascadia Code','SFMono-Regular',Consolas,Menlo,monospace";
const FONT_SANS = "'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif";

const PALETTE = {
  dark: {
    mode: 'dark',
    canvas: '#0D1117',
    bg1: '#0A0F1C',
    bg2: '#101829',
    cardBg: '#0C1220',
    pillBg: '#121B2E',
    border: '#1F2A3E',
    borderHi: '#334155',
    dotGrid: '#38BDF8',
    dotOpacity: '0.11',
    text: '#F8FAFC',
    textSub: '#CBD5E1',
    muted: '#94A3B8',
    comment: '#64748B',
    kw: '#C678DD',
    mod: '#38BDF8',
    cyan: '#00FFCC',
    sky: '#38BDF8',
    violet: '#A78BFA',
    amber: '#FFB84D',
    emerald: '#34D399',
    softCyan: '#072A28',
    softSky: '#0B243A',
    softViolet: '#22163B',
    softAmber: '#2D1E08',
    softEmerald: '#06291F',
    sheenColor: '#FFFFFF',
    sheenOp: '0.075',
  },
  light: {
    mode: 'light',
    canvas: '#FFFFFF',
    bg1: '#F8FAFC',
    bg2: '#F1F5F9',
    cardBg: '#FFFFFF',
    pillBg: '#F1F5F9',
    border: '#CBD5E1',
    borderHi: '#94A3B8',
    dotGrid: '#0284C7',
    dotOpacity: '0.12',
    text: '#0F172A',
    textSub: '#1E293B',
    muted: '#475569',
    comment: '#64748B',
    kw: '#8250DF',
    mod: '#0550AE',
    cyan: '#0D9488',
    sky: '#0284C7',
    violet: '#7C3AED',
    amber: '#D97706',
    emerald: '#059669',
    softCyan: '#CCFBF1',
    softSky: '#E0F2FE',
    softViolet: '#EDE9FE',
    softAmber: '#FEF3C7',
    softEmerald: '#D1FAE5',
    sheenColor: '#0284C7',
    sheenOp: '0.065',
  },
};

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const REDUCED_MOTION_CSS = `
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`;

function writeOut(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  return Buffer.byteLength(content, 'utf8');
}

/**
 * ============================================================================
 * 1. HERO IDENTITY COMMAND DECK (920 x 204, Dark + Light)
 * Harmonized with Arshia's Obsidian Dot-Matrix Studio aesthetic.
 * ============================================================================
 */
function buildHeroIdentityPlate(fonts, mode) {
  const t = PALETTE[mode];
  const id = `hero${mode[0]}`;
  const nameVec = fonts.display.textToPathD('Arshia Seyedjalili', {
    x: 460,
    y: 84,
    fontSize: 40,
    letterSpacing: 1.5,
    align: 'center',
  });

  const stars = [
    [54, 48, 1.4, 'd0'], [96, 74, 1.0, 'd1'], [138, 42, 1.6, 'd2'], [182, 66, 1.1, 'd0'],
    [738, 66, 1.1, 'd2'], [782, 42, 1.6, 'd1'], [824, 74, 1.0, 'd0'], [866, 48, 1.4, 'd2'],
  ]
    .map(
      ([cx, cy, r, cls]) =>
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${t.cyan}" class="twinkle ${cls}"/>`
    )
    .join('');

  // 4 Empirical Proof Highlight Pills anchored cleanly across the bottom of the Hero Deck
  const proofs = [
    { icon: '★', val: '93.43%', lbl: 'INTEL VISION SOTA', acc: 'amber', x: 20 },
    { icon: '⚡', val: '0.72ms', lbl: '12D RECSYS (0.9889)', acc: 'cyan', x: 242 },
    { icon: '◆', val: '60,000', lbl: 'FX MC (+86.75% OOS)', acc: 'emerald', x: 464 },
    { icon: '✦', val: '1399 SH', lbl: '1ST PERSIAN ASR', acc: 'violet', x: 686 },
  ]
    .map((p, i) => {
      const a = t[p.acc];
      const soft = t[`soft${p.acc[0].toUpperCase()}${p.acc.slice(1)}`];
      return `
      <g transform="translate(${p.x}, 152)">
        <rect x="0" y="0" width="214" height="30" rx="8" fill="${soft}" stroke="${a}" stroke-opacity="0.48" stroke-width="1"/>
        <circle cx="14" cy="15" r="3" fill="${a}" class="pulse d${i % 3}"/>
        <text x="26" y="19" class="mono" font-size="10.4" font-weight="700" fill="${t.text}">
          <tspan fill="${a}">${esc(p.val)}</tspan> <tspan fill="${t.textSub}" font-weight="600">${esc(p.lbl)}</tspan>
        </text>
      </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 204" width="100%" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">Arshia Seyedjalili (عرشیا سیدجلیلی · پسر هوش مصنوعی ایران) — ArshiaAi · AI Engineer &amp; Researcher</title>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="920" y2="204" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg1}"/>
      <stop offset="50%" stop-color="${t.cardBg}"/>
      <stop offset="100%" stop-color="${t.bg2}"/>
    </linearGradient>
    <radialGradient id="${id}-glowL" cx="10%" cy="22%" r="42%">
      <stop offset="0%" stop-color="${t.cyan}" stop-opacity="${mode === 'dark' ? '0.14' : '0.08'}"/>
      <stop offset="100%" stop-color="${t.bg1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-glowR" cx="90%" cy="22%" r="42%">
      <stop offset="0%" stop-color="${t.amber}" stop-opacity="${mode === 'dark' ? '0.12' : '0.07'}"/>
      <stop offset="100%" stop-color="${t.bg2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-rim" x1="0" y1="0" x2="920" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.cyan}" stop-opacity="0.72"/>
      <stop offset="50%" stop-color="${t.violet}" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="${t.amber}" stop-opacity="0.72"/>
    </linearGradient>
    <linearGradient id="${id}-sweep" x1="-300" y1="0" x2="260" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.text}"/>
      <stop offset="44%" stop-color="${t.cyan}"/>
      <stop offset="50%" stop-color="${mode === 'dark' ? '#FFFFFF' : t.sky}"/>
      <stop offset="58%" stop-color="${t.amber}"/>
      <stop offset="100%" stop-color="${t.text}"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="-260 0" to="1180 0" dur="7.2s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-sheen" x1="0" y1="0" x2="200" y2="70" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.sheenColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.sheenColor}" stop-opacity="${t.sheenOp}"/>
      <stop offset="100%" stop-color="${t.sheenColor}" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="-280 0" to="1140 0" dur="9.2s" repeatCount="indefinite"/>
    </linearGradient>
    <pattern id="${id}-dots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.8" fill="${t.dotGrid}" fill-opacity="${t.dotOpacity}"/>
    </pattern>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="918" height="202" rx="14"/></clipPath>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .sans { font-family: ${FONT_SANS}; }
      .pulse { animation: hpulse 2.5s ease-in-out infinite; }
      .blink { animation: hblink 1.05s steps(1,end) infinite; }
      .twinkle { animation: htwink 3.4s ease-in-out infinite; }
      .d0 { animation-delay: 0s; }
      .d1 { animation-delay: -1.1s; }
      .d2 { animation-delay: -2.2s; }
      .ekg { stroke-dasharray: 920; stroke-dashoffset: 920; animation: hekg 5.6s linear infinite; }
      @keyframes hpulse { 0%,100%{opacity:0.42} 50%{opacity:1} }
      @keyframes hblink { 0%,49%{opacity:1} 50%,100%{opacity:0} }
      @keyframes htwink { 0%,100%{opacity:0.2} 50%{opacity:0.95} }
      @keyframes hekg { 0%{stroke-dashoffset:920;opacity:0.2} 25%{opacity:0.9} 85%{opacity:0.9} 100%{stroke-dashoffset:-920;opacity:0.2} }
      ${REDUCED_MOTION_CSS}
    </style>
  </defs>

  <rect width="920" height="204" fill="${t.canvas}"/>
  <rect x="1" y="1" width="918" height="202" rx="14" fill="url(#${id}-bg)" stroke="url(#${id}-rim)" stroke-width="1.35"/>
  <g clip-path="url(#${id}-clip)">
    <rect x="0" y="0" width="920" height="204" fill="url(#${id}-dots)"/>
    <rect x="0" y="0" width="920" height="204" fill="url(#${id}-glowL)"/>
    <rect x="0" y="0" width="920" height="204" fill="url(#${id}-glowR)"/>
    <rect x="0" y="0" width="920" height="204" fill="url(#${id}-sheen)"/>
  </g>
  ${stars}

  <!-- Top Pythonic Runtime Status Bar -->
  <circle cx="24" cy="23" r="4" fill="${t.cyan}" class="pulse"/>
  <text x="36" y="27" class="mono" font-size="10.5" font-weight="600" fill="${t.muted}">
    <tspan fill="${t.cyan}">ONLINE</tspan> // python3.12 · <tspan fill="${t.sky}">arshia_ai.kernel</tspan> · <tspan fill="${t.textSub}">Ayandeh.ai &amp; Perarin Pars</tspan>
  </text>
  <text x="898" y="27" text-anchor="end" class="mono" font-size="10.5" font-weight="600" fill="${t.muted}">
    TEHRAN · 35.6892°N 51.3890°E · <tspan fill="${t.amber}">UT MBA</tspan>
  </text>
  <line x1="18" y1="38" x2="902" y2="38" stroke="${t.border}" stroke-width="1"/>

  <!-- Specular-Swept Vector Headline -->
  <path d="${nameVec.d}" fill="url(#${id}-sweep)"/>

  <!-- Bilingual Persian Identity -->
  <text x="460" y="110" text-anchor="middle" class="sans" font-size="15" font-weight="700" fill="${t.amber}">
    عرشیا سیدجلیلی  ·  پسر هوش مصنوعی ایران
  </text>

  <!-- Live Pythonic Docstring + Blinking Cursor -->
  <text x="454" y="136" text-anchor="middle" class="mono" font-size="11.4" fill="${t.textSub}">
    <tspan fill="${t.kw}">&gt;&gt;&gt;</tspan> <tspan fill="${t.cyan}" font-weight="700">ArshiaAi</tspan> · AI Engineer &amp; Researcher · <tspan font-style="italic" fill="${t.muted}">"From Stars to Artificial Intelligence."</tspan>
  </text>
  <rect x="730" y="125" width="6.5" height="13" rx="1.5" fill="${t.cyan}" class="blink"/>

  <!-- 4 Live Proof Highlight Pills -->
  ${proofs}

  <!-- Animated Neural Telemetry Trace along bottom edge -->
  <path d="M20 194 H378 L388 188 L396 198 L405 185 L414 199 L424 191 L432 194 H900" fill="none" stroke="${t.border}" stroke-width="1.1"/>
  <path d="M20 194 H378 L388 188 L396 198 L405 185 L414 199 L424 191 L432 194 H900" fill="none" stroke="${t.cyan}" stroke-width="1.6" class="ekg"/>
</svg>`;
}

/**
 * ============================================================================
 * 2. BESPOKE CLICKABLE ANIMATED CTA GLASS PILLS (Dark + Light)
 * ============================================================================
 */
function buildCtaPill({ slug, label, sub, accentKey, icon, w = 176, h = 48 }, mode) {
  const t = PALETTE[mode];
  const id = `cta_${slug}_${mode[0]}`;
  const acc = t[accentKey];
  const soft = t[`soft${accentKey[0].toUpperCase()}${accentKey.slice(1)}`];

  let iconSvg = '';
  if (icon === 'cube') {
    iconSvg = `
      <g transform="translate(24, 24)" class="spin-soft">
        <polygon points="0,-10 9,-5 9,5 0,10 -9,5 -9,-5" fill="${soft}" stroke="${acc}" stroke-width="1.5"/>
        <polyline points="-9,-5 0,0 9,-5" fill="none" stroke="${acc}" stroke-width="1.2"/>
        <line x1="0" y1="0" x2="0" y2="10" stroke="${acc}" stroke-width="1.2"/>
      </g>`;
  } else if (icon === 'linkedin') {
    iconSvg = `
      <g transform="translate(24, 24)">
        <rect x="-10" y="-10" width="20" height="20" rx="5" fill="${soft}" stroke="${acc}" stroke-width="1.4"/>
        <text x="0" y="4.5" text-anchor="middle" class="sans" font-size="12" font-weight="800" fill="${acc}">in</text>
      </g>`;
  } else if (icon === 'star') {
    iconSvg = `
      <g transform="translate(24, 24)" class="pulse-soft">
        <circle cx="0" cy="0" r="10" fill="${soft}" stroke="${acc}" stroke-opacity="0.6" stroke-width="1.2"/>
        <path d="M0 -7 L1.9 -1.9 L7 0 L1.9 1.9 L0 7 L-1.9 1.9 L-7 0 L-1.9 -1.9 Z" fill="${acc}"/>
      </g>`;
  } else if (icon === 'chat') {
    iconSvg = `
      <g transform="translate(24, 24)">
        <rect x="-10" y="-8" width="20" height="14" rx="4" fill="${soft}" stroke="${acc}" stroke-width="1.4"/>
        <circle cx="-4" cy="-1" r="1.5" fill="${acc}" class="pulse-soft"/>
        <circle cx="0" cy="-1" r="1.5" fill="${acc}" class="pulse-soft"/>
        <circle cx="4" cy="-1" r="1.5" fill="${acc}" class="pulse-soft"/>
      </g>`;
  } else if (icon === 'mail') {
    iconSvg = `
      <g transform="translate(24, 24)">
        <rect x="-10" y="-7.5" width="20" height="15" rx="3.5" fill="${soft}" stroke="${acc}" stroke-width="1.4"/>
        <polyline points="-9,-6 0,1.5 9,-6" fill="none" stroke="${acc}" stroke-width="1.4"/>
      </g>`;
  } else if (icon === 'globe') {
    iconSvg = `
      <g transform="translate(24, 24)">
        <circle cx="0" cy="0" r="9.5" fill="${soft}" stroke="${acc}" stroke-width="1.4"/>
        <ellipse cx="0" cy="0" rx="4.5" ry="9.5" fill="none" stroke="${acc}" stroke-width="1.1"/>
        <line x1="-9.5" y1="0" x2="9.5" y2="0" stroke="${acc}" stroke-width="1.1"/>
      </g>`;
  } else {
    iconSvg = `
      <g transform="translate(24, 24)">
        <circle cx="0" cy="0" r="9.5" fill="${soft}" stroke="${acc}" stroke-width="1.4"/>
        <text x="0" y="3.8" text-anchor="middle" class="mono" font-size="9.5" font-weight="700" fill="${acc}">&lt;/&gt;</text>
      </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">${esc(label)} — ${esc(sub)}</title>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="${w}" y2="${h}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.pillBg}"/>
    </linearGradient>
    <linearGradient id="${id}-glint" x1="0" y1="0" x2="60" y2="24" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${acc}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${acc}" stop-opacity="${mode === 'dark' ? '0.18' : '0.14'}"/>
      <stop offset="100%" stop-color="${acc}" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="-90 0" to="${w + 90} 0" dur="5.8s" repeatCount="indefinite"/>
    </linearGradient>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="11"/></clipPath>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .sans { font-family: ${FONT_SANS}; }
      .pulse-soft { animation: psoft 2.6s ease-in-out infinite; }
      .spin-soft { animation: floaty 4.2s ease-in-out infinite; }
      @keyframes psoft { 0%,100%{opacity:0.55} 50%{opacity:1} }
      @keyframes floaty { 0%,100%{transform:translate(24px,24px)} 50%{transform:translate(24px,22px)} }
      ${REDUCED_MOTION_CSS}
    </style>
  </defs>
  <rect width="${w}" height="${h}" fill="${t.canvas}"/>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="11" fill="url(#${id}-bg)" stroke="${acc}" stroke-opacity="0.58" stroke-width="1.2"/>
  <g clip-path="url(#${id}-clip)">
    <rect x="0" y="0" width="${w}" height="${h}" fill="url(#${id}-glint)"/>
  </g>
  ${iconSvg}
  <text x="44" y="21" class="mono" font-size="11" font-weight="700" fill="${t.text}">${esc(label)}</text>
  <text x="44" y="36" class="mono" font-size="9.5" font-weight="600" fill="${acc}">${esc(sub)}</text>
</svg>`;
}

/**
 * ============================================================================
 * 3. CLICKABLE ANIMATED FLAGSHIP PROJECT SPOTLIGHT TITLE BARS (920 x 58)
 * Frames Ayandeh.ai, Sahifeh Borhan, and SynapseVec right above their live WebPs!
 * ============================================================================
 */
function buildProjectSpotlightBar({ slug, tag, title, persianSub, rightStat, accKey }, mode) {
  const t = PALETTE[mode];
  const id = `spot_${slug}_${mode[0]}`;
  const acc = t[accKey];
  const soft = t[`soft${accKey[0].toUpperCase()}${accKey.slice(1)}`];

  const tagW = Math.max(96, Math.round(tag.length * 6.8 + 24));
  const titleX = 16 + tagW + 14;
  const statW = Math.max(150, Math.round(rightStat.length * 6.7 + 34));
  const statX = 904 - statW;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 58" width="100%" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">${esc(title)} — ${esc(rightStat)}</title>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="920" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg2}"/>
    </linearGradient>
    <linearGradient id="${id}-sheen" x1="0" y1="0" x2="180" y2="45" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${acc}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${acc}" stop-opacity="${mode === 'dark' ? '0.13' : '0.09'}"/>
      <stop offset="100%" stop-color="${acc}" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="-220 0" to="1120 0" dur="7.4s" repeatCount="indefinite"/>
    </linearGradient>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="918" height="56" rx="12"/></clipPath>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .sans { font-family: ${FONT_SANS}; }
      .pl { animation: sppl 2.4s ease-in-out infinite; }
      @keyframes sppl { 0%,100%{opacity:0.42} 50%{opacity:1} }
      ${REDUCED_MOTION_CSS}
    </style>
  </defs>
  <rect width="920" height="58" fill="${t.canvas}"/>
  <rect x="1" y="1" width="918" height="56" rx="12" fill="url(#${id}-bg)" stroke="${acc}" stroke-opacity="0.48" stroke-width="1.2"/>
  <g clip-path="url(#${id}-clip)">
    <rect x="0" y="0" width="920" height="58" fill="url(#${id}-sheen)"/>
  </g>

  <!-- Left Category Tag -->
  <rect x="14" y="15" width="${tagW}" height="28" rx="8" fill="${soft}" stroke="${acc}" stroke-opacity="0.55" stroke-width="1"/>
  <circle cx="25" cy="29" r="3" fill="${acc}" class="pl"/>
  <text x="${f2(14 + tagW / 2 + 5)}" y="33" text-anchor="middle" class="mono" font-size="10.2" font-weight="700" fill="${acc}">${esc(tag)}</text>

  <!-- Project Title + Optional Persian Subtitle -->
  <text x="${titleX}" y="${persianSub ? '27' : '34'}" class="sans" font-size="16" font-weight="700" fill="${t.text}">${esc(title)}</text>
  ${persianSub ? `<text x="${titleX}" y="45" class="sans" font-size="11.5" font-weight="600" fill="${t.muted}">${esc(persianSub)}</text>` : ''}

  <!-- Right Live Proof / CTA Badge -->
  <rect x="${statX}" y="14" width="${statW}" height="30" rx="15" fill="${soft}" stroke="${acc}" stroke-opacity="0.7" stroke-width="1.1"/>
  <text x="${f2(statX + statW / 2)}" y="33" text-anchor="middle" class="mono" font-size="10.5" font-weight="700" fill="${acc}">${esc(rightStat)}</text>
</svg>`;
}

/**
 * ============================================================================
 * 4. ALL 12 LIVING PYTHONIC EXECUTION CELL HEADERS (920 x 66, Dark + Light)
 * ============================================================================
 */
function renderHeaderMicroGlyph(kind, acc, sec, t) {
  const gx = 746;
  const gy = 33;
  switch (kind) {
    case 'ekg':
      return `<g transform="translate(${gx},${gy})">
        <path d="M-24 0 H-12 L-7 -9 L-2 8 L4 -11 L9 5 L14 0 H24" fill="none" stroke="${acc}" stroke-opacity="0.28" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-24 0 H-12 L-7 -9 L-2 8 L4 -11 L9 5 L14 0 H24" fill="none" stroke="${acc}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="dash-slide"/>
      </g>`;
    case 'cube':
      return `<g transform="translate(${gx},${gy})">
        <polygon points="0,-13 11,-6.5 11,6.5 0,13 -11,6.5 -11,-6.5" fill="none" stroke="${acc}" stroke-width="1.5"/>
        <polyline points="-11,-6.5 0,0 11,-6.5" fill="none" stroke="${sec}" stroke-width="1.2"/>
        <line x1="0" y1="0" x2="0" y2="13" stroke="${sec}" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="2.4" fill="${acc}" class="led-pulse"/>
      </g>`;
    case 'os':
      return `<g transform="translate(${gx},${gy})">
        <rect x="-11" y="-11" width="9" height="9" rx="2" fill="${acc}" fill-opacity="0.88" class="led-pulse"/>
        <rect x="2" y="-11" width="9" height="9" rx="2" fill="${sec}" fill-opacity="0.45"/>
        <rect x="-11" y="2" width="9" height="9" rx="2" fill="${sec}" fill-opacity="0.45"/>
        <rect x="2" y="2" width="9" height="9" rx="2" fill="${acc}" fill-opacity="0.72" class="led-pulse"/>
      </g>`;
    case 'heptagram': {
      const pts = [];
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i / 7) * Math.PI * 2;
        pts.push([f2(Math.cos(a) * 12), f2(Math.sin(a) * 12)]);
      }
      const lines = pts.map((p, i) => `<line x1="${p[0]}" y1="${p[1]}" x2="${pts[(i + 2) % 7][0]}" y2="${pts[(i + 2) % 7][1]}" stroke="${acc}" stroke-width="1.15" stroke-opacity="0.88"/>`).join('');
      return `<g transform="translate(${gx},${gy})"><g class="spin-slow">${lines}</g><circle cx="0" cy="0" r="2.6" fill="${sec}"/></g>`;
    }
    case 'bars':
      return `<g transform="translate(${gx},${gy})">
        <rect x="-14" y="-3" width="4" height="14" rx="2" fill="${acc}" class="bar-a"/>
        <rect x="-6" y="-11" width="4" height="22" rx="2" fill="${sec}" class="bar-b"/>
        <rect x="2" y="-6" width="4" height="17" rx="2" fill="${acc}" class="bar-c"/>
        <rect x="10" y="-13" width="4" height="24" rx="2" fill="${sec}" class="bar-a"/>
      </g>`;
    case 'crown':
      return `<g transform="translate(${gx},${gy})">
        <path d="M-13 7 L-11 -6 L-4 0 L0 -10 L4 0 L11 -6 L13 7 Z" fill="${acc}" fill-opacity="0.25" stroke="${acc}" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="0" cy="-11" r="2.3" fill="${sec}" class="led-pulse"/>
      </g>`;
    case 'ledger':
      return `<g transform="translate(${gx},${gy})">
        <rect x="-14" y="-9" width="28" height="3.5" rx="1.7" fill="${acc}"/>
        <rect x="-14" y="-2" width="21" height="3.5" rx="1.7" fill="${sec}" class="led-pulse"/>
        <rect x="-14" y="5" width="25" height="3.5" rx="1.7" fill="${acc}" fill-opacity="0.7"/>
      </g>`;
    case 'neural':
      return `<g transform="translate(${gx},${gy})">
        <line x1="-13" y1="-7" x2="0" y2="0" stroke="${acc}" stroke-opacity="0.55" stroke-width="1.1"/>
        <line x1="-13" y1="7" x2="0" y2="0" stroke="${acc}" stroke-opacity="0.55" stroke-width="1.1"/>
        <line x1="0" y1="0" x2="13" y2="-6" stroke="${sec}" stroke-opacity="0.65" stroke-width="1.1"/>
        <line x1="0" y1="0" x2="13" y2="6" stroke="${sec}" stroke-opacity="0.65" stroke-width="1.1"/>
        <circle cx="-13" cy="-7" r="2.5" fill="${acc}"/>
        <circle cx="-13" cy="7" r="2.5" fill="${acc}"/>
        <circle cx="0" cy="0" r="3.4" fill="${sec}" class="led-pulse"/>
        <circle cx="13" cy="-6" r="2.5" fill="${acc}"/>
        <circle cx="13" cy="6" r="2.5" fill="${acc}"/>
      </g>`;
    case 'voxel': {
      const p0 = projectIso(0, 10, 0, { ox: 0, oy: 6 });
      const p1 = projectIso(10, 10, 0, { ox: 0, oy: 6 });
      const p2 = projectIso(10, 10, 10, { ox: 0, oy: 6 });
      const p3 = projectIso(0, 10, 10, { ox: 0, oy: 6 });
      const b1 = projectIso(10, 0, 0, { ox: 0, oy: 6 });
      const b2 = projectIso(10, 0, 10, { ox: 0, oy: 6 });
      const b3 = projectIso(0, 0, 10, { ox: 0, oy: 6 });
      return `<g transform="translate(${gx},${gy})">
        <polygon points="${p0.x},${p0.y} ${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}" fill="${acc}" fill-opacity="0.35" stroke="${acc}" stroke-width="1.2"/>
        <polygon points="${p3.x},${p3.y} ${p2.x},${p2.y} ${b2.x},${b2.y} ${b3.x},${b3.y}" fill="${sec}" fill-opacity="0.22" stroke="${acc}" stroke-width="1.2"/>
        <polygon points="${p1.x},${p1.y} ${p2.x},${p2.y} ${b2.x},${b2.y} ${b1.x},${b1.y}" fill="none" stroke="${acc}" stroke-width="1.2"/>
      </g>`;
    }
    case 'atom':
      return `<g transform="translate(${gx},${gy})">
        <ellipse cx="0" cy="0" rx="14" ry="5.5" transform="rotate(28)" fill="none" stroke="${acc}" stroke-width="1.2"/>
        <ellipse cx="0" cy="0" rx="14" ry="5.5" transform="rotate(-28)" fill="none" stroke="${sec}" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="3" fill="${acc}" class="led-pulse"/>
      </g>`;
    case 'snake':
      return `<g transform="translate(${gx},${gy})">
        <rect x="-18" y="-3.5" width="6" height="6" rx="1.5" fill="${acc}" fill-opacity="0.28"/>
        <rect x="-9" y="-3.5" width="6" height="6" rx="1.5" fill="${acc}" fill-opacity="0.52"/>
        <rect x="0" y="-3.5" width="6" height="6" rx="1.5" fill="${acc}" fill-opacity="0.78" class="led-pulse"/>
        <rect x="9" y="-3.5" width="6" height="6" rx="1.5" fill="${sec}" class="led-pulse"/>
      </g>`;
    case 'rings':
    default:
      return `<g transform="translate(${gx},${gy})">
        <circle cx="-5" cy="0" r="8" fill="none" stroke="${acc}" stroke-width="1.5"/>
        <circle cx="5" cy="0" r="8" fill="none" stroke="${sec}" stroke-width="1.5"/>
        <circle cx="0" cy="0" r="2.2" fill="${t.text}" class="led-pulse"/>
      </g>`;
  }
}

const PYTHON_HEADERS = [
  { file: '01-identity', cell: '01', comment: '# 01 · IDENTITY', accent1: 'cyan', accent2: 'sky', glyph: 'ekg',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai '], ['kw', 'import '], ['cyan', 'identity '], ['kw', 'as '], ['amber', 'iran_ai_boy']] },
  { file: '02-resume-game', cell: '02', comment: '# 02 · 3D WORLD', accent1: 'cyan', accent2: 'violet', glyph: 'cube',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.world '], ['kw', 'import '], ['cyan', 'interactive_3d_resume']] },
  { file: '03-company', cell: '03', comment: '# 03 · COMPANY', accent1: 'amber', accent2: 'cyan', glyph: 'os',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.company '], ['kw', 'import '], ['amber', 'AyandehAI '], ['kw', 'as '], ['cyan', 'co_founder']] },
  { file: '03b-pride-meaning', cell: '04', comment: '# 04 · HERITAGE', accent1: 'amber', accent2: 'emerald', glyph: 'heptagram',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.heritage '], ['kw', 'import '], ['amber', 'SahifehBorhan '], ['kw', 'as '], ['emerald', 'soul']] },
  { file: '03-flagship', cell: '05', comment: '# 05 · FLAGSHIP', accent1: 'cyan', accent2: 'emerald', glyph: 'bars',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.flagship '], ['kw', 'import '], ['cyan', 'SynapseVec'], ['muted', ', '], ['emerald', 'TerminlTrader'], ['muted', ', '], ['amber', 'JsonicTrader']] },
  { file: '04-world-records', cell: '06', comment: '# 06 · RECORDS', accent1: 'amber', accent2: 'cyan', glyph: 'crown',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.records '], ['kw', 'import '], ['amber', 'SkinVec'], ['muted', ', '], ['cyan', 'CAMX'], ['muted', ', '], ['sky', 'Negareh']] },
  { file: '04c-career-sota', cell: '07', comment: '# 07 · KERNEL', accent1: 'violet', accent2: 'cyan', glyph: 'ledger',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.profile '], ['kw', 'import '], ['sky', 'Education'], ['muted', ', '], ['emerald', 'Career'], ['muted', ', '], ['amber', 'MasterSOTALedger']] },
  { file: '04-research', cell: '08', comment: '# 08 · RESEARCH', accent1: 'violet', accent2: 'sky', glyph: 'neural',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.research '], ['kw', 'import '], ['amber', 'CAMX'], ['muted', ', '], ['cyan', 'SahifehBorhan'], ['muted', ', '], ['violet', 'XAI']] },
  { file: '04b-dev-fun', cell: '09', comment: '# 09 · PLAYGROUND', accent1: 'emerald', accent2: 'sky', glyph: 'voxel',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.playground '], ['kw', 'import '], ['emerald', 'ModCraft '], ['kw', 'as '], ['sky', 'dev_fun']] },
  { file: '05-stack', cell: '10', comment: '# 10 · STACK', accent1: 'sky', accent2: 'cyan', glyph: 'atom',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.stack '], ['kw', 'import '], ['cyan', 'python'], ['muted', ', '], ['sky', 'linux'], ['muted', ', '], ['violet', 'docker'], ['muted', ', '], ['emerald', 'vscode'], ['muted', ', '], ['amber', 'nextjs']] },
  { file: '06-activity', cell: '11', comment: '# 11 · TELEMETRY', accent1: 'emerald', accent2: 'cyan', glyph: 'snake',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.telemetry '], ['kw', 'import '], ['emerald', 'contribution_snake'], ['muted', ', '], ['sky', 'analytics']] },
  { file: '07-contributors', cell: '12', comment: '# 12 · CREDITS', accent1: 'cyan', accent2: 'amber', glyph: 'rings',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.credits '], ['kw', 'import '], ['cyan', 'mEYSAmFzT '], ['kw', 'as '], ['amber', 'design_partner']] },
  // Proposal 2 — Sequential 9-Chapter Bento Watchtower Grid Headers (In[01]..In[09])
  { file: 'bento-01-worlds', cell: '01', comment: '# 01 · WORLDS & OS', accent1: 'cyan', accent2: 'amber', glyph: 'cube',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.worlds '], ['kw', 'import '], ['cyan', 'Resume3D'], ['muted', ', '], ['amber', 'AyandehAI']] },
  { file: 'bento-02-heritage', cell: '02', comment: '# 02 · HERITAGE', accent1: 'amber', accent2: 'emerald', glyph: 'heptagram',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.heritage '], ['kw', 'import '], ['amber', 'SahifehBorhan'], ['muted', ', '], ['sky', 'Negareh']] },
  { file: 'bento-03-flagship', cell: '03', comment: '# 03 · FLAGSHIP', accent1: 'cyan', accent2: 'emerald', glyph: 'bars',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.flagship '], ['kw', 'import '], ['cyan', 'SynapseVec'], ['muted', ', '], ['emerald', 'TerminlTrader'], ['muted', ', '], ['amber', 'JsonicTrader']] },
  { file: 'bento-04-records', cell: '04', comment: '# 04 · RECORDS', accent1: 'amber', accent2: 'emerald', glyph: 'crown',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.records '], ['kw', 'import '], ['amber', 'SkinVec'], ['muted', ', '], ['cyan', 'CAMX'], ['muted', ', '], ['emerald', 'ModCraft']] },
  { file: 'bento-05-identity', cell: '05', comment: '# 05 · IDENTITY', accent1: 'cyan', accent2: 'sky', glyph: 'ekg',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai '], ['kw', 'import '], ['cyan', 'identity '], ['kw', 'as '], ['amber', 'iran_ai_boy']] },
  { file: 'bento-06-kernel', cell: '06', comment: '# 06 · KERNEL', accent1: 'violet', accent2: 'cyan', glyph: 'ledger',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.profile '], ['kw', 'import '], ['sky', 'Education'], ['muted', ', '], ['emerald', 'Career'], ['muted', ', '], ['amber', 'MasterSOTALedger']] },
  { file: 'bento-07-stack', cell: '07', comment: '# 07 · STACK', accent1: 'sky', accent2: 'cyan', glyph: 'atom',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.stack '], ['kw', 'import '], ['cyan', 'python'], ['muted', ', '], ['sky', 'linux'], ['muted', ', '], ['violet', 'docker'], ['muted', ', '], ['emerald', 'vscode'], ['muted', ', '], ['amber', 'nextjs']] },
  { file: 'bento-08-telemetry', cell: '08', comment: '# 08 · TELEMETRY', accent1: 'emerald', accent2: 'cyan', glyph: 'snake',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.telemetry '], ['kw', 'import '], ['emerald', 'contribution_snake'], ['muted', ', '], ['sky', 'analytics']] },
  { file: 'bento-09-credits', cell: '09', comment: '# 09 · CREDITS', accent1: 'cyan', accent2: 'amber', glyph: 'rings',
    tokens: [['kw', 'from '], ['mod', 'arshia_ai.credits '], ['kw', 'import '], ['cyan', 'mEYSAmFzT '], ['kw', 'as '], ['amber', 'design_partner']] },
];

function buildPythonHeader(h, mode) {
  const t = PALETTE[mode];
  const id = `hdr_${h.cell}_${mode[0]}`;
  const acc1 = t[h.accent1];
  const acc2 = t[h.accent2];
  const W = 920;
  const H = 66;

  const fullCodeStr = h.tokens.map((x) => x[1]).join('');
  const fontSize = fullCodeStr.length > 68 ? 13.3 : 14.5;
  const tspans = h.tokens
    .map(([colorKey, txt]) => `<tspan fill="${t[colorKey] || t.text}">${esc(txt)}</tspan>`)
    .join('');

  const codeStartX = 96;
  const cursorX = Math.min(706, Math.round(codeStartX + fullCodeStr.length * fontSize * 0.605 + 5));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">${esc(fullCodeStr)} ${esc(h.comment)}</title>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="${W}" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg2}"/>
    </linearGradient>
    <linearGradient id="${id}-bar" x1="0" y1="0" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${acc1}"/>
      <stop offset="100%" stop-color="${acc2}"/>
    </linearGradient>
    <linearGradient id="${id}-sheen" x1="0" y1="0" x2="180" y2="50" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.sheenColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.sheenColor}" stop-opacity="${t.sheenOp}"/>
      <stop offset="100%" stop-color="${t.sheenColor}" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="-240 0" to="1120 0" dur="8.2s" repeatCount="indefinite"/>
    </linearGradient>
    <pattern id="${id}-dots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.85" fill="${t.dotGrid}" fill-opacity="${t.dotOpacity}"/>
    </pattern>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 4}" rx="12"/></clipPath>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .led-pulse { animation: lp 2.4s ease-in-out infinite; }
      .cursor-blink { animation: cb 1.1s steps(1,end) infinite; }
      .spin-slow { animation: sp 18s linear infinite; transform-origin: 0 0; }
      .dash-slide { stroke-dasharray: 80; stroke-dashoffset: 80; animation: ds 3.6s linear infinite; }
      .bar-a { animation: ba 2.2s ease-in-out infinite; }
      .bar-b { animation: ba 2.2s ease-in-out -0.7s infinite; }
      .bar-c { animation: ba 2.2s ease-in-out -1.4s infinite; }
      @keyframes lp { 0%,100%{opacity:0.42} 50%{opacity:1} }
      @keyframes cb { 0%,49%{opacity:1} 50%,100%{opacity:0} }
      @keyframes sp { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      @keyframes ds { 0%{stroke-dashoffset:80} 100%{stroke-dashoffset:-80} }
      @keyframes ba { 0%,100%{opacity:0.45} 50%{opacity:1} }
      ${REDUCED_MOTION_CSS}
    </style>
  </defs>

  <rect width="${W}" height="${H}" fill="${t.canvas}"/>
  <rect x="1" y="1" width="${W - 2}" height="${H - 4}" rx="12" fill="url(#${id}-bg)" stroke="${t.border}" stroke-width="1.2"/>
  <g clip-path="url(#${id}-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}-dots)"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}-sheen)"/>
  </g>

  <!-- Left Animated Execution Accent Rail -->
  <rect x="3" y="10" width="4" height="44" rx="2" fill="url(#${id}-bar)"/>
  <circle cx="5" cy="14" r="2.6" fill="${mode === 'dark' ? '#FFFFFF' : acc1}">
    <animate attributeName="cy" values="14;50;14" dur="4.2s" repeatCount="indefinite"/>
  </circle>

  <!-- Python Runtime Execution Cell Gutter: In[XX] -->
  <rect x="18" y="18" width="66" height="28" rx="7" fill="${t.pillBg}" stroke="${acc1}" stroke-opacity="0.45" stroke-width="1"/>
  <circle cx="28" cy="32" r="2.8" fill="${acc1}" class="led-pulse"/>
  <text x="36" y="36" class="mono" font-size="10.5" font-weight="700" fill="${t.muted}">In[<tspan fill="${acc1}">${h.cell}</tspan>]</text>

  <!-- Exact Preserved Python Import Statement + Blinking IDE Cursor -->
  <text x="${codeStartX}" y="37" class="mono" font-size="${fontSize}" font-weight="600" letter-spacing="0.1">${tspans}</text>
  <rect x="${cursorX}" y="24" width="6.5" height="16" rx="1.5" fill="${acc1}" class="cursor-blink"/>

  <!-- Bespoke Chapter Micro-Animation Glyph -->
  ${renderHeaderMicroGlyph(h.glyph, acc1, acc2, t)}

  <!-- Right Chapter Comment Tag -->
  <text x="900" y="36" text-anchor="end" class="mono" font-size="11.5" font-weight="600" fill="${t.comment}">${esc(h.comment)}</text>
</svg>`;
}

/**
 * ============================================================================
 * 5. BESPOKE ANIMATED TELEMETRY STRIPS (Dark + Light)
 * ============================================================================
 */
function buildTelemetryStrip({ slug, w = 920, h = 42, items }, mode) {
  const t = PALETTE[mode];
  const id = `stp_${slug}_${mode[0]}`;
  const count = items.length;
  const pad = 10;
  const gap = 8;
  const cellW = (w - pad * 2 - gap * (count - 1)) / count;

  const pills = items
    .map((it, idx) => {
      const x = f2(pad + idx * (cellW + gap));
      const acc = t[it.acc];
      const soft = t[`soft${it.acc[0].toUpperCase()}${it.acc.slice(1)}`];
      const fs = w < 500 ? '9.6' : count >= 6 ? '9.8' : '10.6';
      return `
      <g transform="translate(${x}, 6)">
        <rect x="0" y="0" width="${f2(cellW)}" height="${h - 12}" rx="8" fill="${soft}" stroke="${acc}" stroke-opacity="0.52" stroke-width="1"/>
        <circle cx="12" cy="${f2((h - 12) / 2)}" r="2.8" fill="${acc}" class="spulse sp${idx % 6}"/>
        <text x="${f2(cellW / 2 + 5)}" y="${f2((h - 12) / 2 + 3.6)}" text-anchor="middle" class="mono" font-size="${fs}" font-weight="700" fill="${t.text}">
          <tspan fill="${acc}">${esc(it.k)}</tspan>${it.v ? ' ' + esc(it.v) : ''}
        </text>
      </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">${esc(items.map((x) => `${x.k} ${x.v || ''}`.trim()).join(' · '))}</title>
  <defs>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .spulse { animation: stpP 2.8s ease-in-out infinite; }
      .sp0 { animation-delay: 0s; } .sp1 { animation-delay: -0.45s; } .sp2 { animation-delay: -0.9s; }
      .sp3 { animation-delay: -1.35s; } .sp4 { animation-delay: -1.8s; } .sp5 { animation-delay: -2.25s; }
      @keyframes stpP { 0%,100%{opacity:0.4} 50%{opacity:1} }
      ${REDUCED_MOTION_CSS}
    </style>
  </defs>
  <rect width="${w}" height="${h}" fill="${t.canvas}"/>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="11" fill="${t.bg1}" stroke="${t.border}" stroke-width="1"/>
  ${pills}
</svg>`;
}

/**
 * ============================================================================
 * 6. COMPACT 3D GOLDEN-ANGLE TECH ORBIT RIBBON (920 x 248)
 * ============================================================================
 */
function buildStackOrbitRibbon(mode) {
  const t = PALETTE[mode];
  const id = `stk_${mode[0]}`;
  const W = 920;
  const H = 248;
  const cx = 460;
  const cy = 130;

  const skills = [
    { label: 'Python 3.12', acc: 'cyan' },
    { label: 'PyTorch', acc: 'amber' },
    { label: 'OpenCV · XAI', acc: 'violet' },
    { label: 'TypeScript 5.7', acc: 'sky' },
    { label: 'Next.js 15', acc: 'cyan' },
    { label: 'Kotlin · Android', acc: 'emerald' },
    { label: 'C++17 Quant', acc: 'sky' },
    { label: 'FastAPI', acc: 'emerald' },
    { label: 'Three.js WebGL', acc: 'cyan' },
    { label: 'Ollama · vLLM', acc: 'amber' },
    { label: 'Docker · Linux', acc: 'sky' },
    { label: '12D RecSys DPP', acc: 'violet' },
  ];

  const { cssRules, initialPositions } = compileSphereOrbitKeyframes({
    count: skills.length,
    cx,
    cy,
    radiusX: 335,
    radiusY: 72,
    radiusZ: 240,
    focal: 680,
    tiltXDeg: 14,
    tiltZDeg: -4,
    steps: 24,
    keyframePrefix: `${id}O`,
  });

  const animCss = skills.map((_, i) => `.${id}-n${i}{animation:${id}O${i} 24s linear infinite;}`).join('');
  const ring1 = build3DRingPath({ cx, cy, radius: 330, rx: 76, ry: 0, rz: -4, focal: 680, segments: 56 });
  const ring2 = build3DRingPath({ cx, cy, radius: 220, rx: 74, ry: 12, rz: 6, focal: 680, segments: 48 });

  const order = initialPositions.slice().sort((a, b) => a.z - b.z).map((p) => p.index);
  const nodesSvg = order
    .map((i) => {
      const sk = skills[i];
      const init = initialPositions[i];
      const acc = t[sk.acc];
      const bw = Math.max(102, Math.round(sk.label.length * 7.2 + 24));
      return `
      <g class="${id}-n${i}" transform="translate(${init.x},${init.y}) scale(${init.scale})" opacity="${init.opacity}">
        <rect x="${f2(-bw / 2)}" y="-14" width="${bw}" height="28" rx="14" fill="${t.pillBg}" stroke="${acc}" stroke-width="1.25"/>
        <circle cx="${f2(-bw / 2 + 12)}" cy="0" r="3" fill="${acc}"/>
        <text x="5" y="4" text-anchor="middle" class="mono" font-size="10.8" font-weight="700" fill="${t.text}">${esc(sk.label)}</text>
      </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">Precomputed 3D Golden-Angle Orbit of ArshiaAi Core Technologies</title>
  <defs>
    <radialGradient id="${id}-core" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.cyan}" stop-opacity="${mode === 'dark' ? '0.22' : '0.13'}"/>
      <stop offset="100%" stop-color="${t.canvas}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${id}-dots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.8" fill="${t.dotGrid}" fill-opacity="${t.dotOpacity}"/>
    </pattern>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14"/></clipPath>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .dash { stroke-dasharray: 5 9; animation: skd 18s linear infinite; }
      @keyframes skd { from{stroke-dashoffset:140} to{stroke-dashoffset:0} }
      ${cssRules.join('\n')}
      ${animCss}
      ${REDUCED_MOTION_CSS}
    </style>
  </defs>

  <rect width="${W}" height="${H}" fill="${t.canvas}"/>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${t.bg1}" stroke="${t.border}" stroke-width="1.15"/>
  <g clip-path="url(#${id}-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}-dots)"/>
  </g>
  <ellipse cx="${cx}" cy="${cy}" rx="390" ry="102" fill="url(#${id}-core)"/>

  <text x="20" y="24" class="mono" font-size="10" font-weight="700" fill="${t.muted}">
    <tspan fill="${t.cyan}">●</tspan> 3D GOLDEN-ANGLE SKILL ORBIT (ZERO-JS PRECOMPUTED)
  </text>
  <text x="900" y="24" text-anchor="end" class="mono" font-size="10" fill="${t.comment}">
    CV/XAI · 12D RECSYS · AGENTIC LLM · QUANT FX · 3D WEBGL
  </text>

  <path d="${ring1}" fill="none" stroke="${t.cyan}" stroke-opacity="0.28" stroke-width="1.2" class="dash"/>
  <path d="${ring2}" fill="none" stroke="${t.violet}" stroke-opacity="0.22" stroke-width="1.1"/>

  <circle cx="${cx}" cy="${cy}" r="38" fill="${t.cardBg}" stroke="${t.cyan}" stroke-opacity="0.72" stroke-width="1.5"/>
  <text x="${cx}" y="${cy - 2}" text-anchor="middle" class="mono" font-size="11" font-weight="700" fill="${t.cyan}">arshia_ai</text>
  <text x="${cx}" y="${cy + 13}" text-anchor="middle" class="mono" font-size="9.5" fill="${t.muted}">.stack</text>

  <g>${nodesSvg}</g>
</svg>`;
}

/**
 * ============================================================================
 * 7. FIBER-OPTIC DIVIDER & CONSTELLATION FOOTER
 * ============================================================================
 */
function buildFiberDivider(mode) {
  const t = PALETTE[mode];
  const id = `div_${mode[0]}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 18" width="100%" aria-hidden="true">
  <defs>
    <linearGradient id="${id}-ln" x1="0" y1="0" x2="920" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.canvas}"/>
      <stop offset="20%" stop-color="${t.border}"/>
      <stop offset="50%" stop-color="${t.cyan}" stop-opacity="0.55"/>
      <stop offset="80%" stop-color="${t.border}"/>
      <stop offset="100%" stop-color="${t.canvas}"/>
    </linearGradient>
    <style>${REDUCED_MOTION_CSS}</style>
  </defs>
  <rect width="920" height="18" fill="${t.canvas}"/>
  <line x1="20" y1="9" x2="900" y2="9" stroke="url(#${id}-ln)" stroke-width="1.2"/>
  <circle cx="460" cy="9" r="2.2" fill="${t.cyan}" opacity="0.65"/>
  <rect x="-80" y="7.5" width="72" height="3" rx="1.5" fill="${t.cyan}" opacity="0.88">
    <animate attributeName="x" from="-80" to="940" dur="4.8s" repeatCount="indefinite"/>
  </rect>
</svg>`;
}

function buildFooterConstellation(mode) {
  const t = PALETTE[mode];
  const id = `ftr_${mode[0]}`;
  const stars = [
    [68, 36], [134, 66], [198, 28], [268, 54],
    [652, 54], [722, 28], [786, 66], [852, 36],
  ];
  const lines = `
    <polyline points="68,36 134,66 198,28 268,54" fill="none" stroke="${t.cyan}" stroke-opacity="0.34" stroke-width="1.15"/>
    <polyline points="652,54 722,28 786,66 852,36" fill="none" stroke="${t.violet}" stroke-opacity="0.34" stroke-width="1.15"/>`;
  const dots = stars
    .map(
      ([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="${i % 2 === 0 ? 2.5 : 1.7}" fill="${i < 4 ? t.cyan : t.amber}" class="tw tw${i % 4}"/>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 132" width="100%" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">From Stars to Artificial Intelligence — Arshia Seyedjalili (ArshiaAi · عرشیا سیدجلیلی)</title>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="920" y2="132" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg1}"/>
      <stop offset="50%" stop-color="${t.cardBg}"/>
      <stop offset="100%" stop-color="${t.bg2}"/>
    </linearGradient>
    <pattern id="${id}-dots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.8" fill="${t.dotGrid}" fill-opacity="${t.dotOpacity}"/>
    </pattern>
    <clipPath id="${id}-clip"><rect x="1" y="1" width="918" height="130" rx="14"/></clipPath>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .sans { font-family: ${FONT_SANS}; }
      .tw { animation: ftw 3.2s ease-in-out infinite; }
      .tw0 { animation-delay: 0s; } .tw1 { animation-delay: -0.8s; } .tw2 { animation-delay: -1.6s; } .tw3 { animation-delay: -2.4s; }
      @keyframes ftw { 0%,100%{opacity:0.25} 50%{opacity:1} }
      ${REDUCED_MOTION_CSS}
    </style>
  </defs>
  <rect width="920" height="132" fill="${t.canvas}"/>
  <rect x="1" y="1" width="918" height="130" rx="14" fill="url(#${id}-bg)" stroke="${t.border}" stroke-width="1.2"/>
  <g clip-path="url(#${id}-clip)"><rect x="0" y="0" width="920" height="132" fill="url(#${id}-dots)"/></g>
  ${lines}
  ${dots}
  <text x="460" y="45" text-anchor="middle" class="mono" font-size="14.5" font-weight="700" fill="${t.cyan}">
    "From Stars to Artificial Intelligence."
  </text>
  <text x="460" y="72" text-anchor="middle" class="sans" font-size="14" font-weight="700" fill="${t.text}">
    Arshia Seyedjalili <tspan fill="${t.muted}" font-weight="500">(ArshiaAi)</tspan>
  </text>
  <text x="460" y="98" text-anchor="middle" class="sans" font-size="13.5" font-weight="700" fill="${t.amber}">
    عرشیا سیدجلیلی  ·  پسر هوش مصنوعی ایران
  </text>
  <text x="460" y="117" text-anchor="middle" class="mono" font-size="9.5" fill="${t.comment}">
    EOF // arshia_ai.__main__ · Tehran, Iran
  </text>
</svg>`;
}

/**
 * ============================================================================
 * 8. GOLD FOIL SHIMMER ENHANCEMENT ON EXISTING CAMX WORLD RECORD BANNER
 * ============================================================================
 */
function upgradeCamxGoldBanner() {
  const p = path.join(ROOT, 'assets', 'cards', 'camx_intel_gold_record_banner.svg');
  let svg = fs.readFileSync(p, 'utf8');
  if (svg.includes('goldFoilSweep')) return Buffer.byteLength(svg, 'utf8');

  const animDefs = `
    <linearGradient id="goldFoilSweep" x1="0" y1="0" x2="220" y2="80" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FEF9C3" stop-opacity="0"/>
      <stop offset="50%" stop-color="#FEF9C3" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#FEF9C3" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" from="-320 0" to="1180 0" dur="6.5s" repeatCount="indefinite"/>
    </linearGradient>
    <clipPath id="goldCardClip"><rect x="2" y="2" width="916" height="172" rx="16"/></clipPath>
    <style>
      .gold-spin { animation: gspin 22s linear infinite; transform-origin: 52px 52px; }
      @keyframes gspin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      ${REDUCED_MOTION_CSS}
    </style>
  </defs>`;

  svg = svg.replace('</defs>', animDefs);
  svg = svg.replace(
    '<circle cx="52" cy="52" r="38" fill="none" stroke="#FACC15" stroke-opacity="0.35" stroke-dasharray="4 3"/>',
    '<circle cx="52" cy="52" r="38" fill="none" stroke="#FACC15" stroke-opacity="0.55" stroke-dasharray="4 3" class="gold-spin"/>'
  );
  svg = svg.replace(
    '</svg>',
    '  <g clip-path="url(#goldCardClip)" pointer-events="none"><rect x="0" y="0" width="920" height="176" fill="url(#goldFoilSweep)"/></g>\n</svg>'
  );
  fs.writeFileSync(p, svg, 'utf8');
  return Buffer.byteLength(svg, 'utf8');
}

function main() {
  const fonts = loadStudioFonts();
  const report = [];
  const log = (name, darkBytes, lightBytes) => {
    report.push({
      module: name,
      darkKB: Number((darkBytes / 1024).toFixed(1)),
      lightKB: lightBytes != null ? Number((lightBytes / 1024).toFixed(1)) : '-',
    });
  };

  // 1. Hero Identity Command Deck
  log(
    'motion/hero-identity',
    writeOut('assets/motion/dark/hero-identity.svg', buildHeroIdentityPlate(fonts, 'dark')),
    writeOut('assets/motion/light/hero-identity.svg', buildHeroIdentityPlate(fonts, 'light'))
  );

  // 2. Clickable Animated CTA Glass Pills (Hero + 3D World + Credits)
  const ctas = [
    { slug: '3d-resume', label: '3D RESUME', sub: 'PLAY LIVE ↗', accentKey: 'cyan', icon: 'cube', w: 174 },
    { slug: 'linkedin', label: 'LINKEDIN', sub: 'CONNECT ↗', accentKey: 'sky', icon: 'linkedin', w: 174 },
    { slug: 'farsnews', label: 'FARS NEWS', sub: "IRAN'S AI BOY ↗", accentKey: 'amber', icon: 'star', w: 174 },
    { slug: 'discussions', label: 'DISCUSSIONS', sub: 'IDEAS & LAB ↗', accentKey: 'violet', icon: 'chat', w: 174 },
    { slug: 'email', label: 'DIRECT MAIL', sub: 'CONTACT ↗', accentKey: 'emerald', icon: 'mail', w: 174 },
    { slug: 'enter-3d', label: 'ENTER 3D WORLD', sub: 'PLAY NOW ↗', accentKey: 'cyan', icon: 'cube', w: 224 },
    { slug: 'source-3d', label: 'THREE.JS WEBGL', sub: 'VIEW SOURCE ↗', accentKey: 'sky', icon: 'code', w: 224 },
    { slug: 'meysam-gh', label: '@mEYSAmFzT', sub: 'GITHUB PROFILE ↗', accentKey: 'cyan', icon: 'code', w: 204 },
    { slug: 'meysam-web', label: 'PORTFOLIO', sub: 'MEYSAMFZT.IO ↗', accentKey: 'violet', icon: 'globe', w: 204 },
  ];
  for (const c of ctas) {
    log(
      `motion/cta-${c.slug}`,
      writeOut(`assets/motion/dark/cta-${c.slug}.svg`, buildCtaPill(c, 'dark')),
      writeOut(`assets/motion/light/cta-${c.slug}.svg`, buildCtaPill(c, 'light'))
    );
  }

  // 3. Clickable Animated Project Spotlight Title Bars
  const spotlights = [
    {
      slug: 'ayandeh',
      tag: 'COMPANY · CO-FOUNDER',
      title: 'Ayandeh.ai — AI Education Operating System',
      persianSub: 'Dot-Matrix Windows 11 AI OS · Adaptive WebRTC Classroom · Embedded 3D Atelier',
      rightStat: 'LIVE: AYANDEH.BOXD.SH ↗',
      accKey: 'amber',
    },
    {
      slug: 'sahifeh',
      tag: 'CULTURAL HERITAGE AI',
      title: 'Sahifeh Borhan (صحیفه برهان)',
      persianSub: 'The Digital Living Soul of Nahj al-Balagha · نفس دیجیتال نهج‌البلاغه',
      rightStat: '7 AGENTS · 11 LLMs ↗',
      accKey: 'emerald',
    },
    {
      slug: 'synapsevec',
      tag: 'FLAGSHIP 01 · RECSYS',
      title: 'SynapseVec — 12D Mental-Space AI Engine',
      persianSub: 'Steerable Latent Vector Engine · MAP DPP · Steck KL · SNIPS · 12D LinUCB',
      rightStat: '0.72ms P95 · 0.9889 NDCG ↗',
      accKey: 'cyan',
    },
  ];
  for (const sp of spotlights) {
    log(
      `motion/spot-${sp.slug}`,
      writeOut(`assets/motion/dark/spot-${sp.slug}.svg`, buildProjectSpotlightBar(sp, 'dark')),
      writeOut(`assets/motion/light/spot-${sp.slug}.svg`, buildProjectSpotlightBar(sp, 'light'))
    );
  }

  // 4. All 12 Living Pythonic Execution Headers
  for (const h of PYTHON_HEADERS) {
    log(
      `headers/${h.file}`,
      writeOut(`assets/headers/${h.file}.svg`, buildPythonHeader(h, 'dark')),
      writeOut(`assets/headers/light/${h.file}.svg`, buildPythonHeader(h, 'light'))
    );
  }

  // 5. Synchronized Animated Telemetry Strips
  const strips = [
    {
      slug: 'ayandeh', w: 920,
      items: [
        { k: 'ROLE', v: 'Co-Founder', acc: 'amber' },
        { k: 'OS', v: 'Dot-Matrix Win11', acc: 'cyan' },
        { k: 'LIVE', v: 'WebRTC Studio', acc: 'sky' },
        { k: '3D', v: 'Obsidian Atelier', acc: 'violet' },
        { k: 'FREE', v: '5 Workshops', acc: 'emerald' },
      ],
    },
    {
      slug: 'sahifeh', w: 920,
      items: [
        { k: 'MISSION', v: 'Cultural Heritage AI', acc: 'amber' },
        { k: 'COUNCIL', v: '7-Agent Wisdom', acc: 'emerald' },
        { k: 'LLMs', v: '11 Local & Cloud', acc: 'cyan' },
        { k: 'STUDIO', v: 'Next.js 15 + CLI', acc: 'sky' },
      ],
    },
    {
      slug: 'synapsevec', w: 920,
      items: [
        { k: 'STACK', v: 'TypeScript 5.7', acc: 'sky' },
        { k: 'LATENCY', v: '0.72ms P95', acc: 'cyan' },
        { k: 'NDCG@5', v: '0.9889', acc: 'emerald' },
        { k: 'CORE', v: 'Zero-LLM 12D Space', acc: 'violet' },
      ],
    },
    {
      slug: 'terminl', w: 440,
      items: [
        { k: 'V4.20', v: 'LIVE', acc: 'emerald' },
        { k: '60K', v: 'MONTE CARLO', acc: 'violet' },
        { k: '±1ms', v: 'TLS 1.3', acc: 'amber' },
      ],
    },
    {
      slug: 'jsonic', w: 440,
      items: [
        { k: 'V3.10', v: 'POLYGLOT', acc: 'cyan' },
        { k: '18/18', v: 'PASSING', acc: 'sky' },
        { k: 'APK', v: 'ANDROID 14', acc: 'emerald' },
      ],
    },
    {
      slug: 'skinvec', w: 440,
      items: [
        { k: 'ISIC 2020', v: 'RECORD', acc: 'amber' },
        { k: 'EDGE', v: 'LOCAL AI', acc: 'cyan' },
        { k: 'BRIDGE', v: 'CELLGEMMA', acc: 'violet' },
      ],
    },
    {
      slug: 'camx', w: 440,
      items: [
        { k: '93.43%', v: 'RECORD', acc: 'amber' },
        { k: '+1.03%', v: 'OVER SOTA', acc: 'cyan' },
        { k: 'DEC 2024', v: 'ORIGIN', acc: 'violet' },
      ],
    },
    {
      slug: 'negareh', w: 920,
      items: [
        { k: '1399 SH', v: 'NATIONAL FIRST', acc: 'amber' },
        { k: 'MODEL', v: '315M Wav2Vec2 CTC', acc: 'sky' },
        { k: 'PRIVACY', v: '100% Local Offline', acc: 'emerald' },
        { k: 'STUDIO', v: 'CLI + Next.js 15', acc: 'cyan' },
      ],
    },
    {
      slug: 'modcraft', w: 920,
      items: [
        { k: 'MC', v: '1.12.2 → 1.21.5+', acc: 'emerald' },
        { k: '4 LOADERS', v: 'Fabric · NeoForge', acc: 'cyan' },
        { k: 'AUDIT', v: 'SemVer / Mixin SAT', acc: 'violet' },
        { k: 'RAG', v: 'BM25 + Next.js IDE', acc: 'sky' },
      ],
    },
    {
      slug: '3dworld-bento', w: 440,
      items: [
        { k: 'THREE.JS', v: 'WEBGL', acc: 'cyan' },
        { k: '3D', v: 'RESUME', acc: 'violet' },
        { k: 'LIVE', v: 'PAGES', acc: 'emerald' },
      ],
    },
    {
      slug: 'ayandeh-bento', w: 440,
      items: [
        { k: 'ROLE', v: 'CO-FOUNDER', acc: 'amber' },
        { k: 'OS', v: 'WIN11 DOT', acc: 'cyan' },
        { k: 'LIVE', v: 'WEBRTC', acc: 'sky' },
      ],
    },
    {
      slug: 'sahifeh-bento', w: 440,
      items: [
        { k: 'COUNCIL', v: '7 AGENTS', acc: 'amber' },
        { k: 'LLMs', v: '11 BACKENDS', acc: 'emerald' },
        { k: 'STUDIO', v: 'NEXT 15', acc: 'cyan' },
      ],
    },
    {
      slug: 'negareh-bento', w: 440,
      items: [
        { k: '1399 SH', v: '1ST ASR', acc: 'amber' },
        { k: '315M', v: 'WAV2VEC2', acc: 'sky' },
        { k: '100%', v: 'OFFLINE', acc: 'emerald' },
      ],
    },
    {
      slug: 'domains', w: 920,
      items: [
        { k: 'AI', v: 'Core ML', acc: 'cyan' },
        { k: 'DL', v: 'Deep Learning', acc: 'sky' },
        { k: 'CV', v: 'Vision & XAI', acc: 'violet' },
        { k: 'REC', v: '12D RecSys', acc: 'cyan' },
        { k: 'LLM', v: 'RAG & Agents', acc: 'amber' },
        { k: 'FX', v: 'Quant Systems', acc: 'emerald' },
      ],
    },
  ];
  for (const s of strips) {
    log(
      `motion/strip-${s.slug}`,
      writeOut(`assets/motion/dark/strip-${s.slug}.svg`, buildTelemetryStrip(s, 'dark')),
      writeOut(`assets/motion/light/strip-${s.slug}.svg`, buildTelemetryStrip(s, 'light'))
    );
  }

  // 6. Compact 3D Tech Orbit Ribbon
  log(
    'motion/stack-orbit-ribbon',
    writeOut('assets/motion/dark/stack-orbit-ribbon.svg', buildStackOrbitRibbon('dark')),
    writeOut('assets/motion/light/stack-orbit-ribbon.svg', buildStackOrbitRibbon('light'))
  );

  // 7. Fiber Divider & Constellation Footer
  log(
    'motion/divider-trace',
    writeOut('assets/motion/dark/divider-trace.svg', buildFiberDivider('dark')),
    writeOut('assets/motion/light/divider-trace.svg', buildFiberDivider('light'))
  );
  log(
    'motion/footer-stars-ai',
    writeOut('assets/motion/dark/footer-stars-ai.svg', buildFooterConstellation('dark')),
    writeOut('assets/motion/light/footer-stars-ai.svg', buildFooterConstellation('light'))
  );

  // 8. Gold Foil Upgrade on CAMX Banner
  log('cards/camx_intel_gold_record_banner (foil)', upgradeCamxGoldBanner(), null);

  console.log('=== ArshiaAi Pythonic Motion Studio v3 Production Build Complete ===');
  console.table(report);
  const maxKB = Math.max(...report.map((r) => Math.max(r.darkKB, typeof r.lightKB === 'number' ? r.lightKB : 0)));
  console.log(`Generated ${report.length} module families. Max lightweight SVG: ${maxKB} KB.`);
}

main();
