#!/usr/bin/env node
/**
 * Gerador de SVGs "Modernista / Brasília Tech" para o perfil GitHub de Túlio Celeri.
 * Zero dependências externas (Node.js 18+).
 *
 * Uso:
 *   node scripts/build-profile.mjs           # Gera SVGs usando data/stats.json
 *   node scripts/build-profile.mjs --fetch   # Atualiza data/stats.json via GitHub e regenera
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROFILE } from "./profile-config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_FILE = path.join(ROOT, "data", "stats.json");
const ASSETS_DIR = path.join(ROOT, "assets");

const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const FONT_MONO =
  "'Cascadia Code', 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const THEMES = {
  dark: {
    name: "dark",
    bg: "#0B1120",
    surface: "#10192D",
    surfaceAlt: "#142038",
    border: "#1E3050",
    borderStrong: "#2B4470",
    grid: "#3B82F6",
    gridOpacity: "0.065",
    text: "#F8FAFC",
    textSec: "#94A3B8",
    textMuted: "#64748B",
    primary: "#3B82F6",
    primaryBright: "#60A5FA",
    primarySoft: "rgba(59,130,246,0.14)",
    primaryBorder: "rgba(96,165,250,0.34)",
    secondary: "#F59E0B",
    secondaryBright: "#FBBF24",
    secondarySoft: "rgba(245,158,11,0.14)",
    secondaryBorder: "rgba(251,191,36,0.36)",
    statusDot: "#10B981",
    statusSoft: "rgba(16,185,129,0.14)",
    statusBorder: "rgba(16,185,129,0.38)",
    statusText: "#34D399",
    pillBg: "#111C33",
    pillHover: "#182745",
    tagBg: "#15233E",
    tagBorder: "#233860",
    heat: ["#16223C", "#1E40AF", "#2563EB", "#60A5FA", "#F59E0B"],
    beamColor: "#60A5FA",
    archOpacity: "0.35",
  },
  light: {
    name: "light",
    bg: "#FFFFFF",
    surface: "#F8FAFC",
    surfaceAlt: "#F1F5F9",
    border: "#CBD5E1",
    borderStrong: "#94A3B8",
    grid: "#1D4ED8",
    gridOpacity: "0.05",
    text: "#0F172A",
    textSec: "#475569",
    textMuted: "#64748B",
    primary: "#1D4ED8",
    primaryBright: "#2563EB",
    primarySoft: "rgba(37,99,235,0.09)",
    primaryBorder: "rgba(37,99,235,0.28)",
    secondary: "#B45309",
    secondaryBright: "#D97706",
    secondarySoft: "rgba(217,119,6,0.10)",
    secondaryBorder: "rgba(217,119,6,0.30)",
    statusDot: "#059669",
    statusSoft: "rgba(5,150,105,0.10)",
    statusBorder: "rgba(5,150,105,0.32)",
    statusText: "#047857",
    pillBg: "#FFFFFF",
    pillHover: "#F1F5F9",
    tagBg: "#F1F5F9",
    tagBorder: "#CBD5E1",
    heat: ["#E2E8F0", "#93C5FD", "#3B82F6", "#1D4ED8", "#D97706"],
    beamColor: "#2563EB",
    archOpacity: "0.28",
  },
};

function esc(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function measureText(text, fontSize = 14, mono = false) {
  if (mono) return text.length * fontSize * 0.65;
  let w = 0;
  for (const ch of text) {
    if ("ilI1|.,:;!'` ".includes(ch)) w += 0.36;
    else if ("mwMW@#%".includes(ch)) w += 0.88;
    else if (ch >= "A" && ch <= "Z") w += 0.72;
    else w += 0.60;
  }
  return w * fontSize;
}

function wrapText(text, maxWidth, fontSize = 14, maxLines = 4) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureText(candidate, fontSize, false) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        // Remaining words go on last line, trimmed if needed
        continue;
      }
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    trimmed[maxLines - 1] = trimmed[maxLines - 1].replace(/\s+\S*$/, "") + "…";
    return trimmed;
  }
  return lines;
}

function accentColors(t, accent) {
  if (accent === "secondary") {
    return {
      main: t.secondary,
      bright: t.secondaryBright,
      soft: t.secondarySoft,
      border: t.secondaryBorder,
    };
  }
  return {
    main: t.primary,
    bright: t.primaryBright,
    soft: t.primarySoft,
    border: t.primaryBorder,
  };
}

function cornerTicks(x, y, w, h, color, size = 8, opacity = "0.55") {
  return `
  <g stroke="${color}" stroke-width="1.25" fill="none" opacity="${opacity}" stroke-linecap="square">
    <path d="M${x} ${y + size} V${y} H${x + size}" />
    <path d="M${x + w - size} ${y} H${x + w} V${y + size}" />
    <path d="M${x} ${y + h - size} V${y + h} H${x + size}" />
    <path d="M${x + w - size} ${y + h} H${x + w} V${y + h - size}" />
  </g>`;
}

// ============================================================================
// 1. HERO BANNER (1200 x 350) — Modernista / Brasília Tech + AI Constellation
// ============================================================================
function renderHero(t) {
  const W = 1200;
  const H = 350;

  // Pillar chips at bottom left
  let chipX = 48;
  const chipsSvg = PROFILE.pillars
    .map((p) => {
      const ac = accentColors(t, p.accent);
      const cw = Math.ceil(measureText(p.label, 12.5, false)) + 34;
      const svg = `
      <g transform="translate(${chipX}, 280)">
        <rect width="${cw}" height="32" rx="8" fill="${ac.soft}" stroke="${ac.border}" stroke-width="1"/>
        <circle cx="14" cy="16" r="3.2" fill="${ac.bright}"/>
        <text x="25" y="20.5" font-family="${FONT_SANS}" font-size="12.5" font-weight="600" fill="${t.text}">${esc(p.label)}</text>
      </g>`;
      chipX += cw + 12;
      return svg;
    })
    .join("");

  // Subtle architectural ruler ticks along bottom edge
  const rulerTicks = Array.from({ length: 37 }, (_, i) => {
    const x = 48 + i * 30;
    const tall = i % 4 === 0;
    return `<line x1="${x}" y1="${H - 1}" x2="${x}" y2="${H - (tall ? 8 : 4)}" stroke="${t.borderStrong}" stroke-width="1" opacity="${tall ? "0.45" : "0.22"}"/>`;
  }).join("");

  // AI Constellation nodes on the right half intersecting the modernist arches
  const nodes = [
    { x: 785, y: 125, r: 4.5, accent: "primary", pulse: false },
    { x: 865, y: 98, r: 5.5, accent: "secondary", pulse: true, delay: "0s" },
    { x: 960, y: 122, r: 4.5, accent: "primary", pulse: false },
    { x: 1055, y: 104, r: 5, accent: "primary", pulse: true, delay: "1.4s" },
    { x: 1125, y: 158, r: 4, accent: "secondary", pulse: false },
    { x: 830, y: 198, r: 4.5, accent: "primary", pulse: false },
    { x: 938, y: 184, r: 6.5, accent: "primary", pulse: true, delay: "0.7s" },
    { x: 1042, y: 196, r: 4.5, accent: "secondary", pulse: false },
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [1, 6], [2, 6], [3, 7],
    [5, 6], [6, 7], [7, 4], [2, 7],
  ];

  const edgesSvg = edges
    .map(([a, b]) => {
      const n1 = nodes[a];
      const n2 = nodes[b];
      return `<line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" stroke="${t.primaryBright}" stroke-width="1" stroke-dasharray="3 4" opacity="${t.name === "dark" ? "0.35" : "0.28"}"/>`;
    })
    .join("\n      ");

  const nodesSvg = nodes
    .map((n) => {
      const ac = accentColors(t, n.accent);
      const ring = n.pulse
        ? `<circle cx="${n.x}" cy="${n.y}" r="${n.r + 6}" fill="none" stroke="${ac.bright}" stroke-width="1.2" class="node-ring" style="animation-delay:${n.delay}"/>`
        : "";
      return `${ring}<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${t.bg}" stroke="${ac.bright}" stroke-width="2"/>
      <circle cx="${n.x}" cy="${n.y}" r="${Math.max(1.8, n.r - 2.6)}" fill="${ac.bright}"/>`;
    })
    .join("\n      ");

  const statusW = Math.ceil(measureText(PROFILE.statusText, 11, true)) + 36;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(PROFILE.name)} — ${esc(PROFILE.eyebrow)}">
  <defs>
    <pattern id="hero-grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${t.grid}" stroke-width="1" opacity="${t.gridOpacity}"/>
    </pattern>
    <radialGradient id="glow-primary" cx="82%" cy="32%" r="48%">
      <stop offset="0%" stop-color="${t.primary}" stop-opacity="${t.name === "dark" ? "0.24" : "0.10"}"/>
      <stop offset="100%" stop-color="${t.primary}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow-amber" cx="18%" cy="88%" r="44%">
      <stop offset="0%" stop-color="${t.secondary}" stop-opacity="${t.name === "dark" ? "0.14" : "0.08"}"/>
      <stop offset="100%" stop-color="${t.secondary}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accent-bar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.primaryBright}"/>
      <stop offset="65%" stop-color="${t.primary}"/>
      <stop offset="100%" stop-color="${t.secondaryBright}"/>
    </linearGradient>
    <linearGradient id="arch-grad-1" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.primary}" stop-opacity="0.1"/>
      <stop offset="50%" stop-color="${t.primaryBright}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${t.secondaryBright}" stop-opacity="0.75"/>
    </linearGradient>
    <linearGradient id="arch-fill" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${t.primary}" stop-opacity="${t.name === "dark" ? "0.11" : "0.06"}"/>
      <stop offset="100%" stop-color="${t.primary}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="hero-clip">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="20"/>
    </clipPath>
    <style>
      @keyframes pulseDot {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.45; transform: scale(1.25); }
      }
      @keyframes archFlow {
        0% { stroke-dashoffset: 620; }
        100% { stroke-dashoffset: 0; }
      }
      @keyframes nodePulse {
        0%, 100% { opacity: 0.55; }
        50% { opacity: 0.12; }
      }
      .status-pulse {
        transform-box: fill-box;
        transform-origin: center;
        animation: pulseDot 2.6s ease-in-out infinite;
      }
      .arch-trace {
        stroke-dasharray: 140 480;
        animation: archFlow 7.5s linear infinite;
      }
      .node-ring {
        animation: nodePulse 3.2s ease-in-out infinite;
      }
    </style>
  </defs>

  <g clip-path="url(#hero-clip)">
    <!-- Base canvas -->
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#hero-grid)"/>
    <rect width="${W}" height="${H}" fill="url(#glow-primary)"/>
    <rect width="${W}" height="${H}" fill="url(#glow-amber)"/>

    <!-- Top architectural bar -->
    <line x1="0" y1="58" x2="${W}" y2="58" stroke="${t.border}" stroke-width="1"/>
    <g transform="translate(48, 17)">
      <rect width="${statusW}" height="24" rx="12" fill="${t.statusSoft}" stroke="${t.statusBorder}" stroke-width="1"/>
      <circle cx="14" cy="12" r="3.6" fill="${t.statusDot}" class="status-pulse"/>
      <text x="25" y="15.8" font-family="${FONT_MONO}" font-size="10.8" font-weight="600" letter-spacing="0.6" fill="${t.statusText}">${esc(PROFILE.statusText)}</text>
    </g>
    <text x="${W - 48}" y="33" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" letter-spacing="0.9" fill="${t.textMuted}">${esc(PROFILE.coordinates)}</text>

    <!-- Right-side Original Artwork: Brasília Modernist Parabolic Arches + AI Neural Constellation -->
    <g>
      <!-- Horizon baseline -->
      <line x1="690" y1="296" x2="1158" y2="296" stroke="${t.borderStrong}" stroke-width="1" opacity="0.6"/>
      <text x="1154" y="313" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" letter-spacing="1.2" fill="${t.textMuted}" opacity="0.75">PLANALTO // BSB · ARCH-AI.01</text>

      <!-- Subtle modernist twin arches (Palácio da Alvorada inspired parabolic curves) -->
      <path d="M 700 296 Q 815 162 930 296" fill="url(#arch-fill)" stroke="${t.primaryBright}" stroke-width="1.4" opacity="${t.archOpacity}"/>
      <path d="M 920 296 Q 1038 158 1156 296" fill="url(#arch-fill)" stroke="${t.primaryBright}" stroke-width="1.4" opacity="${t.archOpacity}"/>

      <!-- Sweeping grand horizon arch -->
      <path d="M 680 296 Q 925 84 1170 296" fill="none" stroke="${t.borderStrong}" stroke-width="1.5" opacity="0.55"/>
      <!-- Animated light stream flowing along the grand parabolic arch -->
      <path d="M 680 296 Q 925 84 1170 296" fill="none" stroke="url(#arch-grad-1)" stroke-width="2.6" stroke-linecap="round" class="arch-trace"/>

      <!-- Secondary delicate amber curve -->
      <path d="M 735 296 Q 950 135 1140 296" fill="none" stroke="${t.secondaryBright}" stroke-width="1.1" stroke-dasharray="4 6" opacity="0.45"/>

      <!-- Subtle architectural vertical piers -->
      <line x1="815" y1="230" x2="815" y2="296" stroke="${t.borderStrong}" stroke-width="1" opacity="0.35"/>
      <line x1="928" y1="190" x2="928" y2="296" stroke="${t.borderStrong}" stroke-width="1" opacity="0.4"/>
      <line x1="1038" y1="228" x2="1038" y2="296" stroke="${t.borderStrong}" stroke-width="1" opacity="0.35"/>

      <!-- AI Constellation Graph -->
      ${edgesSvg}
      ${nodesSvg}
    </g>

    <!-- Left-side Editorial Identity -->
    <g>
      <!-- Eyebrow with vertical amber tick -->
      <rect x="48" y="88" width="3.5" height="16" rx="1.75" fill="${t.secondaryBright}"/>
      <text x="61" y="100.5" font-family="${FONT_MONO}" font-size="12.5" font-weight="700" letter-spacing="1.6" fill="${t.primaryBright}">${esc(PROFILE.eyebrow)}</text>

      <!-- Display Name -->
      <text x="48" y="166" font-family="${FONT_SANS}" font-size="60" font-weight="800" letter-spacing="-1.6" fill="${t.text}">${esc(PROFILE.name)}</text>

      <!-- Gradient architectural accent rule -->
      <rect x="48" y="182" width="112" height="4" rx="2" fill="url(#accent-bar)"/>

      <!-- Tagline -->
      <text x="48" y="218" font-family="${FONT_SANS}" font-size="16.5" font-weight="400" fill="${t.textSec}">${esc(PROFILE.taglineLines[0])}</text>
      <text x="48" y="244" font-family="${FONT_SANS}" font-size="16.5" font-weight="400" fill="${t.textSec}">${esc(PROFILE.taglineLines[1])}</text>

      <!-- Pillar Chips -->
      ${chipsSvg}
    </g>

    <!-- Bottom architectural ruler ticks -->
    ${rulerTicks}
  </g>

  <!-- Outer frame + blueprint corner ticks -->
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="20" fill="none" stroke="${t.border}" stroke-width="1.5"/>
  ${cornerTicks(14, 14, W - 28, H - 28, t.primaryBright, 9, "0.35")}
</svg>`;
}

// ============================================================================
// 2. ACTION PILLS (height 38)
// ============================================================================
const PILL_ICONS = {
  github: `<path d="M8 1.5C4.4 1.5 1.5 4.4 1.5 8c0 2.9 1.9 5.3 4.4 6.2.3.1.4-.1.4-.3v-1.2c-1.8.4-2.2-.9-2.2-.9-.3-.7-.7-.9-.7-.9-.6-.4 0-.4 0-.4.7 0 1 .7 1 .7.6 1 1.6.7 2 .5.1-.4.2-.7.4-.9-1.4-.2-2.9-.7-2.9-3.2 0-.7.3-1.3.7-1.7-.1-.2-.3-.8.1-1.7 0 0 .5-.2 1.8.7.5-.1 1.1-.2 1.6-.2s1.1.1 1.6.2c1.2-.8 1.8-.7 1.8-.7.4.9.1 1.5.1 1.7.4.5.7 1 .7 1.7 0 2.5-1.5 3-2.9 3.2.2.2.4.6.4 1.2v1.8c0 .2.1.4.4.3 2.6-.9 4.4-3.3 4.4-6.2 0-3.6-2.9-6.5-6.5-6.5z" fill="currentColor"/>`,
  repos: `<path d="M2.5 3.5A1.5 1.5 0 0 1 4 2h3.1c.4 0 .8.2 1.1.5l.8.9c.2.2.5.3.8.3H12A1.5 1.5 0 0 1 13.5 5.2v6.8A1.5 1.5 0 0 1 12 13.5H4A1.5 1.5 0 0 1 2.5 12V3.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  linkedin: `<path d="M3.2 2.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM2.1 6h2.2v7.6H2.1V6zm3.7 0h2.1v1.1h.1c.3-.6 1.1-1.3 2.3-1.3 2.4 0 2.9 1.6 2.9 3.6v4.2H11V9.9c0-.9 0-2-1.2-2s-1.4.9-1.4 1.9v3.8H5.8V6z" fill="currentColor"/>`,
  email: `<rect x="1.8" y="3.2" width="12.4" height="9.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2.4 4.2L8 8.6l5.6-4.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
};

function renderPill(t, { icon, label, accent = "neutral" }) {
  const H = 38;
  const textW = Math.ceil(measureText(label, 13, false));
  const W = textW + 58;

  let bg = t.pillBg;
  let border = t.borderStrong;
  let fg = t.text;
  let iconColor = t.primaryBright;

  if (accent === "primary") {
    bg = t.primarySoft;
    border = t.primaryBorder;
    iconColor = t.primaryBright;
  } else if (accent === "secondary") {
    bg = t.secondarySoft;
    border = t.secondaryBorder;
    iconColor = t.secondaryBright;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="${bg}" stroke="${border}" stroke-width="1.2"/>
  <g transform="translate(14, 11)" color="${iconColor}">
    ${PILL_ICONS[icon]}
  </g>
  <text x="37" y="23.5" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${fg}">${esc(label)}</text>
</svg>`;
}

// ============================================================================
// 3. KPI CARDS (290 x 118 each — 4-up row)
// ============================================================================
function renderKpiCard(t, kpi, stats) {
  const W = 290;
  const H = 118;
  const ac = accentColors(t, kpi.accent);

  let value = kpi.value;
  if (kpi.dynamic === "contributions") {
    value = String(stats.total_contributions ?? 0);
  } else if (kpi.dynamic === "repos") {
    value = `${stats.public_repos ?? 15}+`;
  }

  const valSize = value.length > 7 ? 26 : 32;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(value)} — ${esc(kpi.label)}">
  <defs>
    <clipPath id="kpi-clip-${kpi.id}">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14"/>
    </clipPath>
  </defs>
  <g clip-path="url(#kpi-clip-${kpi.id})">
    <rect width="${W}" height="${H}" fill="${t.surface}"/>
    <!-- Top accent rail -->
    <rect x="0" y="0" width="${W}" height="3.5" fill="${ac.bright}"/>
    <!-- Subtle geometric corner arc -->
    <circle cx="${W + 10}" cy="${H + 14}" r="62" fill="${ac.soft}" opacity="0.65"/>
    <!-- Index number -->
    <text x="${W - 18}" y="29" text-anchor="end" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${ac.bright}" opacity="0.85">${esc(kpi.index)}</text>
    <!-- Main metric -->
    <text x="20" y="54" font-family="${FONT_SANS}" font-size="${valSize}" font-weight="800" letter-spacing="-0.8" fill="${t.text}">${esc(value)}</text>
    <!-- Label -->
    <text x="20" y="80" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${t.text}">${esc(kpi.label)}</text>
    <!-- Sublabel -->
    <text x="20" y="100" font-family="${FONT_SANS}" font-size="11.5" fill="${t.textMuted}">${esc(kpi.sublabel)}</text>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="none" stroke="${t.border}" stroke-width="1.2"/>
</svg>`;
}

// ============================================================================
// 4. ABOUT CARD (1200 x 194)
// ============================================================================
function renderAbout(t) {
  const W = 1200;
  const H = 194;
  const splitX = 772;

  const linesSvg = PROFILE.about.lines
    .map(
      (line, idx) =>
        `<text x="36" y="${74 + idx * 27}" font-family="${FONT_SANS}" font-size="14.8" fill="${t.textSec}">${esc(line)}</text>`
    )
    .join("\n  ");

  const specsSvg = PROFILE.about.specs
    .map((spec, idx) => {
      const y = 50 + idx * 36;
      const divider =
        idx < PROFILE.about.specs.length - 1
          ? `<line x1="${splitX + 30}" y1="${y + 13}" x2="${W - 32}" y2="${y + 13}" stroke="${t.border}" stroke-width="1" opacity="0.7"/>`
          : "";
      return `
      <text x="${splitX + 30}" y="${y}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" letter-spacing="1" fill="${t.textMuted}">${esc(spec.key)}</text>
      <text x="${W - 32}" y="${y}" text-anchor="end" font-family="${FONT_SANS}" font-size="13.5" font-weight="600" fill="${t.text}">${esc(spec.value)}</text>
      ${divider}`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sobre Túlio Celeri">
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="${t.surface}" stroke="${t.border}" stroke-width="1.2"/>
  <!-- Left accent rail -->
  <rect x="0.75" y="24" width="3.5" height="${H - 48}" rx="1.75" fill="${t.primaryBright}"/>
  <!-- Section micro-label -->
  <text x="36" y="40" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.secondaryBright}">${esc(PROFILE.about.label)}</text>
  <!-- Bio paragraphs -->
  ${linesSvg}
  <!-- Vertical architectural separator -->
  <line x1="${splitX}" y1="24" x2="${splitX}" y2="${H - 24}" stroke="${t.border}" stroke-width="1"/>
  <!-- Spec sheet right panel -->
  ${specsSvg}
</svg>`;
}

// ============================================================================
// 5. SECTION HEADINGS (1200 x 52)
// ============================================================================
function renderHeading(t, { code, title, tag, accent = "primary" }) {
  const W = 1200;
  const H = 52;
  const ac = accentColors(t, accent);
  const titleW = Math.ceil(measureText(title, 20, false));
  const tagW = Math.ceil(measureText(tag, 10.5, true));
  const lineStart = 44 + titleW + 18;
  const lineEnd = W - tagW - 22;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
  <rect x="0.75" y="11.75" width="30" height="28.5" rx="7" fill="${ac.soft}" stroke="${ac.border}" stroke-width="1.2"/>
  <text x="15.75" y="30" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" font-weight="700" fill="${ac.bright}">${esc(code)}</text>
  <text x="44" y="32.5" font-family="${FONT_SANS}" font-size="20" font-weight="700" letter-spacing="-0.3" fill="${t.text}">${esc(title)}</text>
  <line x1="${lineStart}" y1="26" x2="${lineEnd}" y2="26" stroke="${t.border}" stroke-width="1.2"/>
  <circle cx="${lineStart}" cy="26" r="2.2" fill="${ac.bright}"/>
  <text x="${W - 4}" y="29.5" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${t.textMuted}">${esc(tag)}</text>
</svg>`;
}

// ============================================================================
// 6. PROJECT CARDS (Featured 590x218 & Compact 390x192)
// ============================================================================
function renderTagRow(t, tags, startX, y, maxRight) {
  let x = startX;
  return tags
    .map((tag) => {
      const tw = Math.ceil(measureText(tag, 11.5, true)) + 20;
      if (x + tw > maxRight) return "";
      const svg = `
      <g transform="translate(${x}, ${y})">
        <rect width="${tw}" height="24" rx="6" fill="${t.tagBg}" stroke="${t.tagBorder}" stroke-width="1"/>
        <text x="${tw / 2}" y="15.8" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="500" fill="${t.textSec}">${esc(tag)}</text>
      </g>`;
      x += tw + 8;
      return svg;
    })
    .join("");
}

function renderFeaturedProject(t, project) {
  const W = 590;
  const H = 218;
  const ac = accentColors(t, project.accent);
  const catW = Math.ceil(measureText(project.category, 10.5, true)) + 20;
  const descLines = wrapText(project.description, W - 76, 13.8, 3);

  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="26" y="${108 + idx * 21}" font-family="${FONT_SANS}" font-size="13.8" fill="${t.textSec}">${esc(line)}</text>`
    )
    .join("\n  ");

  const tagsSvg = renderTagRow(t, project.tags, 26, 174, W - 26);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(project.title)}">
  <defs>
    <clipPath id="proj-clip-${project.id}">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16"/>
    </clipPath>
  </defs>
  <g clip-path="url(#proj-clip-${project.id})">
    <rect width="${W}" height="${H}" fill="${t.surface}"/>
    <!-- Left accent bar -->
    <rect x="0" y="0" width="4.5" height="${H}" fill="${ac.bright}"/>
    <!-- Subtle architectural arc in corner -->
    <path d="M ${W - 110} ${H} Q ${W - 40} ${H - 95} ${W + 20} ${H}" fill="${ac.soft}" opacity="0.55"/>

    <!-- Top row: category badge + external link arrow -->
    <rect x="26" y="22" width="${catW}" height="22" rx="6" fill="${ac.soft}" stroke="${ac.border}" stroke-width="1"/>
    <text x="${26 + catW / 2}" y="36.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.2" font-weight="700" letter-spacing="0.8" fill="${ac.bright}">${esc(project.category)}</text>

    <!-- Crisp arrow icon -->
    <g transform="translate(${W - 42}, 22)" stroke="${t.textMuted}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 14 L14 4 M7 4 H14 V11"/>
    </g>

    <!-- Title -->
    <text x="26" y="76" font-family="${FONT_SANS}" font-size="21" font-weight="700" letter-spacing="-0.4" fill="${t.text}">${esc(project.title)}</text>

    <!-- Description -->
    ${descSvg}

    <!-- Tech tags -->
    ${tagsSvg}
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.2"/>
</svg>`;
}

function renderSecondaryProject(t, project) {
  const W = 390;
  const H = 194;
  const ac = accentColors(t, project.accent);
  const catW = Math.ceil(measureText(project.category, 10, true)) + 18;
  const descLines = wrapText(project.description, W - 58, 13.2, 3);

  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="22" y="${98 + idx * 19.5}" font-family="${FONT_SANS}" font-size="13.2" fill="${t.textSec}">${esc(line)}</text>`
    )
    .join("\n  ");

  const tagsSvg = renderTagRow(t, project.tags, 22, 152, W - 20);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(project.title)}">
  <defs>
    <clipPath id="proj2-clip-${project.id}">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14"/>
    </clipPath>
  </defs>
  <g clip-path="url(#proj2-clip-${project.id})">
    <rect width="${W}" height="${H}" fill="${t.surface}"/>
    <rect x="0" y="0" width="${W}" height="3" fill="${ac.bright}"/>
    <rect x="22" y="20" width="${catW}" height="21" rx="5.5" fill="${ac.soft}" stroke="${ac.border}" stroke-width="1"/>
    <text x="${22 + catW / 2}" y="34" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.8" font-weight="700" letter-spacing="0.7" fill="${ac.bright}">${esc(project.category)}</text>

    <g transform="translate(${W - 38}, 20)" stroke="${t.textMuted}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 13 L13 4 M7 4 H13 V10"/>
    </g>

    <text x="22" y="70" font-family="${FONT_SANS}" font-size="18" font-weight="700" letter-spacing="-0.3" fill="${t.text}">${esc(project.title)}</text>
    ${descSvg}
    ${tagsSvg}
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="none" stroke="${t.border}" stroke-width="1.2"/>
</svg>`;
}

// ============================================================================
// 7. TECH STACK 2x2 BENTO MATRIX (1200 x 326)
// ============================================================================
function renderStack(t) {
  const W = 1200;
  const H = 326;
  const gap = 16;
  const cardW = (W - gap) / 2; // 592
  const cardH = (H - gap) / 2; // 155

  const cardsSvg = PROFILE.stackCategories
    .map((cat, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ox = col * (cardW + gap);
      const oy = row * (cardH + gap);
      const ac = accentColors(t, cat.accent);

      // Flow chips across 2 neat rows inside each panel
      let cx = 24;
      let cy = 62;
      const pills = cat.items
        .map((item) => {
          const pw = Math.ceil(measureText(item, 13, false)) + 34;
          if (cx + pw > cardW - 22) {
            cx = 24;
            cy += 38;
          }
          const pill = `
        <g transform="translate(${cx}, ${cy})">
          <rect width="${pw}" height="30" rx="8" fill="${t.tagBg}" stroke="${t.tagBorder}" stroke-width="1"/>
          <circle cx="13" cy="15" r="2.8" fill="${ac.bright}"/>
          <text x="23" y="19.5" font-family="${FONT_SANS}" font-size="13" font-weight="500" fill="${t.text}">${esc(item)}</text>
        </g>`;
          cx += pw + 10;
          return pill;
        })
        .join("");

      return `
    <g transform="translate(${ox}, ${oy})">
      <rect x="0.75" y="0.75" width="${cardW - 1.5}" height="${cardH - 1.5}" rx="15" fill="${t.surface}" stroke="${t.border}" stroke-width="1.2"/>
      <rect x="24" y="21" width="24" height="22" rx="6" fill="${ac.soft}" stroke="${ac.border}" stroke-width="1"/>
      <text x="36" y="35.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${ac.bright}">${esc(cat.code)}</text>
      <text x="58" y="36" font-family="${FONT_MONO}" font-size="12" font-weight="700" letter-spacing="1.2" fill="${t.text}">${esc(cat.title)}</text>
      <line x1="24" y1="51" x2="${cardW - 24}" y2="51" stroke="${t.border}" stroke-width="1" opacity="0.65"/>
      ${pills}
    </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Stack Tecnológica de Túlio Celeri">
  ${cardsSvg}
</svg>`;
}

// ============================================================================
// 8. HORIZONTAL ARCHITECTURAL TIMELINE (1200 x 268)
// ============================================================================
function renderTimeline(t) {
  const W = 1200;
  const H = 268;
  const railY = 78;
  const xs = [155, 448, 742, 1035];
  const colW = 266;

  const milestonesSvg = PROFILE.timeline
    .map((m, i) => {
      const cx = xs[i];
      const ac = accentColors(t, m.accent);
      const periodW = Math.ceil(measureText(m.period, 11, true)) + 20;
      const lines = wrapText(m.detail, colW - 16, 13, 4);

      const pulse = m.current
        ? `<circle cx="${cx}" cy="${railY}" r="13" fill="none" stroke="${ac.bright}" stroke-width="1.5" class="tl-pulse"/>`
        : "";

      const linesSvg = lines
        .map(
          (line, li) =>
            `<text x="${cx}" y="${152 + li * 19}" text-anchor="middle" font-family="${FONT_SANS}" font-size="13" fill="${t.textSec}">${esc(line)}</text>`
        )
        .join("\n    ");

      return `
    <g>
      <!-- Period pill above rail -->
      <rect x="${cx - periodW / 2}" y="26" width="${periodW}" height="24" rx="6" fill="${ac.soft}" stroke="${ac.border}" stroke-width="1"/>
      <text x="${cx}" y="41.8" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.8" font-weight="700" letter-spacing="0.8" fill="${ac.bright}">${esc(m.period)}</text>
      <!-- Connector from badge to node -->
      <line x1="${cx}" y1="50" x2="${cx}" y2="${railY - 8}" stroke="${t.borderStrong}" stroke-width="1.2"/>
      <!-- Node -->
      ${pulse}
      <circle cx="${cx}" cy="${railY}" r="7.5" fill="${t.surface}" stroke="${ac.bright}" stroke-width="2.6"/>
      <circle cx="${cx}" cy="${railY}" r="3" fill="${ac.bright}"/>
      <!-- Vertical guide down to title -->
      <line x1="${cx}" y1="${railY + 8}" x2="${cx}" y2="108" stroke="${t.border}" stroke-width="1.2"/>
      <!-- Title & details -->
      <text x="${cx}" y="128" text-anchor="middle" font-family="${FONT_SANS}" font-size="16" font-weight="700" fill="${t.text}">${esc(m.title)}</text>
      ${linesSvg}
    </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Trajetória Acadêmica e Técnica">
  <defs>
    <linearGradient id="tl-rail" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.primaryBright}"/>
      <stop offset="55%" stop-color="${t.primary}"/>
      <stop offset="100%" stop-color="${t.secondaryBright}"/>
    </linearGradient>
    <style>
      @keyframes tlPulse {
        0%, 100% { opacity: 0.65; }
        50% { opacity: 0.12; }
      }
      .tl-pulse {
        animation: tlPulse 2.6s ease-in-out infinite;
      }
    </style>
  </defs>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="${t.surface}" stroke="${t.border}" stroke-width="1.2"/>
  <!-- Full-width subtle rail + glowing active beam -->
  <line x1="48" y1="${railY}" x2="${W - 48}" y2="${railY}" stroke="${t.border}" stroke-width="2"/>
  <line x1="${xs[0]}" y1="${railY}" x2="${xs[xs.length - 1]}" y2="${railY}" stroke="url(#tl-rail)" stroke-width="3" stroke-linecap="round"/>

  ${milestonesSvg}
</svg>`;
}

// ============================================================================
// 9. ORIGINAL ANIMATED CONTRIBUTION VISUALIZATION: "HORIZONTE DE CONTRIBUIÇÕES"
//    (1200 x 308) — 52-week Architectural Grid + Animated Blueprint Scanner
//                   + 12-Month Brasília Skyline Activity Profile
// ============================================================================
function computeContributionStats(stats) {
  const days = Array.isArray(stats.days) ? stats.days : [];
  let activeDays = 0;
  let longestStreak = 0;
  let currentStreak = 0;

  for (const d of days) {
    if (d.level > 0) {
      activeDays += 1;
      currentStreak += 1;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }

  // Group into weeks (Sunday = 0 ... Saturday = 6)
  const weeks = [];
  let week = new Array(7).fill(null);
  for (const d of days) {
    const dt = new Date(`${d.date}T12:00:00Z`);
    const dow = dt.getUTCDay();
    if (dow === 0 && week.some((x) => x !== null)) {
      weeks.push(week);
      week = new Array(7).fill(null);
    }
    week[dow] = d;
  }
  if (week.some((x) => x !== null)) weeks.push(week);
  const recentWeeks = weeks.slice(-53);

  // Aggregate last 12 months by active days & weighted activity score
  const monthMap = new Map();
  const PT_MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  for (const d of days) {
    const ym = d.date.slice(0, 7);
    if (!monthMap.has(ym)) {
      const mIdx = parseInt(ym.slice(5, 7), 10) - 1;
      monthMap.set(ym, { ym, label: PT_MONTHS[mIdx] || ym, active: 0, score: 0 });
    }
    const entry = monthMap.get(ym);
    if (d.level > 0) {
      entry.active += 1;
      entry.score += d.level;
    }
  }
  const months = Array.from(monthMap.values()).slice(-12);

  return {
    total: stats.total_contributions ?? 0,
    activeDays,
    longestStreak,
    updatedAt: stats.updated_at || new Date().toISOString().slice(0, 10),
    weeks: recentWeeks,
    months,
  };
}

function renderContributionsHorizon(t, stats) {
  const W = 1200;
  const H = 314;
  const c = computeContributionStats(stats);

  // 53-week grid geometry
  const gridX = 48;
  const gridY = 62;
  const cellW = 16;
  const cellH = 12;
  const gapX = 5;
  const gapY = 4;
  const cycleSec = 18;

  // 1. Build static recessed blueprint grid slots + collect all active commit nodes
  const baseGridSvg = [];
  const activeByCol = [];

  c.weeks.forEach((week, wi) => {
    const colNodes = [];
    week.forEach((day, di) => {
      if (!day) return;
      const x = gridX + wi * (cellW + gapX);
      const y = gridY + di * (cellH + gapY);
      const cx = x + cellW / 2;
      const cy = y + cellH / 2;
      const lvl = Math.max(0, Math.min(4, day.level || 0));

      // Recessed empty slot always visible underneath (revealed once commit is harvested)
      baseGridSvg.push(
        `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="2.8" fill="${t.heat[0]}" opacity="0.72"/>`
      );

      if (lvl > 0) {
        colNodes.push({
          date: day.date,
          ym: day.date.slice(0, 7),
          wi,
          di,
          x,
          y,
          cx,
          cy,
          lvl,
          fill: t.heat[lvl],
        });
      }
    });
    if (colNodes.length) activeByCol.push(colNodes);
  });

  // 2. Order active commits along a smooth serpentine AI path across columns
  const pathNodes = [];
  let prevY = gridY;
  for (const col of activeByCol) {
    const distTop = Math.abs(col[0].cy - prevY);
    const distBot = Math.abs(col[col.length - 1].cy - prevY);
    const ordered = distBot < distTop ? [...col].reverse() : col;
    for (const n of ordered) {
      pathNodes.push(n);
      prevY = n.cy;
    }
  }

  // 3. Build clamped Catmull-Rom -> Cubic Bezier curve through all active commits
  const N = pathNodes.length;
  const minY = gridY + 2;
  const maxY = gridY + 7 * (cellH + gapY) - gapY - 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function evalCubic(p0, p1, p2, p3, u) {
    const mu = 1 - u;
    const x =
      mu * mu * mu * p0.x +
      3 * mu * mu * u * p1.x +
      3 * mu * u * u * p2.x +
      u * u * u * p3.x;
    const y =
      mu * mu * mu * p0.y +
      3 * mu * mu * u * p1.y +
      3 * mu * u * u * p2.y +
      u * u * u * p3.y;
    return { x, y };
  }

  const bezierSegs = [];
  const cumDist = [0];
  const cumWeight = [0];

  for (let i = 0; i < N - 1; i++) {
    const prev = pathNodes[Math.max(0, i - 1)];
    const curr = pathNodes[i];
    const next = pathNodes[i + 1];
    const after = pathNodes[Math.min(N - 1, i + 2)];

    const p0 = { x: curr.cx, y: curr.cy };
    const p3 = { x: next.cx, y: next.cy };
    const chord = Math.hypot(p3.x - p0.x, p3.y - p0.y);
    const maxHandle = chord * 0.34;

    // Clamped Catmull-Rom tangents so curves stay sleek without wild vertical overshoots
    let t1x = (next.cx - prev.cx) / 6;
    let t1y = (next.cy - prev.cy) / 6;
    const t1Len = Math.hypot(t1x, t1y);
    if (t1Len > maxHandle && t1Len > 0) {
      t1x = (t1x / t1Len) * maxHandle;
      t1y = (t1y / t1Len) * maxHandle;
    }

    let t2x = (after.cx - curr.cx) / 6;
    let t2y = (after.cy - curr.cy) / 6;
    const t2Len = Math.hypot(t2x, t2y);
    if (t2Len > maxHandle && t2Len > 0) {
      t2x = (t2x / t2Len) * maxHandle;
      t2y = (t2y / t2Len) * maxHandle;
    }

    const p1 = { x: p0.x + t1x, y: clamp(p0.y + t1y, minY, maxY) };
    const p2 = { x: p3.x - t2x, y: clamp(p3.y - t2y, minY, maxY) };

    // Measure accurate arc length via 8-step subdivision + capture midpoint for smooth probe flight
    const steps = 8;
    let segLen = 0;
    let halfLen = 0;
    let prevPt = p0;
    let midPt = p0;
    for (let s = 1; s <= steps; s++) {
      const pt = evalCubic(p0, p1, p2, p3, s / steps);
      segLen += Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y);
      if (s === steps / 2) {
        midPt = pt;
        halfLen = segLen;
      }
      prevPt = pt;
    }

    bezierSegs.push({ p0, p1, p2, p3, segLen, midPt, halfLen });
    cumDist.push(cumDist[i] + segLen);
    cumWeight.push(cumWeight[i] + segLen + 16);
  }

  const totalDist = Math.max(1, cumDist[N - 1] || 1);
  const totalWeight = Math.max(1, cumWeight[N - 1] || 1);

  const START_PCT = 2.0;
  const END_PCT = 84.0;
  const SPAN_PCT = END_PCT - START_PCT;

  const nodeTimings = pathNodes.map((n, i) => {
    const frac = N <= 1 ? 0 : cumWeight[i] / totalWeight;
    return START_PCT + frac * SPAN_PCT;
  });

  // 4. Quantize commit harvest animations into compact buckets (works cleanly for any commit count)
  const BUCKETS = 64;
  const usedBuckets = new Set();
  const activeCellsSvg = [];
  const sparksSvg = [];

  pathNodes.forEach((n, i) => {
    const pct = nodeTimings[i];
    const bIdx = Math.max(
      0,
      Math.min(BUCKETS - 1, Math.round(((pct - START_PCT) / SPAN_PCT) * (BUCKETS - 1)))
    );
    usedBuckets.add(bIdx);

    const isPeak = n.lvl === 4;
    const strokeAttr = isPeak ? ` stroke="${t.secondaryBright}" stroke-width="0.9"` : "";
    const sparkColor = isPeak ? t.secondaryBright : t.primaryBright;

    // Centered at (0,0) inside translate(cx,cy) so CSS scale() works around exact center in all browsers
    activeCellsSvg.push(
      `<g transform="translate(${n.cx},${n.cy})"><rect x="${-cellW / 2}" y="${-cellH / 2}" width="${cellW}" height="${cellH}" rx="2.8" fill="${n.fill}"${strokeAttr} class="hv-${bIdx}"/></g>`
    );

    // Expanding capture diamond/ring spark triggered when the AI Probe consumes this commit
    sparksSvg.push(
      `<g transform="translate(${n.cx},${n.cy})"><rect x="${-cellW / 2 - 1}" y="${-cellH / 2 - 1}" width="${cellW + 2}" height="${cellH + 2}" rx="4" fill="none" stroke="${sparkColor}" stroke-width="${isPeak ? "2" : "1.5"}" class="sp-${bIdx}"/></g>`
    );
  });

  // Generate compact bucket keyframes
  const bucketCss = [];
  for (const bIdx of Array.from(usedBuckets).sort((a, b) => a - b)) {
    const pk = START_PCT + (bIdx / (BUCKETS - 1)) * SPAN_PCT;
    const pre = Math.max(0.1, pk - 0.5).toFixed(2);
    const pop = Math.min(87.5, pk + 0.35).toFixed(2);
    const gone = Math.min(89.0, pk + 1.8).toFixed(2);
    const spPre = Math.max(0.1, pk - 0.15).toFixed(2);
    const spMid = Math.min(88.0, pk + 0.55).toFixed(2);
    const spEnd = Math.min(90.5, pk + 2.8).toFixed(2);

    bucketCss.push(`
      @keyframes hv${bIdx} {
        0%, ${pre}% { opacity: 1; transform: scale(1); }
        ${pop}% { opacity: 1; transform: scale(1.36); }
        ${gone}%, 91% { opacity: 0; transform: scale(0.08); }
        96.5%, 100% { opacity: 1; transform: scale(1); }
      }
      .hv-${bIdx} { animation: hv${bIdx} ${cycleSec}s linear infinite; }
      @keyframes sp${bIdx} {
        0%, ${spPre}% { opacity: 0; transform: scale(0.5); }
        ${spMid}% { opacity: 0.95; transform: scale(1.35); }
        ${spEnd}%, 100% { opacity: 0; transform: scale(2.05); }
      }
      .sp-${bIdx} { animation: sp${bIdx} ${cycleSec}s ease-out infinite; }`);
  }

  // 5. Build curved AI Probe flight + 4-layer tapering fading comet tail
  // Strictly positive stroke-dashoffset math:
  //   gap = totalDist + 240, period P = K + gap, dashoffset(s) = P + K - s
  //   places the single dash cleanly on [s - K, s] directly behind the Probe!
  const COMET_LAYERS = [
    { id: "mist", len: 185, width: 1.5, color: t.primaryBright, opacity: t.name === "dark" ? 0.28 : 0.24 },
    { id: "glow", len: 105, width: 6.2, color: t.primaryBright, opacity: t.name === "dark" ? 0.16 : 0.12 },
    { id: "body", len: 102, width: 2.5, color: t.primaryBright, opacity: t.name === "dark" ? 0.65 : 0.58 },
    { id: "head", len: 42, width: 3.1, color: t.secondaryBright, opacity: 0.96 },
  ];

  let trailPathD = "";
  let probeFlightCss = "";
  let cometCss = "";
  let cometPathsSvg = "";

  if (N > 0) {
    const first = pathNodes[0];
    const last = pathNodes[N - 1];

    // Smooth SVG cubic Bezier path string
    const dParts = [`M ${first.cx.toFixed(1)} ${first.cy.toFixed(1)}`];
    for (const seg of bezierSegs) {
      dParts.push(
        `C ${seg.p1.x.toFixed(1)} ${seg.p1.y.toFixed(1)}, ${seg.p2.x.toFixed(1)} ${seg.p2.y.toFixed(1)}, ${seg.p3.x.toFixed(1)} ${seg.p3.y.toFixed(1)}`
      );
    }
    trailPathD = dParts.join(" ");

    // Build synchronized waypoints (including curve midpoints on longer arcs so Probe glides on the curve)
    const waypoints = [{ pct: START_PCT, x: first.cx, y: first.cy, s: 0 }];
    for (let i = 0; i < N - 1; i++) {
      const seg = bezierSegs[i];
      const pStart = nodeTimings[i];
      const pEnd = nodeTimings[i + 1];
      if (seg.segLen > 34) {
        waypoints.push({
          pct: (pStart + pEnd) / 2,
          x: seg.midPt.x,
          y: seg.midPt.y,
          s: cumDist[i] + seg.halfLen,
        });
      }
      waypoints.push({
        pct: pEnd,
        x: pathNodes[i + 1].cx,
        y: pathNodes[i + 1].cy,
        s: cumDist[i + 1],
      });
    }

    const probeStops = [
      `0% { transform: translate(${first.cx.toFixed(1)}px, ${first.cy.toFixed(1)}px); opacity: 0; }`,
      ...waypoints.map(
        (wp) =>
          `${wp.pct.toFixed(2)}% { transform: translate(${wp.x.toFixed(1)}px, ${wp.y.toFixed(1)}px); opacity: 1; }`
      ),
      `88.5% { transform: translate(${last.cx.toFixed(1)}px, ${last.cy.toFixed(1)}px); opacity: 1; }`,
      `92.0% { transform: translate(${last.cx.toFixed(1)}px, ${last.cy.toFixed(1)}px); opacity: 0; }`,
      `100% { transform: translate(${first.cx.toFixed(1)}px, ${first.cy.toFixed(1)}px); opacity: 0; }`,
    ];
    probeFlightCss = `@keyframes probeFlight {\n        ${probeStops.join("\n        ")}\n      }`;

    const gap = Math.ceil(totalDist + 240);
    const cometCssParts = [];
    const cometPathParts = [];

    for (const layer of COMET_LAYERS) {
      const K = layer.len;
      const P = K + gap;
      const off = (s) => (P + K - s).toFixed(1);
      const fadeInPct = waypoints.length > 1
        ? Math.min(START_PCT + 0.6, (START_PCT + waypoints[1].pct) / 2)
        : START_PCT + 0.6;
      const fadeInS = waypoints.length > 1
        ? Math.min(18, waypoints[1].s / 2)
        : 0;
      const stops = [
        `0%, ${START_PCT.toFixed(2)}% { stroke-dashoffset: ${off(0)}; opacity: 0; }`,
        `${fadeInPct.toFixed(2)}% { stroke-dashoffset: ${off(fadeInS)}; opacity: ${layer.opacity}; }`,
        ...waypoints.slice(1).map(
          (wp) =>
            `${wp.pct.toFixed(2)}% { stroke-dashoffset: ${off(wp.s)}; opacity: ${layer.opacity}; }`
        ),
        // Tail smoothly catches up and absorbs into the Probe at the final commit
        `87.8% { stroke-dashoffset: ${off(totalDist + K)}; opacity: 0; }`,
        `100% { stroke-dashoffset: ${off(totalDist + K)}; opacity: 0; }`,
      ];
      cometCssParts.push(`
      @keyframes comet-${layer.id} {
        ${stops.join("\n        ")}
      }
      .comet-${layer.id} {
        stroke-dasharray: ${K} ${gap};
        animation: comet-${layer.id} ${cycleSec}s linear infinite;
      }`);
      cometPathParts.push(
        `<path d="${trailPathD}" fill="none" stroke="${layer.color}" stroke-width="${layer.width}" stroke-linecap="round" stroke-linejoin="round" class="comet-${layer.id}"/>`
      );
    }

    cometCss = cometCssParts.join("\n");
    cometPathsSvg = cometPathParts.join("\n    ");
  }

  // 6. 12-Month Skyline Bars that dynamically rise as the AI Probe harvests each month!
  const skyX = 48;
  const skyTop = 204;
  const skyH = 66;
  const skyBase = skyTop + skyH; // 270
  const skyW = 1104;
  const maxScore = Math.max(1, ...c.months.map((m) => m.score));
  const barSlot = skyW / Math.max(1, c.months.length);

  // Map each YYYY-MM to the first & last probe arrival percentage in that month
  const monthTimingMap = new Map();
  pathNodes.forEach((n, i) => {
    const pct = nodeTimings[i];
    if (!monthTimingMap.has(n.ym)) {
      monthTimingMap.set(n.ym, { start: pct, end: pct });
    } else {
      monthTimingMap.get(n.ym).end = pct;
    }
  });

  const barsSvg = [];
  const barCss = [];
  const curvePts = [];

  c.months.forEach((m, idx) => {
    const ratio = m.score / maxScore;
    const bh = Math.max(4, Math.round(ratio * (skyH - 12)));
    const bw = Math.min(54, Math.round(barSlot * 0.56));
    const bx = Math.round(skyX + idx * barSlot + (barSlot - bw) / 2);
    const by = skyBase - bh;
    const cx = bx + bw / 2;
    const isPeak = m.score === maxScore && m.score > 0;
    const fill = isPeak ? t.secondaryBright : m.score > 0 ? t.primaryBright : t.border;

    curvePts.push([cx, by]);

    if (m.score > 0 && monthTimingMap.has(m.ym)) {
      const mt = monthTimingMap.get(m.ym);
      const sPct = Math.max(1.5, mt.start - 0.6).toFixed(2);
      const ePct = Math.min(87.0, Math.max(mt.end + 1.2, mt.start + 2.8)).toFixed(2);
      const baseOp = isPeak ? "0.94" : "0.74";
      barCss.push(`
      @keyframes mb${idx} {
        0%, ${sPct}% { transform: scaleY(0.14); opacity: 0.25; }
        ${ePct}%, 91% { transform: scaleY(1); opacity: ${baseOp}; }
        96.5%, 100% { transform: scaleY(0.14); opacity: 0.25; }
      }
      .mb-${idx} { animation: mb${idx} ${cycleSec}s ease-out infinite; }`);

      // Anchored at baseline (0,0) inside translate(bx, skyBase) so scaleY grows cleanly UPWARD
      barsSvg.push(`
      <g transform="translate(${bx},${skyBase})">
        <rect x="0" y="${-bh}" width="${bw}" height="${bh}" rx="3" fill="${fill}" class="mb-${idx}"/>
      </g>
      <text x="${cx}" y="${skyBase + 16}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${isPeak ? t.secondaryBright : t.textMuted}">${esc(m.label)}</text>
      <text x="${cx}" y="${by - 5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" fill="${isPeak ? t.secondaryBright : t.textMuted}">${m.active}d</text>`);
    } else {
      barsSvg.push(`
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="${fill}" opacity="0.30"/>
      <text x="${cx}" y="${skyBase + 16}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${t.textMuted}">${esc(m.label)}</text>`);
    }
  });

  const horizonPath = curvePts.length
    ? "M " + curvePts.map(([x, y]) => `${x} ${y}`).join(" L ")
    : "";

  const legendX = W - 216;
  const legendSquares = t.heat
    .map(
      (col, idx) =>
        `<rect x="${legendX + 46 + idx * 16}" y="292" width="11" height="11" rx="2.5" fill="${col}"/>`
    )
    .join("");

  const summaryText = `${c.total} contribuições  ·  ${c.activeDays} dias ativos  ·  maior sequência: ${c.longestStreak}d`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sonda Neural de Contribuições de ${esc(PROFILE.username)}: ${c.total} contribuições nos últimos 365 dias">
  <defs>
    <linearGradient id="probe-trail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.primaryBright}"/>
      <stop offset="60%" stop-color="${t.primary}"/>
      <stop offset="100%" stop-color="${t.secondaryBright}"/>
    </linearGradient>
    <radialGradient id="probe-aura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${t.secondaryBright}" stop-opacity="0.85"/>
      <stop offset="45%" stop-color="${t.primaryBright}" stop-opacity="0.40"/>
      <stop offset="100%" stop-color="${t.primaryBright}" stop-opacity="0"/>
    </radialGradient>
    <style>
      @keyframes probeSpin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      @keyframes probeBreathe {
        0%, 100% { transform: scale(0.92); opacity: 0.82; }
        50% { transform: scale(1.18); opacity: 1; }
      }
      .probe-reticle { animation: probeSpin 3.6s linear infinite; }
      .probe-aura { animation: probeBreathe 1.4s ease-in-out infinite; }
      ${probeFlightCss}
      .ai-probe { animation: probeFlight ${cycleSec}s linear infinite; }
      ${cometCss}
      ${bucketCss.join("")}
      ${barCss.join("")}
    </style>
  </defs>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="${t.surface}" stroke="${t.border}" stroke-width="1.2"/>

  <!-- Header row -->
  <rect x="24" y="20" width="3.5" height="16" rx="1.75" fill="${t.secondaryBright}"/>
  <text x="36" y="32.5" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" letter-spacing="1.3" fill="${t.text}">SONDA NEURAL DE CONTRIBUIÇÕES  ·  @${esc(PROFILE.username)}</text>
  <text x="${W - 28}" y="32.5" text-anchor="end" font-family="${FONT_MONO}" font-size="11" font-weight="600" fill="${t.primaryBright}">${esc(summaryText)}</text>

  <!-- 1. Static recessed grid slots -->
  <g>
    ${baseGridSvg.join("\n    ")}
  </g>

  <!-- 2. Layered smooth Bezier comet tail fading behind the AI Probe -->
  <g>
    ${cometPathsSvg}
  </g>

  <!-- 3. Harvestable active commit blocks -->
  <g>
    ${activeCellsSvg.join("\n    ")}
  </g>

  <!-- 4. Capture shockwave sparks -->
  <g>
    ${sparksSvg.join("\n    ")}
  </g>

  <!-- 5. Autonomous AI Probe (gliding from commit to commit) -->
  ${
    N > 0
      ? `<g class="ai-probe">
    <circle cx="0" cy="0" r="20" fill="url(#probe-aura)" class="probe-aura"/>
    <g class="probe-reticle">
      <circle cx="0" cy="0" r="11.5" fill="none" stroke="${t.secondaryBright}" stroke-width="1.4" stroke-dasharray="6 4"/>
      <line x1="-15" y1="0" x2="-11" y2="0" stroke="${t.primaryBright}" stroke-width="1.3"/>
      <line x1="11" y1="0" x2="15" y2="0" stroke="${t.primaryBright}" stroke-width="1.3"/>
      <line x1="0" y1="-15" x2="0" y2="-11" stroke="${t.primaryBright}" stroke-width="1.3"/>
      <line x1="0" y1="11" x2="0" y2="15" stroke="${t.primaryBright}" stroke-width="1.3"/>
    </g>
    <polygon points="0,-7.5 7.5,0 0,7.5 -7.5,0" fill="${t.secondaryBright}" stroke="#FFFFFF" stroke-width="1.2"/>
    <circle cx="0" cy="0" r="2.6" fill="#FFFFFF"/>
  </g>`
      : ""
  }

  <!-- Divider between matrix and synthesized skyline -->
  <line x1="48" y1="184" x2="${W - 48}" y2="184" stroke="${t.border}" stroke-width="1" stroke-dasharray="3 4"/>
  <text x="48" y="198" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="1.2" fill="${t.textMuted}">SÍNTESE MENSAL DE ATIVIDADE (DIAS ATIVOS / 12 MESES)</text>

  <!-- 6. 12-Month Skyline Bars rising as commits are harvested -->
  <line x1="48" y1="${skyBase}" x2="${W - 48}" y2="${skyBase}" stroke="${t.borderStrong}" stroke-width="1"/>
  ${barsSvg.join("")}
  ${horizonPath ? `<path d="${horizonPath}" fill="none" stroke="${t.secondaryBright}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="3 4" opacity="0.38"/>` : ""}

  <!-- Bottom metadata & legend -->
  <text x="48" y="301" font-family="${FONT_MONO}" font-size="9.8" fill="${t.textMuted}">DADOS REAIS DO GITHUB  ·  ATUALIZADO EM ${esc(c.updatedAt)}</text>
  <text x="${legendX + 40}" y="301" text-anchor="end" font-family="${FONT_MONO}" font-size="9.8" fill="${t.textMuted}">Menos</text>
  ${legendSquares}
  <text x="${legendX + 132}" y="301" font-family="${FONT_MONO}" font-size="9.8" fill="${t.textMuted}">Mais</text>
</svg>`;
}

// ============================================================================
// 10. CTA FOOTER CARD (1200 x 146)
// ============================================================================
function renderFooter(t) {
  const W = 1200;
  const H = 146;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(PROFILE.footer.headline)}">
  <defs>
    <linearGradient id="footer-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.primary}" stop-opacity="${t.name === "dark" ? "0.14" : "0.07"}"/>
      <stop offset="55%" stop-color="${t.surface}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${t.secondary}" stop-opacity="${t.name === "dark" ? "0.12" : "0.07"}"/>
    </linearGradient>
    <clipPath id="footer-clip">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16"/>
    </clipPath>
  </defs>
  <g clip-path="url(#footer-clip)">
    <rect width="${W}" height="${H}" fill="${t.surface}"/>
    <rect width="${W}" height="${H}" fill="url(#footer-grad)"/>
    <!-- Subtle mirrored Brasília arches on right -->
    <path d="M 880 ${H} Q 1000 32 1120 ${H}" fill="none" stroke="${t.primaryBright}" stroke-width="1.3" opacity="0.28"/>
    <path d="M 960 ${H} Q 1080 48 1200 ${H}" fill="none" stroke="${t.secondaryBright}" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.32"/>

    <text x="40" y="54" font-family="${FONT_SANS}" font-size="24" font-weight="800" letter-spacing="-0.5" fill="${t.text}">${esc(PROFILE.footer.headline)}</text>
    <text x="40" y="84" font-family="${FONT_SANS}" font-size="14.5" fill="${t.textSec}">${esc(PROFILE.footer.subtext)}</text>

    <line x1="40" y1="106" x2="220" y2="106" stroke="${t.primaryBright}" stroke-width="2" opacity="0.7"/>
    <text x="${W - 36}" y="124" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.4" fill="${t.textMuted}">${esc(PROFILE.footer.stamp)}</text>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.2"/>
</svg>`;
}

// ============================================================================
// FETCH LIVE GITHUB DATA (optional --fetch flag for GitHub Actions)
// ============================================================================
async function fetchLiveStats(username) {
  const headers = { "User-Agent": "TulioCeleri-Profile-Builder" };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const [userRes, contribRes] = await Promise.all([
    fetch(`https://api.github.com/users/${username}`, { headers }),
    fetch(`https://github.com/users/${username}/contributions`, { headers }),
  ]);

  if (!userRes.ok) throw new Error(`GitHub user API failed: ${userRes.status}`);
  if (!contribRes.ok) throw new Error(`GitHub contributions failed: ${contribRes.status}`);

  const user = await userRes.json();
  const html = await contribRes.text();

  const totalMatch = html.match(/([\d,.]+)\s+contributions/i);
  const total = totalMatch ? parseInt(totalMatch[1].replace(/[^\d]/g, ""), 10) : 0;

  const days = [];
  const cellRe = /data-date="([^"]+)"[^>]*data-level="(\d)"/g;
  let m;
  while ((m = cellRe.exec(html)) !== null) {
    days.push({ date: m[1], level: parseInt(m[2], 10) });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  const payload = {
    username,
    total_contributions: total,
    public_repos: user.public_repos ?? 15,
    followers: user.followers ?? 0,
    updated_at: new Date().toISOString().slice(0, 10),
    days,
  };

  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(payload, null, 2) + "\n", "utf8");
  return payload;
}

function loadStats() {
  if (!fs.existsSync(DATA_FILE)) {
    return {
      username: PROFILE.username,
      total_contributions: 0,
      public_repos: 15,
      followers: 0,
      updated_at: new Date().toISOString().slice(0, 10),
      days: [],
    };
  }
  const raw = fs.readFileSync(DATA_FILE, "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(raw);
}

// ============================================================================
// MAIN BUILD PIPELINE
// ============================================================================
async function main() {
  const shouldFetch = process.argv.includes("--fetch");
  let stats;
  if (shouldFetch) {
    console.log(`Fetching live GitHub stats for ${PROFILE.username}...`);
    stats = await fetchLiveStats(PROFILE.username);
  } else {
    stats = loadStats();
  }

  let totalFiles = 0;

  for (const [themeName, theme] of Object.entries(THEMES)) {
    const outDir = path.join(ASSETS_DIR, themeName);
    fs.mkdirSync(outDir, { recursive: true });

    const write = (filename, content) => {
      fs.writeFileSync(path.join(outDir, filename), content.trim() + "\n", "utf8");
      totalFiles += 1;
    };

    // Hero
    write("hero.svg", renderHero(theme));

    // Action Pills
    write("pill-github.svg", renderPill(theme, { icon: "github", label: `GitHub · @${PROFILE.username}`, accent: "primary" }));
    write("pill-repos.svg", renderPill(theme, { icon: "repos", label: "Repositórios", accent: "neutral" }));
    write("pill-linkedin.svg", renderPill(theme, { icon: "linkedin", label: "LinkedIn", accent: "neutral" }));
    write("pill-email.svg", renderPill(theme, { icon: "email", label: "E-mail", accent: "secondary" }));

    // KPI Cards
    for (const kpi of PROFILE.kpis) {
      write(`kpi-${kpi.id}.svg`, renderKpiCard(theme, kpi, stats));
    }

    // About
    write("about.svg", renderAbout(theme));

    // Headings
    write("heading-projetos.svg", renderHeading(theme, { code: "01", title: "Projetos em Destaque", tag: "SELEÇÃO DE SISTEMAS", accent: "primary" }));
    write("heading-stack.svg", renderHeading(theme, { code: "02", title: "Stack Tecnológica", tag: "ECOSSISTEMA TÉCNICO", accent: "secondary" }));
    write("heading-trajetoria.svg", renderHeading(theme, { code: "03", title: "Trajetória & Formação", tag: "LINHA DO TEMPO", accent: "primary" }));
    write("heading-atividade.svg", renderHeading(theme, { code: "04", title: "Pulso de Contribuições", tag: "ÚLTIMOS 365 DIAS", accent: "secondary" }));

    // Featured Projects (2x2)
    for (const proj of PROFILE.featuredProjects) {
      write(`project-${proj.id}.svg`, renderFeaturedProject(theme, proj));
    }

    // Secondary Projects (1x3)
    for (const proj of PROFILE.secondaryProjects) {
      write(`project-${proj.id}.svg`, renderSecondaryProject(theme, proj));
    }

    // Stack & Timeline
    write("stack.svg", renderStack(theme));
    write("timeline.svg", renderTimeline(theme));

    // Animated Contribution Horizon
    write("contributions-horizon.svg", renderContributionsHorizon(theme, stats));

    // Footer CTA
    write("footer.svg", renderFooter(theme));
  }

  console.log(`Generated ${totalFiles} SVG assets across assets/dark and assets/light.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
