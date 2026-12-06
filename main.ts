// THE MONDAY GLOBE — Monday 7 December 2026, one-page newspaper front.
// Pure Node stdlib (node22): hand-rolled PNG encoder + bitmap-font renderer.
// All type is set from a glyph atlas rasterized at build time from DejaVu
// (fontdata.mjs). No network, no clock, no randomness: deterministic output.
//
// Stories (all real, verified by web search on 7 Dec 2026, WIB):
//   LEAD  Bitcoin bounces back above $46,000 after a weekend plunge to
//         ~$40,900 — lowest since early 2024 (AskTraders, 6 Dec 2026;
//         Finnhub: $46,572 at 17:37 UTC, +5.4% on the day).
//   2     Fed week: a 25bp hike to 4.00%-4.25% is priced at ~95% for
//         Wednesday 9 Dec; November CPI lands Thursday (CME FedWatch
//         via FinanceFeeds / Yardeni QuickTakes, 5-6 Dec 2026).
//   3     Wall Street: S&P 500 closed Friday at 7,297.07, -1.47%,
//         as Nvidia fell 7.8% after delaying its 10-Q filing
//         (Yardeni QuickTakes, 5 Dec 2026).
//   4     Gaza: Israel says it killed Hamas military chief Nafez Sbeih
//         in an overnight operation (6 Dec 2026).
//   5     Washington: Senate Majority Leader Chuck Schumer will not
//         seek re-election in 2028 (announced 6 Dec 2026).
//   6     Pakistan: militants attacked a copper and gold mine, killing
//         eight hostages; the Canadian operator suspended work
//         (6 Dec 2026).
//   7     Sport: India's Under-19 women beat England by seven wickets
//         in Surat to complete a 5-0 T20 series sweep (JagranJosh,
//         7 Dec 2026).
//
// Writes entry.png (1024x1024) to $MAKEFUN_OUTPUT_DIR (default /output)
// and mirrors it to ./output/entry.png next to this script (best effort).

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { FONT_BLOB, FONT_METRICS, FONT_SIZE } from './fontdata.mjs';

const W = 1024;
const H = 1024;
const MARGIN = 36;
const CW = W - 2 * MARGIN;

// ---------- colours ----------
const PAPER = [247, 242, 231];
const INK = [22, 22, 22];
const SOFT = [96, 90, 76];
const RED = [171, 28, 28];
const BLUE = [31, 58, 110];
const GOLD = [196, 141, 24];
const PANEL = [238, 232, 214];
const RULEC = [70, 64, 52];
const GREEN = [28, 110, 58];

// ---------- glyph atlas ----------
const blob = Buffer.from(FONT_BLOB, 'base64');
function glyph(font, ch) {
  const m = FONT_METRICS[font][ch];
  if (!m) return FONT_METRICS[font]['?'];
  return m; // [offset, w, h, adv, dx, dy, baseY]
}

