#!/usr/bin/env node
/**
 * Dynamic GitHub Profile README & Full Animated Bento/Linear SVG Suite
 * Zero external dependencies — runs on Node 20+ (built-in fetch).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT, "assets");
const README_PATH = path.join(ROOT, "README.md");

const CONFIG = {
  username: process.env.GITHUB_USERNAME || "miiidev",
  displayName: "Ahmad Syahmi",
  handle: "@miiidev",
  subtitle: "CS Student (IIUM) · AI/ML & Full-Stack Builder",
  chips: ["AI/ML & PyTorch", "TypeScript · Rust · Python", "Kuala Lumpur, MY"],
  focusLine: "Systems Tooling · AI/ML · Web Engineering",
  fallbackProject: "rikugan",
  topReposCount: 4,
  exploringCount: 3,
  stackGroups: [
    {
      title: "LANGUAGES",
      accent: "#58A6FF",
      items: [
        { name: "TypeScript", color: "#3178C6" },
        { name: "Rust", color: "#DEA584" },
        { name: "Python", color: "#3572A5" },
        { name: "JavaScript", color: "#F1E05A" },
        { name: "C++", color: "#F34B7D" },
        { name: "Java", color: "#B07219" },
      ],
    },
    {
      title: "AI & FRAMEWORKS",
      accent: "#A371F7",
      items: [
        { name: "PyTorch", color: "#EE4C2C" },
        { name: "FastAPI", color: "#009688" },
        { name: "TensorFlow", color: "#FF6F00" },
        { name: "scikit-learn", color: "#F7931E" },
        { name: "Astro", color: "#FF5A03" },
        { name: "CUDA", color: "#76B900" },
      ],
    },
    {
      title: "DATA & INFRA",
      accent: "#3FB950",
      items: [
        { name: "MySQL", color: "#4479A1" },
        { name: "MongoDB", color: "#4EA94B" },
        { name: "Firebase", color: "#FFCA28" },
        { name: "Vercel", color: "#8B949E" },
        { name: "Render", color: "#46E3B7" },
        { name: "Git", color: "#F05033" },
      ],
    },
  ],
  socials: [
    {
      id: "x",
      label: "X / Twitter",
      handle: "@MiiTryCodeStuff",
      url: "https://x.com/MiiTryCodeStuff",
      accent: "#58A6FF",
    },
    {
      id: "tiktok",
      label: "TikTok",
      handle: "@miiicodestuff",
      url: "https://tiktok.com/@miiicodestuff",
      accent: "#F472B6",
    },
    {
      id: "email",
      label: "Email",
      handle: "ahmad.syahmi3211@gmail.com",
      url: "mailto:ahmad.syahmi3211@gmail.com",
      accent: "#3FB950",
    },
  ],
};

const LANG_COLORS = {
  Python: "#3572A5",
  JavaScript: "#F1E05A",
  TypeScript: "#3178C6",
  "C++": "#F34B7D",
  C: "#555555",
  Java: "#B07219",
  HTML: "#E34C26",
  CSS: "#563D7C",
  "Jupyter Notebook": "#DA5B0B",
  Shell: "#89E051",
  Go: "#00ADD8",
  Rust: "#DEA584",
  Vue: "#41B883",
  Svelte: "#FF3E00",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  PHP: "#4F5D95",
  Dart: "#00B4AB",
  Astro: "#FF5A03",
  CUDA: "#76B900",
  Default: "#8B949E",
};

const THEMES = {
  dark: {
    bg: "#0D1117",
    cardBg: "#11161F",
    cardBgAlt: "#141B26",
    border: "#232B38",
    borderSoft: "#1B222D",
    textPrimary: "#F0F6FC",
    textSecondary: "#8B949E",
    textMuted: "#6E7681",
    accent: "#58A6FF",
    accentGlow: "#388BFD",
    green: "#3FB950",
    greenBg: "#12261E",
    greenBorder: "#1E462F",
    star: "#E3B341",
    chipBg: "#161D28",
    chipBorder: "#263040",
    chipText: "#C9D1D9",
    gridDot: "#242D3B",
    guideLine: "#1C2330",
    barTrack: "#1B222D",
    beamMid: "#58A6FF",
  },
  light: {
    bg: "#FFFFFF",
    cardBg: "#F8FAFC",
    cardBgAlt: "#F1F5F9",
    border: "#E2E8F0",
    borderSoft: "#EDF2F7",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    textMuted: "#64748B",
    accent: "#2563EB",
    accentGlow: "#60A5FA",
    green: "#16A34A",
    greenBg: "#DCFCE7",
    greenBorder: "#BBF7D0",
    star: "#D97706",
    chipBg: "#FFFFFF",
    chipBorder: "#E2E8F0",
    chipText: "#334155",
    gridDot: "#CBD5E1",
    guideLine: "#E2E8F0",
    barTrack: "#E2E8F0",
    beamMid: "#2563EB",
  },
};

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function truncate(str = "", max = 72) {
  const clean = String(str || "").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trimEnd() + "…";
}

function wrapText(text = "", maxChars = 48, maxLines = 2) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ["No description provided."];
  const lines = [];
  let current = "";
  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (lines.length === maxLines - 1) {
        lines.push(truncate(next, maxChars));
        return lines;
      }
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function formatRelativeTime(isoDate) {
  if (!isoDate) return "recently";
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function formatShortDate(isoDate) {
  if (!isoDate) return "—";
  const d = new Date(isoDate);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatCompactNumber(n = 0) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
  return String(n);
}

async function ghFetch(endpoint) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "miiidev-dynamic-readme",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(`https://api.github.com${endpoint}`, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${endpoint} failed with ${res.status}`);
  }
  return res.json();
}

function getFallbackData() {
  const sparkline = [
    1, 0, 2, 3, 1, 0, 4, 2, 1, 5, 3, 2, 0, 1, 4,
    6, 3, 2, 1, 4, 5, 2, 0, 3, 4, 6, 3, 5, 4, 7,
  ];
  return {
    isFallback: true,
    latestRepo: CONFIG.fallbackProject,
    latestActiveText: "recently",
    totalPublicRepos: 12,
    sparkline,
    totalEvents30d: sparkline.reduce((a, b) => a + b, 0),
    languages: [
      { name: "TypeScript", pct: 43, color: LANG_COLORS.TypeScript },
      { name: "JavaScript", pct: 32, color: LANG_COLORS.JavaScript },
      { name: "Rust", pct: 12, color: LANG_COLORS.Rust },
      { name: "Python", pct: 8, color: LANG_COLORS.Python },
      { name: "CSS", pct: 3, color: LANG_COLORS.CSS },
      { name: "Astro", pct: 2, color: LANG_COLORS.Astro },
    ],
    topRepos: [
      {
        name: "rikugan",
        html_url: `https://github.com/${CONFIG.username}/rikugan`,
        description: "Deepfake image & video classifier built with PyTorch.",
        language: "Python",
        stargazers_count: 1,
        pushed_at: new Date().toISOString(),
      },
    ],
    exploring: [
      {
        full_name: "pytorch/pytorch",
        html_url: "https://github.com/pytorch/pytorch",
        description: "Tensors and Dynamic neural networks in Python with strong GPU acceleration.",
        language: "Python",
        stargazers_count: 85000,
      },
    ],
  };
}

async function fetchGitHubData() {
  const user = CONFIG.username;
  try {
    const [profile, repos, events, starred] = await Promise.all([
      ghFetch(`/users/${user}`),
      ghFetch(`/users/${user}/repos?per_page=100&type=owner&sort=updated`),
      ghFetch(`/users/${user}/events/public?per_page=100`),
      ghFetch(`/users/${user}/starred?per_page=15`),
    ]);

    const ownRepos = (Array.isArray(repos) ? repos : []).filter(
      (r) => !r.fork && !r.archived && r.name.toLowerCase() !== user.toLowerCase()
    );

    const topRepos = [...ownRepos]
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count;
        }
        return new Date(b.pushed_at) - new Date(a.pushed_at);
      })
      .slice(0, CONFIG.topReposCount);

    const sortedByPush = [...ownRepos].sort(
      (a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)
    );
    const pushEvent = (Array.isArray(events) ? events : []).find(
      (e) =>
        e.type === "PushEvent" &&
        e.repo?.name &&
        !e.repo.name.toLowerCase().endsWith(`/${user.toLowerCase()}`)
    );

    let latestRepo = CONFIG.fallbackProject;
    let latestActiveIso = null;
    if (pushEvent) {
      latestRepo = pushEvent.repo.name.split("/")[1] || pushEvent.repo.name;
      latestActiveIso = pushEvent.created_at;
    } else if (sortedByPush[0]) {
      latestRepo = sortedByPush[0].name;
      latestActiveIso = sortedByPush[0].pushed_at;
    }

    const now = new Date();
    const dayBuckets = new Array(30).fill(0);
    for (const ev of Array.isArray(events) ? events : []) {
      const evDate = new Date(ev.created_at);
      const diffDays = Math.floor((now - evDate) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays < 30) {
        const idx = 29 - diffDays;
        const weight =
          ev.type === "PushEvent" && ev.payload?.size
            ? Math.min(ev.payload.size, 8)
            : 1;
        dayBuckets[idx] += weight;
      }
    }
    const totalEvents30d = dayBuckets.reduce((a, b) => a + b, 0);

    const langBytes = {};
    const topForLang = sortedByPush.slice(0, 8);
    const langResponses = await Promise.allSettled(
      topForLang.map((r) => ghFetch(`/repos/${user}/${r.name}/languages`))
    );
    for (const res of langResponses) {
      if (res.status === "fulfilled" && res.value) {
        for (const [lang, bytes] of Object.entries(res.value)) {
          langBytes[lang] = (langBytes[lang] || 0) + bytes;
        }
      }
    }
    if (Object.keys(langBytes).length === 0) {
      for (const r of ownRepos) {
        if (r.language) {
          langBytes[r.language] = (langBytes[r.language] || 0) + Math.max(r.size || 1, 1);
        }
      }
    }

    const totalBytes = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
    const languages = Object.entries(langBytes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, bytes]) => ({
        name,
        pct: Math.max(1, Math.round((bytes / totalBytes) * 100)),
        color: LANG_COLORS[name] || LANG_COLORS.Default,
      }));

    if (languages.length > 0) {
      const sum = languages.reduce((a, l) => a + l.pct, 0);
      languages[0].pct = Math.max(1, languages[0].pct + (100 - sum));
    }

    const exploring = (Array.isArray(starred) ? starred : [])
      .filter((r) => r.owner?.login?.toLowerCase() !== user.toLowerCase())
      .slice(0, CONFIG.exploringCount);

    return {
      isFallback: false,
      latestRepo,
      latestActiveText: formatRelativeTime(latestActiveIso),
      totalPublicRepos: profile.public_repos ?? ownRepos.length,
      sparkline: dayBuckets,
      totalEvents30d,
      languages: languages.length > 0 ? languages : getFallbackData().languages,
      topRepos: topRepos.length > 0 ? topRepos : getFallbackData().topRepos,
      exploring,
    };
  } catch (err) {
    console.warn(`[warn] GitHub API unavailable (${err.message}). Using fallback data.`);
    return getFallbackData();
  }
}

/* ============================================================================
 * 1. HERO SVG (880 x 204)
 * ========================================================================== */
