#!/usr/bin/env node
/**
 * Dynamic GitHub Profile README & Animated Bento/Linear SVG Generator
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
  CUDA: "#3A4E3A",
  Default: "#8B949E",
};

const THEMES = {
  dark: {
    bg: "#0D1117",
    cardBg: "#11161F",
    cardBgAlt: "#141A24",
    border: "#232B38",
    borderSoft: "#1B222D",
    textPrimary: "#F0F6FC",
    textSecondary: "#8B949E",
    textMuted: "#6E7681",
    accent: "#58A6FF",
    accentSoft: "#1F6FEB",
    accentGlow: "#388BFD",
    green: "#3FB950",
    greenBg: "#12261E",
    greenBorder: "#1E462F",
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
    accentSoft: "#3B82F6",
    accentGlow: "#60A5FA",
    green: "#16A34A",
    greenBg: "#DCFCE7",
    greenBorder: "#BBF7D0",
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

function escapeMd(str = "") {
  return String(str).replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function truncate(str = "", max = 72) {
  const clean = String(str || "").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trimEnd() + "…";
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
  // Clean fallback used only when running completely offline (e.g. local sandbox)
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
      { name: "Python", pct: 44, color: LANG_COLORS.Python },
      { name: "JavaScript", pct: 22, color: LANG_COLORS.JavaScript },
      { name: "C++", pct: 14, color: LANG_COLORS["C++"] },
      { name: "Java", pct: 10, color: LANG_COLORS.Java },
      { name: "HTML", pct: 6, color: LANG_COLORS.HTML },
      { name: "CSS", pct: 4, color: LANG_COLORS.CSS },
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
      {
        full_name: "fastapi/fastapi",
        html_url: "https://github.com/fastapi/fastapi",
        description: "FastAPI framework, high performance, easy to learn, fast to code, ready for production.",
        language: "Python",
        stargazers_count: 78000,
      },
      {
        full_name: "huggingface/transformers",
        html_url: "https://github.com/huggingface/transformers",
        description: "State-of-the-art Machine Learning for PyTorch, TensorFlow, and JAX.",
        language: "Python",
        stargazers_count: 135000,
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

    // 1. Top starred own repos
    const topRepos = [...ownRepos]
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count;
        }
        return new Date(b.pushed_at) - new Date(a.pushed_at);
      })
      .slice(0, CONFIG.topReposCount);

    // 2. Currently building (most recently pushed repo)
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

    // 3. 30-day activity sparkline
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

    // 4. Language breakdown (weighted by repo size/presence; fetch detailed bytes for top 8 repos)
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
    // Fallback to primary language count if detailed calls returned empty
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

    // Normalize percentages to sum to 100
    if (languages.length > 0) {
      const sum = languages.reduce((a, l) => a + l.pct, 0);
      languages[0].pct = Math.max(1, languages[0].pct + (100 - sum));
    }

    // 5. Recently starred (excluding own repos)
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

function renderHeroSvg(mode, data) {
  const t = THEMES[mode];
  const W = 880;
  const H = 204;

  const statusText = `Active · Building ${truncate(data.latestRepo, 22)}`;
  const statusPillWidth = Math.max(185, statusText.length * 7.1 + 36);
  const statusPillX = W - 28 - statusPillWidth;

  // Build chips row dynamically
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
      .fade-up {
        opacity: 0;
        animation: fadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .pulse-ring {
        transform-box: fill-box;
        transform-origin: center;
        animation: pulseRing 2.4s cubic-bezier(0.24, 0, 0.38, 1) infinite;
      }
      @keyframes pulseRing {
        0% { transform: scale(1); opacity: 0.75; }
        70%, 100% { transform: scale(2.6); opacity: 0; }
      }
    </style>
  </defs>

  <g clip-path="url(#hero-clip-${mode})">
    <!-- Base card -->
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.cardBg}"/>
    <!-- Subtle dot grid -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#dot-grid-${mode})"/>
    <!-- Ambient breathing glow -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ambient-glow-${mode})"/>

    <!-- Subtle moving top light beam -->
    <rect x="-260" y="0.5" width="260" height="1.5" fill="url(#top-beam-${mode})">
      <animate attributeName="x" from="-260" to="${W + 260}" dur="6.5s" repeatCount="indefinite"/>
    </rect>
  </g>

  <!-- Outer hairline border -->
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.border}" stroke-width="1"/>

  <!-- Top Row: Handle + Live Status Pill -->
  <g class="fade-up" style="animation-delay: 0.05s">
    <rect x="32" y="24" width="84" height="24" rx="7" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
    <text x="74" y="40" text-anchor="middle" class="mono handle">${escapeXml(CONFIG.handle)}</text>
  </g>

  <g class="fade-up" style="animation-delay: 0.1s">
    <rect x="${statusPillX}" y="24" width="${statusPillWidth}" height="24" rx="12" fill="${t.greenBg}" stroke="${t.greenBorder}" stroke-width="1"/>
    <circle cx="${statusPillX + 15}" cy="36" r="3.5" fill="${t.green}" class="pulse-ring"/>
    <circle cx="${statusPillX + 15}" cy="36" r="3.5" fill="${t.green}"/>
    <text x="${statusPillX + 26}" y="40" class="sans status">${escapeXml(statusText)}</text>
  </g>

  <!-- Main Heading -->
  <g class="fade-up" style="animation-delay: 0.14s">
    <text x="32" y="98" class="sans title">${escapeXml(CONFIG.displayName)}</text>
  </g>

  <g class="fade-up" style="animation-delay: 0.2s">
    <text x="32" y="125" class="sans subtitle">${escapeXml(CONFIG.subtitle)}</text>
  </g>

  <!-- Metadata Chips -->
  ${chipNodes}
</svg>
`;
}

function buildSparklinePaths(values, x0, y0, width, height) {
  const maxVal = Math.max(...values, 1);
  const step = width / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => {
    const x = +(x0 + i * step).toFixed(2);
    const ratio = v / maxVal;
    // Keep a small baseline padding so flat 0s still look crisp
    const y = +(y0 + height - ratio * (height - 8) - 2).toFixed(2);
    return { x, y, v };
  });

  // Smooth cubic bezier curve
  let line = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = +((p0.x + p1.x) / 2).toFixed(2);
    line += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }

  const last = pts[pts.length - 1];
  const area = `${line} L ${last.x} ${y0 + height} L ${pts[0].x} ${y0 + height} Z`;
  return { line, area, last, maxVal };
}

function renderBentoSvg(mode, data) {
  const t = THEMES[mode];
  const W = 880;
  const H = 236;
  const GAP = 14;
  const leftW = 486;
  const rightX = leftW + GAP;
  const rightW = W - rightX;

  // Sparkline geometry inside Left Tile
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

  // Language bar geometry inside Right Tile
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
      .spark-line {
        stroke-dasharray: 1200;
        stroke-dashoffset: 1200;
        animation: drawLine 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes drawLine {
        to { stroke-dashoffset: 0; }
      }
      .spark-area {
        opacity: 0;
        animation: fadeIn 0.9s ease 0.55s forwards;
      }
      .fade-in {
        opacity: 0;
        animation: fadeIn 0.6s ease forwards;
      }
      @keyframes fadeIn {
        to { opacity: 1; }
      }
      .bar-seg {
        transform-box: fill-box;
        transform-origin: left center;
        transform: scaleX(0);
        animation: growBar 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes growBar {
        to { transform: scaleX(1); }
      }
      .live-pulse {
        transform-box: fill-box;
        transform-origin: center;
        animation: livePulse 2.4s ease-out infinite;
      }
      @keyframes livePulse {
        0% { transform: scale(1); opacity: 0.7; }
        75%, 100% { transform: scale(2.8); opacity: 0; }
      }
    </style>
  </defs>

  <!-- LEFT BENTO TILE: 30-Day Activity Sparkline -->
  <rect x="0.5" y="0.5" width="${leftW - 1}" height="${H - 1}" rx="16" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1"/>

  <text x="24" y="34" class="mono kicker">ACTIVITY PULSE · 30D</text>
  <rect x="${leftW - 120}" y="19" width="96" height="22" rx="6" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
  <text x="${leftW - 72}" y="34" text-anchor="middle" class="mono metric">${data.totalEvents30d} events</text>

  <!-- Subtle horizontal guides -->
  <line x1="${chartX}" y1="${chartY + 8}" x2="${chartX + chartW}" y2="${chartY + 8}" stroke="${t.guideLine}" stroke-width="1" stroke-dasharray="3 4"/>
  <line x1="${chartX}" y1="${chartY + Math.round(chartH / 2)}" x2="${chartX + chartW}" y2="${chartY + Math.round(chartH / 2)}" stroke="${t.guideLine}" stroke-width="1" stroke-dasharray="3 4"/>
  <line x1="${chartX}" y1="${chartY + chartH}" x2="${chartX + chartW}" y2="${chartY + chartH}" stroke="${t.borderSoft}" stroke-width="1"/>

  <!-- Sparkline area & stroke -->
  <path d="${area}" fill="url(#spark-fill-${mode})" class="spark-area"/>
  <path d="${line}" fill="none" stroke="${t.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="spark-line"/>

  <!-- Live endpoint dot -->
  <circle cx="${last.x}" cy="${last.y}" r="4" fill="${t.accent}" class="live-pulse"/>
  <circle cx="${last.x}" cy="${last.y}" r="3.5" fill="${t.accent}" stroke="${t.cardBg}" stroke-width="1.5"/>

  <!-- Left Tile Footer -->
  <line x1="24" y1="184" x2="${leftW - 24}" y2="184" stroke="${t.borderSoft}" stroke-width="1"/>
  <text x="24" y="210" class="sans muted">Latest push:</text>
  <text x="102" y="210" class="mono repo-accent">${escapeXml(truncate(data.latestRepo, 22))}</text>
  <text x="${leftW - 24}" y="210" text-anchor="end" class="mono muted">${escapeXml(data.latestActiveText)}</text>

  <!-- RIGHT BENTO TILE: Language Breakdown -->
  <rect x="${rightX + 0.5}" y="0.5" width="${rightW - 1}" height="${H - 1}" rx="16" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1"/>

  <text x="${barX}" y="34" class="mono kicker">LANGUAGE MIX</text>
  <text x="${rightX + rightW - 24}" y="34" text-anchor="end" class="mono muted">${data.totalPublicRepos} repos</text>

  <!-- Segmented animated progress bar -->
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5" fill="${t.barTrack}"/>
  <g clip-path="url(#bar-clip-${mode})">
      ${langSegments}
  </g>

  <!-- Language Legend -->
  ${legendNodes}

  <!-- Right Tile Footer -->
  <line x1="${barX}" y1="184" x2="${rightX + rightW - 24}" y2="184" stroke="${t.borderSoft}" stroke-width="1"/>
  <text x="${barX}" y="210" class="sans muted">${escapeXml(CONFIG.focusLine)}</text>
</svg>
`;
}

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

function renderProjectsMarkdown(topRepos) {
  if (!topRepos || topRepos.length === 0) {
    return "_No public repositories found yet._";
  }
  const rows = topRepos.map((r) => {
    const desc = escapeMd(truncate(r.description || "No description provided.", 78));
    const lang = r.language ? `\`${r.language}\`` : "`—`";
    const stars = `★ ${r.stargazers_count ?? 0}`;
    const updated = formatShortDate(r.pushed_at);
    return `| **[${escapeMd(r.name)}](${r.html_url})** | ${desc} | ${lang} | ${stars} | ${updated} |`;
  });
  return [
    "| Repository | Description | Language | Stars | Updated |",
    "| :--- | :--- | :--- | :---: | :---: |",
    ...rows,
  ].join("\n");
}

function renderExploringMarkdown(exploring) {
  if (!exploring || exploring.length === 0) {
    return "_No recently starred repositories yet._";
  }
  return exploring
    .map((r) => {
      const desc = escapeMd(truncate(r.description || "Interesting repository.", 92));
      const lang = r.language ? ` \`${r.language}\`` : "";
      const stars =
        typeof r.stargazers_count === "number"
          ? ` · ★ ${r.stargazers_count.toLocaleString("en-US")}`
          : "";
      return `- **[${escapeMd(r.full_name)}](${r.html_url})**${lang}${stars} — ${desc}`;
    })
    .join("\n");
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

  // Write animated SVGs (dark + light modes)
  for (const mode of ["dark", "light"]) {
    fs.writeFileSync(
      path.join(ASSETS_DIR, `hero-${mode}.svg`),
      renderHeroSvg(mode, data),
      "utf8"
    );
    fs.writeFileSync(
      path.join(ASSETS_DIR, `bento-${mode}.svg`),
      renderBentoSvg(mode, data),
      "utf8"
    );
    fs.writeFileSync(
      path.join(ASSETS_DIR, `divider-${mode}.svg`),
      renderDividerSvg(mode),
      "utf8"
    );
  }

  // Update dynamic sections in README.md
  if (fs.existsSync(README_PATH)) {
    let readme = fs.readFileSync(README_PATH, "utf8");
    readme = replaceSection(readme, "PROJECTS", renderProjectsMarkdown(data.topRepos));
    readme = replaceSection(readme, "EXPLORING", renderExploringMarkdown(data.exploring));
    const stamp = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
    readme = replaceSection(readme, "UPDATED", `<sub>Auto-updated ${stamp} via GitHub Actions</sub>`);
    fs.writeFileSync(README_PATH, readme, "utf8");
  }

  console.log(
    `[ok] Generated 6 animated SVGs and updated README.md (${
      data.isFallback ? "offline fallback" : "live GitHub API"
    }).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