// ---------- canvas ----------
const buf = Buffer.alloc(W * H * 3);
function fill(c) {
  for (let i = 0; i < W * H; i++) {
    buf[i * 3] = c[0]; buf[i * 3 + 1] = c[1]; buf[i * 3 + 2] = c[2];
  }
}
function px(x, y, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2];
}
function blendPx(x, y, c, a) {
  if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
  const i = (y * W + x) * 3;
  if (a >= 1) { buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; return; }
  buf[i] = Math.round(buf[i] * (1 - a) + c[0] * a);
  buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + c[1] * a);
  buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + c[2] * a);
}
function fillRect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++)
    for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) px(xx, yy, c);
}
function hline(x, y, w, t, c) { fillRect(x, y, w, t, c); }
function vline(x, y, h, t, c) { fillRect(x, y, t, h, c); }
function frame(x, y, w, h, t, c) {
  hline(x, y, w, t, c); hline(x, y + h - t, w, t, c);
  vline(x, y, h, t, c); vline(x + w - t, y, h, t, c);
}
function drawLine(x0, y0, x1, y1, t, c) {
  const dx = x1 - x0, dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + dx * i / steps);
    const y = Math.round(y0 + dy * i / steps);
    fillRect(x - Math.floor(t / 2), y - Math.floor(t / 2), t, t, c);
  }
}
function fillCircle(cx, cy, r, c) {
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r - y * y));
    for (let x = -half; x <= half; x++) px(cx + x, cy + y, c);
  }
}
function circleOutline(cx, cy, r, t, c) {
  for (let a = 0; a < 360; a += 1) {
    const rad = a * Math.PI / 180;
    for (let k = 0; k < t; k++)
      px(Math.round(cx + (r - k) * Math.cos(rad)), Math.round(cy + (r - k) * Math.sin(rad)), c);
  }
}
// Gold Bitcoin coin: filled disc, darker ring, bold B with two strokes.
function drawCoin(cx, cy, r) {
  fillCircle(cx, cy, r, GOLD);
  circleOutline(cx, cy, r, 2, [150, 105, 16]);
  circleOutline(cx, cy, r - 5, 1, [150, 105, 16]);
  drawTextCentered('B', cx + 1, cy + 11, 'bold', 30, [255, 255, 255]);
  vline(cx - 6, cy - r + 7, 2 * r - 14, 2, [255, 255, 255]);
  vline(cx + 6, cy - r + 7, 2 * r - 14, 2, [255, 255, 255]);
}

