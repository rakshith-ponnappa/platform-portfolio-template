#!/usr/bin/env node
// Renders diagrams/*.mmd → public/diagrams/<slug>.{dark,light}.svg with site-matched Mermaid themes.
// Usage: npm run diagrams [-- <slug> ...]
// Needs mermaid-cli (mmdc) + a Chrome. Set MMDC / CHROME_PATH to override discovery.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath (not URL.pathname) so checkouts under paths with spaces or non-ASCII characters work.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'diagrams');
const outDir = path.join(root, 'public', 'diagrams');
fs.mkdirSync(outDir, { recursive: true });

function findMmdc() {
  const candidates = [process.env.MMDC, path.join(root, 'node_modules/.bin/mmdc')].filter(Boolean);
  const hit = candidates.find((c) => fs.existsSync(c));
  if (!hit) {
    console.error('mmdc not found. Install with: PUPPETEER_SKIP_DOWNLOAD=1 npm i -D @mermaid-js/mermaid-cli@11 (or set MMDC).');
    process.exit(1);
  }
  return hit;
}
const chrome =
  process.env.CHROME_PATH ||
  ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) =>
    fs.existsSync(p),
  );

// SVGs load as <img>, so the Geist webfont is unavailable; a system sans is the closest match.
const font = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const themes = {
  dark: {
    background: 'transparent',
    fontFamily: font,
    fontSize: '17px',
    primaryColor: '#12353a',
    primaryBorderColor: '#3f6468',
    primaryTextColor: '#e9f5f0',
    secondaryColor: '#123d2c',
    secondaryBorderColor: '#2f8a60',
    secondaryTextColor: '#e9f5f0',
    tertiaryColor: '#0c2a2e',
    tertiaryBorderColor: '#2c4c50',
    tertiaryTextColor: '#b9d0c9',
    lineColor: '#83a5a5',
    textColor: '#b9d0c9',
    nodeTextColor: '#e9f5f0',
    clusterBkg: '#0a2529',
    clusterBorder: '#2c4c50',
    titleColor: '#b9d0c9',
    edgeLabelBackground: '#0a2124',
    actorBkg: '#12353a',
    actorBorder: '#3f6468',
    actorTextColor: '#e9f5f0',
    actorLineColor: '#3f6468',
    signalColor: '#83a5a5',
    signalTextColor: '#b9d0c9',
    labelBoxBkgColor: '#12353a',
    labelBoxBorderColor: '#3f6468',
    labelTextColor: '#e9f5f0',
    loopTextColor: '#b9d0c9',
    noteBkgColor: '#2a2516',
    noteBorderColor: '#7a6626',
    noteTextColor: '#f1e6c4',
    activationBkgColor: '#16414a',
    activationBorderColor: '#4b8296',
    sequenceNumberColor: '#0a2124',
  },
  light: {
    background: 'transparent',
    fontFamily: font,
    fontSize: '17px',
    primaryColor: '#ffffff',
    primaryBorderColor: '#8fb0a8',
    primaryTextColor: '#021f22',
    secondaryColor: '#cfeedd',
    secondaryBorderColor: '#2c7a52',
    secondaryTextColor: '#021f22',
    tertiaryColor: '#dff0e8',
    tertiaryBorderColor: '#a9c6bc',
    tertiaryTextColor: '#284547',
    lineColor: '#4f7070',
    textColor: '#284547',
    nodeTextColor: '#021f22',
    clusterBkg: '#e2f2ea',
    clusterBorder: '#a9c6bc',
    titleColor: '#284547',
    edgeLabelBackground: '#d7ece3',
    actorBkg: '#ffffff',
    actorBorder: '#8fb0a8',
    actorTextColor: '#021f22',
    actorLineColor: '#8fb0a8',
    signalColor: '#4f7070',
    signalTextColor: '#284547',
    labelBoxBkgColor: '#ffffff',
    labelBoxBorderColor: '#8fb0a8',
    labelTextColor: '#021f22',
    loopTextColor: '#284547',
    noteBkgColor: '#fdf6e3',
    noteBorderColor: '#d9c27a',
    noteTextColor: '#4a3f1c',
    activationBkgColor: '#d3e8f0',
    activationBorderColor: '#5b8ca6',
    sequenceNumberColor: '#ffffff',
  },
};

const mmdc = findMmdc();
// Scratch configs live inside the project (git-ignored node_modules cache), never in the OS temp dir.
const cacheDir = path.join(root, 'node_modules', '.cache');
fs.mkdirSync(cacheDir, { recursive: true });
const tmp = fs.mkdtempSync(path.join(cacheDir, 'diagrams-'));
const pptr = path.join(tmp, 'puppeteer.json');
fs.writeFileSync(pptr, JSON.stringify({ ...(chrome && { executablePath: chrome }), args: ['--no-sandbox'] }));
for (const [name, vars] of Object.entries(themes)) {
  fs.writeFileSync(
    path.join(tmp, `${name}.json`),
    JSON.stringify({
      theme: 'base',
      themeVariables: vars,
      flowchart: { curve: 'basis', padding: 14, nodeSpacing: 42, rankSpacing: 50, htmlLabels: true },
      sequence: { mirrorActors: false, actorMargin: 60 },
    }),
  );
}

const only = process.argv.slice(2);
const files = fs
  .readdirSync(srcDir)
  .filter((f) => f.endsWith('.mmd'))
  .filter((f) => !only.length || only.includes(f.replace(/\.mmd$/, '')));

let failed = 0;
for (const f of files) {
  const slug = f.replace(/\.mmd$/, '');
  let ok = true;
  for (const name of Object.keys(themes)) {
    const out = path.join(outDir, `${slug}.${name}.svg`);
    try {
      execFileSync(mmdc, ['-p', pptr, '-c', path.join(tmp, `${name}.json`), '-b', 'transparent', '-i', path.join(srcDir, f), '-o', out, '-q'], {
        stdio: ['ignore', 'ignore', 'pipe'],
      });
      // Make the root SVG responsive: drop the fixed max-width style. Label boxes are measured with this machine's
      // system font, so let text overflow them instead of losing its last letter on machines with a wider one.
      const svg = fs
        .readFileSync(out, 'utf8')
        .replace(/(<svg[^>]*?)\sstyle="max-width:[^"]*"/, '$1')
        .replace('<style>', '<style>foreignObject{overflow:visible}');
      fs.writeFileSync(out, svg);
    } catch (e) {
      ok = false;
      console.error(`✗ ${slug} (${name}): ${String(e.stderr || e.message).split('\n')[0]}`);
    }
  }
  if (ok) console.log(`✓ ${slug}`);
  else failed++;
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${files.length - failed}/${files.length} diagrams rendered → public/diagrams`);
process.exit(failed ? 1 : 0);
