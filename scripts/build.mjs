// Draws every image in assets/ and writes README.md from profile.config.mjs.
//
// The drawings follow YamDs, the portfolio's design system: Geist Light
// lowercase heads, solid tiles on a four-column wall with 4px between them,
// small radii, the YamDs glyph family, and counts in Doto's square dots.
// Text is converted to outlines, so the SVGs need no font where GitHub shows them.
//
//   npm install
//   npm run build

import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';
import * as cfg from '../profile.config.mjs';

const root = path.resolve(import.meta.dirname, '..');
const glyphs = JSON.parse(fs.readFileSync(path.join(root, 'scripts/glyphs.json'), 'utf8'));
const load = (pkg, file) =>
  opentype.loadSync(path.join(root, 'node_modules/@fontsource', pkg, 'files', file));
const FONTS = {
  300: load('geist-sans', 'geist-sans-latin-300-normal.woff'),
  400: load('geist-sans', 'geist-sans-latin-400-normal.woff'),
  500: load('geist-sans', 'geist-sans-latin-500-normal.woff'),
  600: load('geist-sans', 'geist-sans-latin-600-normal.woff'),
  dots: load('doto', 'doto-latin-800-normal.woff'),
};

const GAP = 4; // space-1: the gap between tiles, drawn into each image's right and bottom
const CELL = 212; // one wall column, gap included (848 / 4)
const WIDTH = CELL * 4;

// ---------- drawing helpers ----------

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const r2 = (v) => Math.round(v * 100) / 100;

/** Advance width without the letter-spacing that trails the last glyph. */
function measure(str, { size, weight = 400, tracking = 0 }) {
  return FONTS[weight].getAdvanceWidth(str, size, { letterSpacing: tracking }) - tracking * size;
}

/** Text as an outline. `y` is the baseline. */
function text(str, { x = 0, y, size, weight = 400, tracking = 0, anchor = 'start', fill, opacity }) {
  for (const ch of str) {
    if (ch !== ' ' && FONTS[weight].charToGlyph(ch).index === 0) throw new Error(`No glyph for "${ch}" in "${str}"`);
  }
  const width = measure(str, { size, weight, tracking });
  const x0 = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x;
  const d = FONTS[weight].getPath(str, x0, y, size, { letterSpacing: tracking }).toPathData(2);
  return `<path d="${d}" fill="${fill}"${opacity == null ? '' : ` opacity="${opacity}"`}/>`;
}

/** Greedy word wrap to a pixel width. */
function wrap(str, maxWidth, style) {
  const lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, style) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Where the baseline falls in a CSS line box, so tiles match the site's CSS. */
function baseline(weight, size, lineHeight, boxTop) {
  const f = FONTS[weight];
  const ascent = (f.ascender / f.unitsPerEm) * size;
  const content = ((f.ascender - f.descender) / f.unitsPerEm) * size;
  return boxTop + (size * lineHeight - content) / 2 + ascent;
}

/** A YamDs glyph, drawn on its 24px grid and scaled to `size`. */
function glyph(name, x, y, size, color) {
  const g = glyphs[name];
  if (!g) throw new Error(`Unknown glyph: ${name}`);
  const ring = g.ring
    ? `<circle cx="12" cy="12" r="${g.ring.radius}" fill="none" stroke="${color}" stroke-width="${g.ring.stroke}"/>`
    : '';
  const attrs = `${g.transform ? ` transform="${g.transform}"` : ''}${g.fillRule ? ` fill-rule="${g.fillRule}"` : ''}`;
  return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(size / 24)})">${ring}<path d="${g.path}" fill="${color}"${attrs}/></g>`;
}