function renderHeroSvg(mode, data) {
  const t = THEMES[mode];
  const W = 880;
  const H = 204;

  const statusText = `Active · Building ${truncate(data.latestRepo, 22)}`;
  const statusPillWidth = Math.max(185, statusText.length * 7.1 + 36);
  const statusPillX = W - 28 - statusPillWidth;

  let chipX = 32;
  const chipNodes = CONFIG.chips
    .map((label, i) => {
      const w = Math.round(label.length * 6.9 + 24);
      const x = chipX;
      chipX += w + 10;
      return `
  <g class="fade-up" style="animation-delay: ${(0.28 + i * 0.08).toFixed(2)}s">
    <rect x="${x}" y="148" width="${w}" height="28" rx="8" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
    <text x="${x + 12}" y="166" class="chip-text">${escapeXml(label)}</text>
  </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXml(CONFIG.displayName)} — ${escapeXml(CONFIG.subtitle)}">
  <defs>
    <pattern id="dot-grid-${mode}" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.gridDot}" opacity="0.55"/>
    </pattern>
    <radialGradient id="ambient-glow-${mode}" cx="82%" cy="18%" r="55%">
      <stop offset="0%" stop-color="${t.accentGlow}" stop-opacity="${mode === "dark" ? "0.18" : "0.12"}">
        <animate attributeName="stop-opacity" values="${mode === "dark" ? "0.14;0.24;0.14" : "0.08;0.16;0.08"}" dur="7s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="${t.accentGlow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="top-beam-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.beamMid}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.beamMid}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${t.beamMid}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="hero-clip-${mode}">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16"/>
    </clipPath>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
      .handle { font-size: 12px; font-weight: 600; fill: ${t.textSecondary}; letter-spacing: 0.4px; }
      .status { font-size: 11.5px; font-weight: 600; fill: ${t.green}; }
      .title { font-size: 34px; font-weight: 700; fill: ${t.textPrimary}; letter-spacing: -0.8px; }
      .subtitle { font-size: 15px; font-weight: 400; fill: ${t.textSecondary}; }
      .chip-text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; font-size: 12px; font-weight: 500; fill: ${t.chipText}; }
      .fade-up { opacity: 0; animation: fadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      .pulse-ring { transform-box: fill-box; transform-origin: center; animation: pulseRing 2.4s cubic-bezier(0.24, 0, 0.38, 1) infinite; }
      @keyframes pulseRing { 0% { transform: scale(1); opacity: 0.75; } 70%, 100% { transform: scale(2.6); opacity: 0; } }
    </style>
  </defs>

  <g clip-path="url(#hero-clip-${mode})">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.cardBg}"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#dot-grid-${mode})"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ambient-glow-${mode})"/>
    <rect x="-260" y="0.5" width="260" height="1.5" fill="url(#top-beam-${mode})">
      <animate attributeName="x" from="-260" to="${W + 260}" dur="6.5s" repeatCount="indefinite"/>
    </rect>
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.border}" stroke-width="1"/>

  <g class="fade-up" style="animation-delay: 0.05s">
    <rect x="32" y="24" width="84" height="24" rx="7" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
    <text x="74" y="40" text-anchor="middle" class="mono handle">${escapeXml(CONFIG.handle)}</text>
  </g>

  <g class="fade-up" style="animation-delay: 0.10s">
    <rect x="${statusPillX}" y="24" width="${statusPillWidth}" height="24" rx="12" fill="${t.greenBg}" stroke="${t.greenBorder}" stroke-width="1"/>
    <circle cx="${statusPillX + 15}" cy="36" r="3.5" fill="${t.green}" class="pulse-ring"/>
    <circle cx="${statusPillX + 15}" cy="36" r="3.5" fill="${t.green}"/>
    <text x="${statusPillX + 26}" y="40" class="sans status">${escapeXml(statusText)}</text>
  </g>

  <g class="fade-up" style="animation-delay: 0.14s">
    <text x="32" y="98" class="sans title">${escapeXml(CONFIG.displayName)}</text>
  </g>
  <g class="fade-up" style="animation-delay: 0.20s">
    <text x="32" y="125" class="sans subtitle">${escapeXml(CONFIG.subtitle)}</text>
  </g>
  ${chipNodes}
</svg>
`;
}

/* ============================================================================
 * 2. BENTO STATS SVG: 30-Day Activity Sparkline + Language Mix (880 x 236)
 * ========================================================================== */
function buildSparklinePaths(values, x0, y0, width, height) {
  const maxVal = Math.max(...values, 1);
  const step = width / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => {
    const x = +(x0 + i * step).toFixed(2);
    const ratio = v / maxVal;
    const y = +(y0 + height - ratio * (height - 8) - 2).toFixed(2);
    return { x, y, v };
  });

  let line = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = +((p0.x + p1.x) / 2).toFixed(2);
    line += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  const last = pts[pts.length - 1];
  const area = `${line} L ${last.x} ${y0 + height} L ${pts[0].x} ${y0 + height} Z`;
  return { line, area, last };
}

function renderBentoSvg(mode, data) {
  const t = THEMES[mode];
  const W = 880;
  const H = 236;
  const GAP = 14;
  const leftW = 486;
  const rightX = leftW + GAP;
  const rightW = W - rightX;

  const chartX = 24;
  const chartY = 66;
  const chartW = leftW - 48;
  const chartH = 92;
  const { line, area, last } = buildSparklinePaths(
    data.sparkline,
    chartX,
    chartY,
    chartW,
    chartH
  );

  const barX = rightX + 24;
  const barY = 70;
  const barW = rightW - 48;
  const barH = 10;

  let curX = barX;
  const langSegments = data.languages
    .map((lang, idx) => {
      const segW =
        idx === data.languages.length - 1
          ? Math.max(4, barX + barW - curX)
          : Math.max(4, Math.round((lang.pct / 100) * barW));
      const x = curX;
      curX += segW;
      return `<rect x="${x}" y="${barY}" width="${segW}" height="${barH}" fill="${lang.color}" class="bar-seg" style="animation-delay: ${(0.12 + idx * 0.06).toFixed(2)}s"/>`;
    })
    .join("\n      ");

  const legendNodes = data.languages
    .slice(0, 6)
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = barX + col * 172;
      const ly = 106 + row * 26;
      return `
  <g class="fade-in" style="animation-delay: ${(0.22 + idx * 0.05).toFixed(2)}s">
    <circle cx="${lx + 5}" cy="${ly - 4}" r="4" fill="${lang.color}"/>
    <text x="${lx + 16}" y="${ly}" class="sans lang-name">${escapeXml(truncate(lang.name, 14))}</text>
    <text x="${lx + 160}" y="${ly}" text-anchor="end" class="mono lang-pct">${lang.pct}%</text>
  </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Activity Pulse and Language Breakdown">
  <defs>
    <linearGradient id="spark-fill-${mode}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${mode === "dark" ? "0.28" : "0.20"}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="bar-clip-${mode}">
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5"/>
    </clipPath>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
      .kicker { font-size: 11px; font-weight: 700; fill: ${t.textMuted}; letter-spacing: 1px; }
      .metric { font-size: 12px; font-weight: 600; fill: ${t.textPrimary}; }
      .muted { font-size: 12px; font-weight: 400; fill: ${t.textSecondary}; }
      .repo-accent { font-size: 12px; font-weight: 600; fill: ${t.accent}; }
      .lang-name { font-size: 12.5px; font-weight: 500; fill: ${t.textPrimary}; }
      .lang-pct { font-size: 11.5px; font-weight: 500; fill: ${t.textSecondary}; }
      .spark-line { stroke-dasharray: 1200; stroke-dashoffset: 1200; animation: drawLine 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      @keyframes drawLine { to { stroke-dashoffset: 0; } }
      .spark-area { opacity: 0; animation: fadeIn 0.9s ease 0.55s forwards; }
      .fade-in { opacity: 0; animation: fadeIn 0.6s ease forwards; }
      @keyframes fadeIn { to { opacity: 1; } }
      .bar-seg { transform-box: fill-box; transform-origin: left center; transform: scaleX(0); animation: growBar 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      @keyframes growBar { to { transform: scaleX(1); } }
      .live-pulse { transform-box: fill-box; transform-origin: center; animation: livePulse 2.4s ease-out infinite; }
      @keyframes livePulse { 0% { transform: scale(1); opacity: 0.7; } 75%, 100% { transform: scale(2.8); opacity: 0; } }
    </style>
  </defs>

  <rect x="0.5" y="0.5" width="${leftW - 1}" height="${H - 1}" rx="16" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1"/>
  <text x="24" y="34" class="mono kicker">ACTIVITY PULSE · 30D</text>
  <rect x="${leftW - 120}" y="19" width="96" height="22" rx="6" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
  <text x="${leftW - 72}" y="34" text-anchor="middle" class="mono metric">${data.totalEvents30d} events</text>

  <line x1="${chartX}" y1="${chartY + 8}" x2="${chartX + chartW}" y2="${chartY + 8}" stroke="${t.guideLine}" stroke-width="1" stroke-dasharray="3 4"/>
  <line x1="${chartX}" y1="${chartY + Math.round(chartH / 2)}" x2="${chartX + chartW}" y2="${chartY + Math.round(chartH / 2)}" stroke="${t.guideLine}" stroke-width="1" stroke-dasharray="3 4"/>
  <line x1="${chartX}" y1="${chartY + chartH}" x2="${chartX + chartW}" y2="${chartY + chartH}" stroke="${t.borderSoft}" stroke-width="1"/>

  <path d="${area}" fill="url(#spark-fill-${mode})" class="spark-area"/>
  <path d="${line}" fill="none" stroke="${t.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="spark-line"/>
  <circle cx="${last.x}" cy="${last.y}" r="4" fill="${t.accent}" class="live-pulse"/>
  <circle cx="${last.x}" cy="${last.y}" r="3.5" fill="${t.accent}" stroke="${t.cardBg}" stroke-width="1.5"/>

  <line x1="24" y1="184" x2="${leftW - 24}" y2="184" stroke="${t.borderSoft}" stroke-width="1"/>
  <text x="24" y="210" class="sans muted">Latest push:</text>
  <text x="102" y="210" class="mono repo-accent">${escapeXml(truncate(data.latestRepo, 22))}</text>
  <text x="${leftW - 24}" y="210" text-anchor="end" class="mono muted">${escapeXml(data.latestActiveText)}</text>

  <rect x="${rightX + 0.5}" y="0.5" width="${rightW - 1}" height="${H - 1}" rx="16" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1"/>
  <text x="${barX}" y="34" class="mono kicker">LANGUAGE MIX</text>
  <text x="${rightX + rightW - 24}" y="34" text-anchor="end" class="mono muted">${data.totalPublicRepos} repos</text>

  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5" fill="${t.barTrack}"/>
  <g clip-path="url(#bar-clip-${mode})">
      ${langSegments}
  </g>
  ${legendNodes}

  <line x1="${barX}" y1="184" x2="${rightX + rightW - 24}" y2="184" stroke="${t.borderSoft}" stroke-width="1"/>
  <text x="${barX}" y="210" class="sans muted">${escapeXml(CONFIG.focusLine)}</text>
</svg>
`;
}

/* ============================================================================
 * 3. SECTION HEADER SVG (880 x 34)
 * ========================================================================== */
function renderSectionHeaderSvg(mode, num, title, rightLabel = "") {
  const t = THEMES[mode];
  const W = 880;
  const H = 34;
  const titleText = `${num}  /  ${title}`;
  const lineStart = Math.round(titleText.length * 7.6 + 24);
  const lineEnd = rightLabel ? W - Math.round(rightLabel.length * 6.8 + 16) : W;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="heading" aria-label="${escapeXml(title)}">
  <defs>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
      .num { font-size: 11px; font-weight: 700; fill: ${t.accent}; letter-spacing: 1px; }
      .slash { font-size: 11px; font-weight: 600; fill: ${t.textMuted}; }
      .label { font-size: 11.5px; font-weight: 700; fill: ${t.textSecondary}; letter-spacing: 1.2px; }
      .right { font-size: 11px; font-weight: 500; fill: ${t.textMuted}; }
      .rule { stroke-dasharray: ${W}; stroke-dashoffset: ${W}; animation: drawRule 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      @keyframes drawRule { to { stroke-dashoffset: 0; } }
    </style>
  </defs>
  <text x="4" y="21" class="mono"><tspan class="num">${escapeXml(num)}</tspan><tspan class="slash">  /  </tspan><tspan class="label">${escapeXml(title)}</tspan></text>
  <line x1="${lineStart}" y1="17" x2="${lineEnd}" y2="17" stroke="${t.border}" stroke-width="1" class="rule"/>
  ${rightLabel ? `<text x="${W - 4}" y="21" text-anchor="end" class="mono right">${escapeXml(rightLabel)}</text>` : ""}
</svg>
`;
}

/* ============================================================================
 * 4. CLICKABLE PROJECT BENTO CARD SVG (432 x 148)
 * ========================================================================== */
function renderProjectCardSvg(mode, repo, idx) {
  const t = THEMES[mode];
  const W = 432;
  const H = 148;
  const langName = repo.language || "Code";
  const langColor = LANG_COLORS[repo.language] || LANG_COLORS.Default;
  const descLines = wrapText(repo.description || "Open-source project by miiidev.", 49, 2);
  const starsText = formatCompactNumber(repo.stargazers_count ?? 0);
  const updatedText = formatShortDate(repo.pushed_at);
  const delay = (0.08 + idx * 0.08).toFixed(2);
  const beamDur = (6 + idx * 0.9).toFixed(1);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXml(repo.name)}">
  <defs>
    <radialGradient id="proj-glow-${mode}-${idx}" cx="92%" cy="10%" r="55%">
      <stop offset="0%" stop-color="${langColor}" stop-opacity="${mode === "dark" ? "0.14" : "0.10"}"/>
      <stop offset="100%" stop-color="${langColor}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="proj-beam-${mode}-${idx}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${langColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${langColor}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="${langColor}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="proj-clip-${mode}-${idx}">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14"/>
    </clipPath>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
      .name { font-size: 16px; font-weight: 700; fill: ${t.textPrimary}; letter-spacing: -0.2px; }
      .desc { font-size: 12.5px; font-weight: 400; fill: ${t.textSecondary}; }
      .meta { font-size: 11.5px; font-weight: 500; fill: ${t.textSecondary}; }
      .star-txt { font-size: 11.5px; font-weight: 600; fill: ${t.textPrimary}; }
      .arrow { font-size: 14px; font-weight: 600; fill: ${t.textMuted}; }
      .card-in { opacity: 0; animation: cardIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s forwards; }
      @keyframes cardIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    </style>
  </defs>

  <g class="card-in">
    <g clip-path="url(#proj-clip-${mode}-${idx})">
      <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.cardBg}"/>
      <rect x="0" y="0" width="${W}" height="${H}" fill="url(#proj-glow-${mode}-${idx})"/>
      <rect x="-150" y="0.5" width="150" height="1.5" fill="url(#proj-beam-${mode}-${idx})">
        <animate attributeName="x" from="-150" to="${W + 150}" dur="${beamDur}s" repeatCount="indefinite"/>
      </rect>
    </g>
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}" stroke-width="1"/>

    <!-- Repo icon + Name + External arrow -->
    <g transform="translate(22, 22)">
      <rect x="0" y="0" width="22" height="22" rx="6" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
      <circle cx="11" cy="11" r="4" fill="${langColor}"/>
      <text x="32" y="16" class="sans name">${escapeXml(truncate(repo.name, 26))}</text>
    </g>
    <text x="${W - 22}" y="38" text-anchor="end" class="sans arrow">↗</text>

    <!-- 2-line description -->
    <text x="22" y="68" class="sans desc">${escapeXml(descLines[0] || "")}</text>
    ${descLines[1] ? `<text x="22" y="86" class="sans desc">${escapeXml(descLines[1])}</text>` : ""}

    <!-- Footer divider & metadata -->
    <line x1="22" y1="106" x2="${W - 22}" y2="106" stroke="${t.borderSoft}" stroke-width="1"/>

    <!-- Language pill -->
    <circle cx="27" cy="126" r="4" fill="${langColor}"/>
    <text x="38" y="130" class="mono meta">${escapeXml(truncate(langName, 14))}</text>

    <!-- Star badge -->
    <g transform="translate(154, 115)">
      <rect x="0" y="0" width="58" height="22" rx="6" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
      <path d="M12 6.2l1.45 2.94 3.25.47-2.35 2.29.55 3.23L12 13.6l-2.9 1.53.55-3.23-2.35-2.29 3.25-.47z" fill="${t.star}"/>
      <text x="24" y="15" class="mono star-txt">${escapeXml(starsText)}</text>
    </g>

    <!-- Updated date -->
    <text x="${W - 22}" y="130" text-anchor="end" class="mono meta">${escapeXml(updatedText)}</text>
  </g>
</svg>
`;
}

/* ============================================================================
 * 5. CORE STACK BENTO SVG (880 x 192) — 3 Organized Bento Tiles
 * ========================================================================== */
function renderStackSvg(mode) {
  const t = THEMES[mode];
  const W = 880;
  const H = 192;
  const GAP = 14;
  const tileW = Math.floor((W - GAP * 2) / 3); // 284

  const tiles = CONFIG.stackGroups
    .map((group, gIdx) => {
      const tx = gIdx * (tileW + GAP);
      const pills = group.items
        .map((item, iIdx) => {
          const col = iIdx % 2;
          const row = Math.floor(iIdx / 2);
          const pw = 114;
          const ph = 30;
          const px = tx + 20 + col * (pw + 16);
          const py = 58 + row * (ph + 10);
          const delay = (0.1 + gIdx * 0.08 + iIdx * 0.04).toFixed(2);
          return `
    <g class="pill-in" style="animation-delay: ${delay}s">
      <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="8" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
      <circle cx="${px + 14}" cy="${py + 15}" r="3.5" fill="${item.color}"/>
      <text x="${px + 25}" y="${py + 19}" class="sans pill-txt">${escapeXml(item.name)}</text>
    </g>`;
        })
        .join("");

      return `
  <!-- Stack Tile ${gIdx + 1}: ${group.title} -->
  <rect x="${tx + 0.5}" y="0.5" width="${tileW - 1}" height="${H - 1}" rx="16" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1"/>
  <circle cx="${tx + 24}" cy="29" r="3.5" fill="${group.accent}"/>
  <text x="${tx + 36}" y="33" class="mono kicker">${escapeXml(group.title)}</text>
  <line x1="${tx + 20}" y1="45" x2="${tx + tileW - 20}" y2="45" stroke="${t.borderSoft}" stroke-width="1"/>
  ${pills}`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Core Tech Stack">
  <defs>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
      .kicker { font-size: 11px; font-weight: 700; fill: ${t.textMuted}; letter-spacing: 1px; }
      .pill-txt { font-size: 12px; font-weight: 500; fill: ${t.chipText}; }
      .pill-in { opacity: 0; animation: pillIn 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      @keyframes pillIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
    </style>
  </defs>
  ${tiles}
</svg>
`;
}

/* ============================================================================
 * 6. CLICKABLE EXPLORING (RECENTLY STARRED) STRIP SVG (880 x 72)
 * ========================================================================== */
function renderExploringCardSvg(mode, repo, idx) {
  const t = THEMES[mode];
  const W = 880;
  const H = 72;
  const langName = repo.language || "Resource";
  const langColor = LANG_COLORS[repo.language] || LANG_COLORS.Default;
  const stars = formatCompactNumber(repo.stargazers_count ?? 0);
  const desc = truncate(repo.description || "Starred repository.", 84);
  const delay = (0.08 + idx * 0.08).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXml(repo.full_name)}">
  <defs>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
      .repo { font-size: 14px; font-weight: 700; fill: ${t.textPrimary}; }
      .desc { font-size: 12.5px; font-weight: 400; fill: ${t.textSecondary}; }
      .meta { font-size: 11.5px; font-weight: 500; fill: ${t.textSecondary}; }
      .star-txt { font-size: 11.5px; font-weight: 600; fill: ${t.textPrimary}; }
      .arrow { font-size: 14px; font-weight: 600; fill: ${t.textMuted}; }
      .row-in { opacity: 0; animation: rowIn 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s forwards; }
      @keyframes rowIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }
    </style>
  </defs>

  <g class="row-in">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1"/>
    <!-- Left accent pill bar -->
    <rect x="10" y="16" width="3.5" height="40" rx="1.75" fill="${langColor}" opacity="0.85">
      <animate attributeName="opacity" values="0.55;1;0.55" dur="${(3.8 + idx * 0.7).toFixed(1)}s" repeatCount="indefinite"/>
    </rect>

    <!-- Repo name & description -->
    <text x="28" y="30" class="sans repo">${escapeXml(truncate(repo.full_name, 46))}</text>
    <text x="28" y="51" class="sans desc">${escapeXml(desc)}</text>

    <!-- Right metadata pills -->
    <g transform="translate(640, 24)">
      <rect x="0" y="0" width="108" height="24" rx="7" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
      <circle cx="14" cy="12" r="3.5" fill="${langColor}"/>
      <text x="24" y="16" class="mono meta">${escapeXml(truncate(langName, 11))}</text>
    </g>

    <g transform="translate(758, 24)">
      <rect x="0" y="0" width="76" height="24" rx="7" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
      <path d="M13 7.2l1.45 2.94 3.25.47-2.35 2.29.55 3.23L13 14.6l-2.9 1.53.55-3.23-2.35-2.29 3.25-.47z" fill="${t.star}"/>
      <text x="26" y="16" class="mono star-txt">${escapeXml(stars)}</text>
    </g>

    <text x="${W - 20}" y="41" text-anchor="end" class="sans arrow">↗</text>
  </g>
</svg>
`;
}

/* ============================================================================
 * 7. CLICKABLE SOCIAL BENTO PILL SVG (284 x 58)
 * ========================================================================== */
function renderSocialIcon(id, color) {
  if (id === "x") {
    return `<path d="M14.24 4h2.46l-5.38 6.15L17.65 18h-4.96l-3.88-5.08L4.37 18H1.9l5.75-6.57L1.58 4h5.08l3.51 4.64L14.24 4zm-.86 12.6h1.36L5.92 5.33H4.46l8.92 11.27z" fill="${color}"/>`;
  }
  if (id === "tiktok") {
    return `<path d="M13.5 3.5c.4 1.9 1.8 3.3 3.7 3.5v2.3c-1.4-.1-2.6-.5-3.7-1.2v5.4c0 2.9-2.4 5.2-5.3 5.2S3 16.4 3 13.5c0-2.9 2.3-5.2 5.2-5.2.4 0 .8 0 1.1.1v2.4c-.3-.1-.7-.2-1.1-.2-1.6 0-2.9 1.3-2.9 2.9s1.3 2.9 2.9 2.9 3-1.2 3-2.9V3.5h2.3z" fill="${color}"/>`;
  }
  // email
  return `<path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9zm1.7.3L10 9.6l5.3-3.8H4.7zm10.8 1.5l-5.1 3.6a.7.7 0 0 1-.8 0L4.5 7.3v7.2h11V7.3z" fill="${color}"/>`;
}

function renderSocialCardSvg(mode, social, idx) {
  const t = THEMES[mode];
  const W = 284;
  const H = 58;
  const delay = (0.08 + idx * 0.08).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXml(social.label)} — ${escapeXml(social.handle)}">
  <defs>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }
      .lbl { font-size: 12.5px; font-weight: 700; fill: ${t.textPrimary}; }
      .hdl { font-size: 11px; font-weight: 500; fill: ${t.textSecondary}; }
      .arr { font-size: 13px; font-weight: 600; fill: ${t.textMuted}; }
      .s-in { opacity: 0; animation: sIn 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s forwards; }
      @keyframes sIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
    </style>
  </defs>

  <g class="s-in">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1"/>
    <rect x="12" y="13" width="32" height="32" rx="8" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
    <g transform="translate(18, 18)">
      ${renderSocialIcon(social.id, t.textPrimary)}
    </g>
    <text x="56" y="26" class="sans lbl">${escapeXml(social.label)}</text>
    <text x="56" y="43" class="mono hdl">${escapeXml(truncate(social.handle, 24))}</text>
    <circle cx="${W - 22}" cy="29" r="3" fill="${social.accent}" opacity="0.85">
      <animate attributeName="opacity" values="0.45;1;0.45" dur="${(3.2 + idx * 0.6).toFixed(1)}s" repeatCount="indefinite"/>
    </circle>
  </g>
</svg>
`;
}

/* ============================================================================
 * 8. FOOTER DIVIDER SVG (880 x 20)
 * ========================================================================== */
function renderDividerSvg(mode) {
  const t = THEMES[mode];
  const W = 880;
  const H = 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="presentation">
  <defs>
    <linearGradient id="div-beam-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.beamMid}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.beamMid}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="${t.beamMid}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <line x1="0" y1="10" x2="${W}" y2="10" stroke="${t.border}" stroke-width="1"/>
  <rect x="-220" y="9" width="220" height="2" rx="1" fill="url(#div-beam-${mode})">
    <animate attributeName="x" from="-220" to="${W + 220}" dur="5.5s" repeatCount="indefinite"/>
  </rect>
</svg>
`;
}

/* ============================================================================
 * MARKDOWN BLOCK RENDERERS (Clickable SVG Grids!)
 * ========================================================================== */
function pictureTag(basePath, alt, widthAttr = 'width="100%"') {
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${basePath}-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="./assets/${basePath}-light.svg" /><img src="./assets/${basePath}-dark.svg" alt="${escapeXml(alt)}" ${widthAttr} /></picture>`;
}

function renderProjectsGridHtml(topRepos) {
  if (!topRepos || topRepos.length === 0) return "";
  const rows = [];
  for (let i = 0; i < topRepos.length; i += 2) {
    const pair = topRepos.slice(i, i + 2);
    const links = pair
      .map((repo, j) => {
        const idx = i + j + 1;
        return `  <a href="${repo.html_url}">${pictureTag(`project-${idx}`, repo.name, 'width="49%"')}</a>`;
      })
      .join("\n");
    rows.push(`<p align="center">\n${links}\n</p>`);
  }
  return rows.join("\n");
}

function renderExploringListHtml(exploring) {
  if (!exploring || exploring.length === 0) return "";
  return exploring
    .map((repo, idx) => {
      return `<p align="center">\n  <a href="${repo.html_url}">${pictureTag(`exploring-${idx + 1}`, repo.full_name, 'width="100%"')}</a>\n</p>`;
    })
    .join("\n");
}

function renderSocialsRowHtml() {
  const links = CONFIG.socials
    .map(
      (s) =>
        `  <a href="${s.url}">${pictureTag(`social-${s.id}`, `${s.label} — ${s.handle}`, 'width="32.3%"')}</a>`
    )
    .join("\n");
  return `<p align="center">\n${links}\n</p>`;
}

function replaceSection(content, tag, replacement) {
  const start = `<!-- AUTO:${tag}:START -->`;
  const end = `<!-- AUTO:${tag}:END -->`;
  const re = new RegExp(`${start}[\\s\\S]*?${end}`);
  const block = `${start}\n${replacement}\n${end}`;
  if (!re.test(content)) {
    throw new Error(`Missing marker ${start} ... ${end} in README.md`);
  }
  return content.replace(re, block);
}

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  const data = await fetchGitHubData();
  let svgCount = 0;
  const writeSvg = (filename, content) => {
    fs.writeFileSync(path.join(ASSETS_DIR, filename), content, "utf8");
    svgCount++;
  };

  for (const mode of ["dark", "light"]) {
    // 1. Hero & Stats Bento
    writeSvg(`hero-${mode}.svg`, renderHeroSvg(mode, data));
    writeSvg(`bento-${mode}.svg`, renderBentoSvg(mode, data));

    // 2. Animated Section Headers
    writeSvg(
      `sec-projects-${mode}.svg`,
      renderSectionHeaderSvg(mode, "01", "HIGHLIGHTED PROJECTS", "TOP STARRED")
    );
    writeSvg(
      `sec-stack-${mode}.svg`,
      renderSectionHeaderSvg(mode, "02", "CORE STACK", "SYSTEMS · AI · WEB")
    );
    writeSvg(
      `sec-exploring-${mode}.svg`,
      renderSectionHeaderSvg(mode, "03", "CURRENTLY EXPLORING", "RECENTLY STARRED")
    );
    writeSvg(
      `sec-connect-${mode}.svg`,
      renderSectionHeaderSvg(mode, "04", "CONNECT", "SAY HELLO")
    );

    // 3. Clickable Project Bento Cards (2x2)
    data.topRepos.forEach((repo, idx) => {
      writeSvg(`project-${idx + 1}-${mode}.svg`, renderProjectCardSvg(mode, repo, idx));
    });

    // 4. Core Stack Bento Card
    writeSvg(`stack-${mode}.svg`, renderStackSvg(mode));

    // 5. Clickable Exploring Strips
    data.exploring.forEach((repo, idx) => {
      writeSvg(`exploring-${idx + 1}-${mode}.svg`, renderExploringCardSvg(mode, repo, idx));
    });

    // 6. Clickable Social Bento Pills
    CONFIG.socials.forEach((s, idx) => {
      writeSvg(`social-${s.id}-${mode}.svg`, renderSocialCardSvg(mode, s, idx));
    });

    // 7. Footer Divider
    writeSvg(`divider-${mode}.svg`, renderDividerSvg(mode));
  }

  if (fs.existsSync(README_PATH)) {
    let readme = fs.readFileSync(README_PATH, "utf8");
    readme = replaceSection(readme, "PROJECTS", renderProjectsGridHtml(data.topRepos));
    readme = replaceSection(readme, "EXPLORING", renderExploringListHtml(data.exploring));
    readme = replaceSection(readme, "SOCIALS", renderSocialsRowHtml());
    const stamp = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
    readme = replaceSection(readme, "UPDATED", `<sub>Auto-updated ${stamp} via GitHub Actions</sub>`);
    fs.writeFileSync(README_PATH, readme, "utf8");
  }

  console.log(
    `[ok] Generated ${svgCount} animated SVGs and updated README.md (${
      data.isFallback ? "offline fallback" : "live GitHub API"
    }).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