// ---------- text ----------
function textWidth(text, font, sizePx) {
  const s = sizePx / FONT_SIZE;
  let w = 0;
  for (const ch of text) w += glyph(font, ch)[3] * s;
  return w;
}
function drawText(text, x, baselineY, font, sizePx, color) {
  const s = sizePx / FONT_SIZE;
  let penX = x;
  for (const ch of text) {
    const g = glyph(font, ch);
    const [off, gw, gh, adv, dx, dy, baseY] = g;
    if (gw > 0 && gh > 0) {
      const bytesPerRow = Math.ceil(gw / 8);
      const destX0 = penX + dx * s;
      const destY0 = baselineY - baseY * s + dy * s;
      const dw = Math.max(1, Math.round(gw * s));
      const dh = Math.max(1, Math.round(gh * s));
      for (let py = 0; py < dh; py++) {
        for (let pxx = 0; pxx < dw; pxx++) {
          // 2x2 supersample the 1-bit master bitmap for smooth edges
          let cov = 0;
          for (const [sx, sy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
            const mx = Math.floor(((pxx + sx) / dw) * gw);
            const my = Math.floor(((py + sy) / dh) * gh);
            const byte = blob[off + my * bytesPerRow + (mx >> 3)];
            if (byte & (0x80 >> (mx & 7))) cov += 0.25;
          }
          if (cov > 0) blendPx(Math.round(destX0) + pxx, Math.round(destY0) + py, color, cov);
        }
      }
    }
    penX += adv * s;
  }
  return penX;
}
function drawTextCentered(text, cx, baselineY, font, sizePx, color) {
  drawText(text, cx - textWidth(text, font, sizePx) / 2, baselineY, font, sizePx, color);
}
function wrapText(text, font, sizePx, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const trial = cur ? cur + ' ' + w : w;
    if (textWidth(trial, font, sizePx) <= maxW || !cur) cur = trial;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawPara(text, x, y, font, sizePx, color, maxW, lineH) {
  const lines = wrapText(text, font, sizePx, maxW);
  let yy = y;
  for (const ln of lines) { drawText(ln, x, yy, font, sizePx, color); yy += lineH; }
  return yy;
}

// ---------- PNG encode ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG() {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    buf.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ================= PAGE =================
fill(PAPER);

// ---- masthead ----
drawTextCentered('THE MONDAY GLOBE', W / 2, 68, 'serif', 54, INK);
drawTextCentered('WORLD  •  MARKETS  •  SPORT', W / 2, 94, 'sans', 16, SOFT);
hline(MARGIN, 106, CW, 3, INK);
hline(MARGIN, 112, CW, 1, INK);
drawText('MONDAY, 7 DECEMBER 2026', MARGIN, 136, 'bold', 19, RED);
drawText('No. 341  —  Price: one good coffee', MARGIN + CW - textWidth('No. 341  —  Price: one good coffee', 'sans', 17), 136, 'sans', 17, SOFT);
hline(MARGIN, 146, CW, 1, RULEC);
drawText('INSIDE TODAY:  Fed decides Wednesday  •  Wall Street steadies  •  Gaza  •  Schumer bows out  •  Pakistan mine attack  •  India U-19 sweep',
  MARGIN, 166, 'sans', 13, SOFT);
hline(MARGIN, 176, CW, 1, RULEC);

// ---- lead ----
let y = 208;
drawText('MARKETS  •  CRYPTOCURRENCY', MARGIN, y, 'bold', 19, RED);
drawCoin(W - MARGIN - 26, y - 12, 24);
y += 8;
const headline = 'BITCOIN BOUNCES BACK ABOVE $46,000 AFTER WEEKEND PLUNGE TO $40,900';
const hl = wrapText(headline, 'bold', 40, CW);
for (const ln of hl) { drawText(ln, MARGIN, y + 40, 'bold', 40, INK); y += 48; }
y += 4;
y = drawPara(
  'Friday\u2019s crash found its floor on Saturday — and buyers came back on Sunday.',
  MARGIN, y + 20, 'sans', 20, SOFT, CW, 26);
y += 2;
y = drawPara(
  'Bitcoin climbed back above $46,000 on Sunday, recovering from a Saturday low near $40,900 — its lowest since early 2024 — after Friday\u2019s flash crash below $42,000 wiped out over $2 billion in leveraged bets. Crypto stocks face their first test as markets reopen Monday.',
  MARGIN, y + 20, 'sans', 20, INK, CW, 27);

// ---- price chart ----
const chartX = MARGIN, chartY = y + 10, chartW = CW, chartH = 78;
drawText('BITCOIN, LAST FIVE DAYS  —  $ PER COIN', chartX, chartY + 13, 'bold', 15, SOFT);
const pts = [58935, 52853, 45500, 43079, 46572];
const days = ['2 Dec', '3 Dec', '4 Dec', '5 Dec', '6 Dec'];
const lo = 40000, hi = 60000;
const pxAt = (i) => chartX + 40 + i * (chartW - 90) / 4;
const pyAt = (v) => chartY + 22 + (hi - v) / (hi - lo) * (chartH - 30);
frame(chartX, chartY + 18, chartW, chartH, 1, RULEC);
for (let g = 0; g <= 4; g++) {
  const v = lo + g * 5000;
  const gy = pyAt(v);
  drawLine(chartX, gy, chartX + chartW, gy, 1, [214, 207, 190]);
  drawText('$' + (v / 1000) + 'k', chartX + 4, gy + 4, 'sans', 11, SOFT);
}
for (let i = 0; i < pts.length - 1; i++)
  drawLine(pxAt(i), pyAt(pts[i]), pxAt(i + 1), pyAt(pts[i + 1]), 3, RED);
for (let i = 0; i < pts.length; i++) {
  fillCircle(Math.round(pxAt(i)), Math.round(pyAt(pts[i])), 5, RED);
  const lab = '$' + pts[i].toLocaleString('en-US');
  const lw = textWidth(lab, 'bold', 13);
  let lx = pxAt(i) - lw / 2;
  if (i === 0) lx = pxAt(i) + 8;
  if (i === pts.length - 1) lx = pxAt(i) - lw - 8;
  const ly = pyAt(pts[i]) + 20;
  fillRect(lx - 2, ly - 13, lw + 4, 16, PAPER);
  drawText(lab, lx, ly, 'bold', 13, INK);
  drawText(days[i], pxAt(i) - 12, chartY + chartH + 26, 'sans', 13, SOFT);
}
y = chartY + chartH + 38;
hline(MARGIN, y, CW, 2, INK);

// ---- 3x2 grid of smaller stories ----
const colW = (CW - 48) / 3;
const stories = [
  {
    kicker: 'WASHINGTON  •  THE FED', color: BLUE,
    head: 'Fed hike priced in for Wednesday',
    body: 'Futures price a quarter-point rise to 4.00%–4.25% at ~95% odds for Wednesday. CPI lands Thursday.',
  },
  {
    kicker: 'WALL STREET', color: INK,
    head: 'Stocks end the week flat after Friday sell-off',
    body: 'The S&P 500 closed Friday at 7,297.07, down 1.47%, as Nvidia fell 7.8% after delaying its filing.',
  },
  {
    kicker: 'GAZA', color: RED,
    head: 'Israel says it killed Hamas military chief',
    body: 'Israel\u2019s military said it killed Nafez Sbeih, commander of Hamas\u2019s military wing, overnight in Gaza.',
  },
  {
    kicker: 'WASHINGTON  •  CONGRESS', color: BLUE,
    head: 'Schumer to retire from the Senate in 2028',
    body: 'Senate Majority Leader Chuck Schumer will not seek re-election in 2028, opening the race to succeed him.',
  },
  {
    kicker: 'PAKISTAN', color: RED,
    head: 'Mine attack kills eight in Pakistan',
    body: 'Militants attacked a copper and gold mine in Pakistan, killing eight hostages. The operator suspended work.',
  },
  {
    kicker: 'SPORT  •  CRICKET', color: GREEN,
    head: 'India\u2019s U-19 women sweep England 5–0',
    body: 'India\u2019s Under-19 women beat England by seven wickets in the fifth T20 in Surat, completing a 5–0 sweep.',
  },
];
let gy = y + 20;
for (let r = 0; r < 2; r++) {
  let rowH = 0;
  for (let c = 0; c < 3; c++) {
    const s = stories[r * 3 + c];
    const x = MARGIN + c * (colW + 24);
    drawText(s.kicker, x, gy + 15, 'bold', 14, s.color);
    const hlines = wrapText(s.head, 'bold', 22, colW);
    let yy = gy + 17;
    for (const ln of hlines) { drawText(ln, x, yy + 22, 'bold', 22, INK); yy += 26; }
    yy = drawPara(s.body, x, yy + 12, 'sans', 16, INK, colW, 19);
    rowH = Math.max(rowH, yy - gy);
  }
  gy += rowH + 10;
  if (r === 0) hline(MARGIN, gy - 4, CW, 1, RULEC);
}
// vertical separators for the second row
for (let c = 1; c < 3; c++) vline(MARGIN + c * (colW + 24) - 12, y + 22, gy - y - 22, 1, [214, 207, 190]);

// ---- footer ----
hline(MARGIN, 962, CW, 1, RULEC);
drawText('Sources: AskTraders, Finnhub, FinanceFeeds, Yardeni QuickTakes, BNN Bloomberg, JagranJosh — 6–7 Dec 2026.',
  MARGIN, 986, 'sans', 14, SOFT);
drawTextCentered('THE MONDAY GLOBE  •  Printed in pixels, not paper.', W / 2, 1008, 'sans', 12, SOFT);

// ================= WRITE =================
const png = encodePNG();
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
try { mkdirSync(outDir, { recursive: true }); writeFileSync(join(outDir, 'entry.png'), png); } catch (e) { console.error('primary output failed:', e.message); }
try {
  const here = dirname(fileURLToPath(import.meta.url));
  const mirror = join(here, 'output', 'entry.png');
  mkdirSync(join(here, 'output'), { recursive: true });
  writeFileSync(mirror, png);
  console.log('mirror:', mirror);
} catch (e) { console.error('mirror failed:', e.message); }
console.log('entry.png bytes:', png.length);