function svg(width, height, title, body, style = '') {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title>${style ? `<style>${style}</style>` : ''}${body}</svg>\n`
  );
}

const out = {};
const emit = (file, content) => (out[file] = content);
const themed = (file, draw) => {
  for (const [name, t] of Object.entries(cfg.themes)) emit(`${file}-${name}.svg`, draw(t));
};

// ---------- banner ----------

themed('banner', (t) => {
  const size = 126;
  const tracking = -0.05;
  const box = FONTS[300].getPath(cfg.banner.name, 0, 0, size, { letterSpacing: tracking }).getBoundingBox();
  const right = WIDTH - GAP;
  const labelStyle = { size: 15, weight: 600 };
  return svg(
    WIDTH,
    176,
    cfg.banner.alt,
    // The name starts on the left edge, as the site's title does.
    text(cfg.banner.name, { x: -box.x1, y: 98, size, weight: 300, tracking, fill: t.text }) +
      text(cfg.banner.role, { x: 0, y: 160, size: 26, weight: 300, tracking: -0.01, fill: t.text }) +
      text(cfg.banner.link.label, { x: right - 22, y: 160, anchor: 'end', ...labelStyle, fill: t.accent }) +
      glyph('arrowUpRight', right - 18, 146, 18, t.accent),
  );
});

// ---------- section heads ----------

const HEAD = { size: 42, weight: 300, tracking: -0.02 };
const headWidths = {};
for (const [slug, label] of Object.entries(cfg.heads)) {
  const box = FONTS[300].getPath(label, 0, 0, HEAD.size, { letterSpacing: HEAD.tracking }).getBoundingBox();
  headWidths[slug] = Math.ceil(box.x2 - box.x1) + 2;
  themed(`heads/${slug}`, (t) => svg(headWidths[slug], 54, label, text(label, { x: -box.x1, y: 40, ...HEAD, fill: t.text })));
}

// ---------- buttons ----------
// YamDs Button: 40px tall, 20px side padding, a 2px text-primary border,
// radius-sm, 15px semibold. The primary one is filled with the accent.

const buttonWidths = {};
for (const b of cfg.buttons) {
  const style = { size: 15, weight: 600 };
  const w = Math.round(measure(b.label, style)) + 40;
  buttonWidths[b.slug] = w;
  themed(`buttons/${b.slug}`, (t) =>
    svg(
      w,
      40,
      b.label,
      (b.primary
        ? `<rect width="${w}" height="40" rx="4" fill="${t.accent}"/>`
        : `<rect x="1" y="1" width="${w - 2}" height="38" rx="3" fill="none" stroke="${t.text}" stroke-width="2"/>`) +
        text(b.label, { x: w / 2, y: 25.5, anchor: 'middle', ...style, fill: b.primary ? t.onAccent : t.text }),
    ),
  );
}

// ---------- the wall ----------

const tileSize = (tile) => ({ w: (tile.size === 'wide' ? CELL * 2 : CELL) - GAP, h: CELL - GAP });
const PAD_X = 12; // space-3
const PAD_Y = 8; // space-2

/** A live tile: a fixed 64px title band, and above it a reel that slides up
 *  to a back face, holds, and slides home. One tile moves at a time. */
function liveTile(tile) {
  const { w, h } = tileSize(tile);
  const band = 64;
  const reel = h - band;
  const lineTop = h - PAD_Y - 13 * 1.5;
  const titleTop = lineTop - 20 * 1.3;
  const body = { size: 15, weight: 400 };
  const backLines = wrap(tile.back, w - PAD_X * 2, body);
  if (backLines.length * 22 + PAD_X > reel) throw new Error(`Back face of ${tile.slug} does not fit`);
  const back = backLines
    .map((line, i) => text(line, { x: PAD_X, y: reel + PAD_X + 15 + i * 22, ...body, fill: tile.ink }))
    .join('');
  const style =
    `.track{animation:peek 15s cubic-bezier(.22,1,.36,1) ${tile.delay}s infinite}` +
    `@keyframes peek{0%,2%{transform:translateY(0)}7%,25.3%{transform:translateY(-${reel}px)}30.3%,100%{transform:translateY(0)}}` +
    `@media (prefers-reduced-motion:reduce){.track{animation:none}}`;
  return svg(
    w + GAP,
    h + GAP,
    `${tile.name}: ${tile.line}. ${tile.back}`,
    `<defs><clipPath id="tile"><rect width="${w}" height="${h}" rx="8"/></clipPath><clipPath id="reel"><rect width="${w}" height="${reel}"/></clipPath></defs>` +
      `<g clip-path="url(#tile)"><rect width="${w}" height="${h}" fill="${tile.fill}"/>` +
      `<g clip-path="url(#reel)"><g class="track">${glyph(tile.glyph, w / 2 - 26, reel / 2 - 26 + 6, 52, tile.ink)}${back}</g></g>` +
      text(tile.name, { x: PAD_X, y: baseline(400, 20, 1.3, titleTop), size: 20, weight: 400, fill: tile.ink }) +
      text(tile.line, { x: PAD_X, y: baseline(300, 13, 1.5, lineTop), size: 13, weight: 300, fill: tile.ink, opacity: 0.85 }) +
      `</g>`,
    style,
  );
}

/** A count tile, after Metro's Live Mail tile: the count is the tile, in
 *  square dots, on the right and running off the edge. */
function countTile(tile) {
  const { w, h } = tileSize(tile);
  const lineTop = h - PAD_Y - 13 * 1.5;
  const nameTop = lineTop - 4 - 13 * 1.3;
  const size = 104;
  const countTop = h - 50 - size * 0.8;
  return svg(
    w + GAP,
    h + GAP,
    `${tile.count} ${tile.name}. ${tile.line}.`,
    `<defs><clipPath id="tile"><rect width="${w}" height="${h}" rx="8"/></clipPath></defs>` +
      `<g clip-path="url(#tile)"><rect width="${w}" height="${h}" fill="${tile.fill}"/>` +
      text(tile.count, { x: w + size * (0.22 - 0.06), y: baseline('dots', size, 0.8, countTop), size, weight: 'dots', tracking: 0.06, anchor: 'end', fill: tile.ink, opacity: 0.8 }) +
      glyph(tile.glyph, PAD_X, h - 56 - 40, 40, tile.ink) +
      text(tile.name, { x: PAD_X, y: baseline(400, 13, 1.3, nameTop), size: 13, weight: 400, fill: tile.ink }) +
      text(tile.line, { x: PAD_X, y: baseline(300, 13, 1.5, lineTop), size: 13, weight: 300, fill: tile.ink, opacity: 0.85 }) +
      `</g>`,
  );
}

for (const tile of cfg.wall) emit(`tiles/${tile.slug}.svg`, tile.kind === 'live' ? liveTile(tile) : countTile(tile));

// ---------- open source rows ----------
// A small tile in the accent with a glyph, then the name and two lines. Each
// image is 420px wide and shown at that width: two sit side by side on a
// desktop profile (846px), and on a phone each takes the full width, so the
// text stays readable. The wall above scales instead, to keep its grid.

const ROW = { w: 412, h: 72, gap: 12, image: 420 };
for (const repo of cfg.repos) {
  const desc = { size: 14, weight: 400 };
  const lines = wrap(repo.text, ROW.w - 88, desc);
  if (lines.length > 2) throw new Error(`"${repo.name}" needs ${lines.length} lines; shorten its text`);
  if (measure(repo.name, { size: 20, weight: 600 }) + measure(repo.lang, { size: 12, weight: 500 }) + 16 > ROW.w - 88) {
    throw new Error(`"${repo.name}" and its language label do not fit on one line`);
  }
  themed(`repos/${repo.repo.toLowerCase()}`, (t) =>
    svg(
      ROW.image,
      ROW.h + ROW.gap,
      `${repo.name}: ${repo.text}`,
      `<rect width="72" height="72" rx="4" fill="${t.accent}"/>` +
        glyph(repo.glyph, 20, 20, 32, t.onAccent) +
        text(repo.name, { x: 88, y: 22, size: 20, weight: 600, fill: t.text }) +
        text(repo.lang, { x: ROW.w, y: 22, anchor: 'end', size: 12, weight: 500, fill: t.secondary }) +
        lines.map((line, i) => text(line, { x: 88, y: 45 + i * 20, ...desc, fill: t.secondary })).join(''),
    ),
  );
}

// ---------- README ----------

const picture = (base, alt, attrs) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${base}-dark.svg"><img alt="${esc(alt)}" src="./assets/${base}-light.svg" ${attrs}></picture>`;
const head = (slug) => `<h3>${picture(`heads/${slug}`, cfg.heads[slug], `width="${headWidths[slug]}"`)}</h3>`;
const pct = (size) => (size === 'wide' ? '50%' : '25%');

// Tiles sit with no whitespace between them: each image already carries its gap.
const rows = [];
let row = [];
let span = 0;
for (const tile of cfg.wall) {
  row.push(`<a href="${tile.href}"><img alt="${esc(`${tile.kind === 'count' ? `${tile.count} ` : ''}${tile.name}. ${tile.line}.`)}" src="./assets/tiles/${tile.slug}.svg" width="${pct(tile.size)}" align="top"></a>`);
  span += tile.size === 'wide' ? 2 : 1;
  if (span === 4) {
    rows.push(row.join(''));
    row = [];
    span = 0;
  }
}
if (row.length) rows.push(row.join(''));

const repoRows = cfg.repos
  .map((r) => `<a href="https://github.com/${cfg.user}/${r.repo}">${picture(`repos/${r.repo.toLowerCase()}`, `${r.name}: ${r.text}`, `width="${ROW.image}" align="top"`)}</a>`)
  .join('');

const START = '<!-- VIDEOS:START -->';
const END = '<!-- VIDEOS:END -->';
const readmePath = path.join(root, 'README.md');
const previous = fs.existsSync(readmePath) ? fs.readFileSync(readmePath, 'utf8') : '';
const kept = previous.includes(START) && previous.includes(END)
  ? previous.slice(previous.indexOf(START) + START.length, previous.indexOf(END))
  : '\n';

const readme = `<!-- Generated by scripts/build.mjs from profile.config.mjs. Edit that file, not this one. -->
<a href="${cfg.banner.link.href}">${picture('banner', cfg.banner.alt, 'width="100%"')}</a>

${cfg.intro.join('\n\n')}

<p>
${cfg.buttons.map((b) => `<a href="${b.href}">${picture(`buttons/${b.slug}`, b.label, `width="${buttonWidths[b.slug]}"`)}</a>`).join('&nbsp;\n')}
</p>

**Also:** ${cfg.also}

${head('work')}

<p>
${rows.join('<br>\n')}
</p>

${head('focus')}

${cfg.focus.map(([title, body]) => `- **${title}.** ${body}`).join('\n')}

${head('code')}

<p>
${repoRows}
</p>

${head('videos')}

${START}${kept}${END}

[${cfg.videos.more.label}](${cfg.videos.more.href})

---

${cfg.footer}
`;

// ---------- write ----------

fs.rmSync(path.join(root, 'assets'), { recursive: true, force: true });
let bytes = 0;
for (const [file, content] of Object.entries(out)) {
  const target = path.join(root, 'assets', file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
  bytes += content.length;
}
fs.writeFileSync(readmePath, readme);
console.log(`${Object.keys(out).length} images (${Math.round(bytes / 1024)} KB) and README.md written.`);
