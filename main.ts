// World's Worst Alarm Clock: Wake the Cat — one caption-free picture, no text.
// Deterministic: pure Node stdlib SDF rasteriser, same bytes every run.
//
// Drafts considered (>=15), voice/rejection notes:
//  1. Clock pushing cat's side, cat unmoved. REJECT: the stock gag; half the
//     field will draw exactly this, and pushing reads as exercise, not alarm.
//  2. Clock with megaphone at cat's ear. REJECT: megaphone steals the joke;
//     clock must fail with its own bells, not borrowed equipment.
//  3. Clock ringing, cat wearing earmuffs. REJECT: earmuffs explain the cat;
//     funnier if the cat needs no defence at all.
//  4. Cat batting clock off the table, mid-fall. REJECT: cat is awake in that
//     story. The brief wants blissful refusal, not retaliation.
//  5. Clock with dynamite / cannon / cymbals. REJECT: clutter + violence;
//     judge brief punishes detail for its own sake.
//  6. Clock exhausted, collapsed face-down, cat asleep beside it. CLOSE:
//     strong pathos, but a fallen clock reads "broken", effort already over.
//  7. Clock holding a fish under cat's nose. REJECT: bribery gag, cat might
//     wake; also fish adds a third character to read.
//  8. Clock ringing inside a glass jar the cat put over it. REJECT: clever
//     but needs a beat of decoding; instant read loses.
//  9. Dozens of tiny clocks all ringing at one cat. REJECT: repetition is
//     clutter, silhouettes dissolve at thumbnail size.
// 10. Clock on a ladder shouting down at cat. REJECT: vertical staging
//     shrinks both faces; faces carry the humour.
// 11. Cat asleep ON the clock, using it as a pillow, paw muffling a bell,
//     clock squashed and screaming underneath. WINNER: effort and refusal in
//     one silhouette — the alarm is literally being slept on. Cat huge and
//     serene, clock small, red, bulging-eyed, sweating. Zero decoding.
// 12. Clock ringing, cat's tail plugging the bells. CLOSE to 11 but tail-as-
//     plug is fiddly to draw readably; paw + full body weight is bolder.
// 13. Clock dressed as a rooster crowing. REJECT: costume gag, clock identity
//     gets muddy, originality points spent on the wrong thing.
// 14. Sunrise, clock pointing at sun, cat pointing at moon. REJECT: needs
//     symbols/panels; caption-free but not instant.
// 15. Clock shaking cat's bed, cat bouncing asleep. REJECT: bed is furniture
//     clutter and bouncing cat looks awake-adjacent.
// 16. Clock with a white flag of surrender, cat asleep. REJECT: flag is a
//     symbol to decode; surrender ends the frantic effort the brief wants.
// 17. Clock ringing so hard its bells fly off, cat asleep. CLOSE: keep the
//     flying-shoe energy, but bells must stay on — they are the alarm.
// Chosen: draft 11, plus draft 17's kicked-off shoe and draft 6's sweat.
// No letters anywhere: no numerals on the dial (ticks only), sleep shown as
// rising bubbles, never "Zzz" — text would break the brief's first rule.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024, H = 1024;
const px = new Uint8ClampedArray(W * H * 4);
type RGB = [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

function blend(x: number, y: number, c: RGB, a: number) {
  if (a <= 0 || x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4, t = Math.min(1, a);
  px[i] = px[i] * (1 - t) + c[0] * t;
  px[i + 1] = px[i + 1] * (1 - t) + c[1] * t;
  px[i + 2] = px[i + 2] * (1 - t) + c[2] * t;
  px[i + 3] = 255;
}

// Paint a signed-distance field over its bbox. d<0 inside; outline band of
// width ow just inside the edge; 1px anti-aliasing from the distance itself.
function paint(x0: number, y0: number, x1: number, y1: number,
               sdf: (x: number, y: number) => number,
               fill: RGB, outline: RGB | null = null, ow = 7, alpha = 1) {
  const xa = Math.max(0, Math.floor(x0)), xb = Math.min(W - 1, Math.ceil(x1));
  const ya = Math.max(0, Math.floor(y0)), yb = Math.min(H - 1, Math.ceil(y1));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const d = sdf(x + 0.5, y + 0.5);
    const a = Math.max(0, Math.min(1, 0.5 - d)) * alpha;
    if (a <= 0) continue;
    if (outline && d > -ow - 1) {
      const t = Math.max(0, Math.min(1, (d + ow + 0.5)));
      blend(x, y, fill, a);
      blend(x, y, outline, a * t);
    } else blend(x, y, fill, a);
  }
}

const OUT = hex("#3A2418"); // warm near-black-brown outline everywhere

function ellipse(cx: number, cy: number, rx: number, ry: number, rot: number,
                 fill: RGB, ow = 7, alpha = 1, outline: RGB | null = OUT) {
  const r = Math.max(rx, ry) + 4, cs = Math.cos(rot), sn = Math.sin(rot);
  paint(cx - r, cy - r, cx + r, cy + r, (x, y) => {
    const dx = x - cx, dy = y - cy;
    const u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry;
    return (Math.hypot(u, v) - 1) * Math.min(rx, ry);
  }, fill, outline, ow, alpha);
}
const circle = (cx: number, cy: number, r: number, fill: RGB, ow = 7, alpha = 1, outline: RGB | null = OUT) =>
  ellipse(cx, cy, r, r, 0, fill, ow, alpha, outline);

function capsule(x1: number, y1: number, x2: number, y2: number, r: number,
                 fill: RGB, ow = 6, alpha = 1, outline: RGB | null = OUT) {
  const vx = x2 - x1, vy = y2 - y1, len2 = vx * vx + vy * vy || 1;
  paint(Math.min(x1, x2) - r - 4, Math.min(y1, y2) - r - 4,
        Math.max(x1, x2) + r + 4, Math.max(y1, y2) + r + 4, (x, y) => {
    let t = ((x - x1) * vx + (y - y1) * vy) / len2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(x - (x1 + vx * t), y - (y1 + vy * t)) - r;
  }, fill, outline, ow, alpha);
}

function poly(pts: [number, number][], fill: RGB, ow = 6, alpha = 1, outline: RGB | null = OUT) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  paint(Math.min(...xs) - 4, Math.min(...ys) - 4, Math.max(...xs) + 4, Math.max(...ys) + 4, (x, y) => {
    let inside = false, dmin = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[j], [bx, by] = pts[i];
      if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
      let t = ((x - ax) * vx + (y - ay) * vy) / l2;
      t = Math.max(0, Math.min(1, t));
      dmin = Math.min(dmin, Math.hypot(x - (ax + vx * t), y - (ay + vy * t)));
    }
    return inside ? -dmin : dmin;
  }, fill, outline, ow, alpha);
}

// Stroked arc: centre, radius, angle span (radians), stroke half-width.
function arc(cx: number, cy: number, r: number, a0: number, a1: number, hw: number,
             fill: RGB, alpha = 1) {
  const R = r + hw + 4;
  paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
    let a = Math.atan2(y - cy, x - cx);
    const mid = (a0 + a1) / 2;
    while (a - mid > Math.PI) a -= 2 * Math.PI;
    while (a - mid < -Math.PI) a += 2 * Math.PI;
    const ca = Math.max(a0, Math.min(a1, a));
    return Math.hypot(x - (cx + r * Math.cos(ca)), y - (cy + r * Math.sin(ca))) - hw;
  }, fill, null, 0, alpha);
}

// ---- PNG encoder (filter 0 rows, zlib level 9, CRC32) ----
const CRC = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0;
    Buffer.from(px.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- Scene: the cat is asleep ON the alarm. Effort below, bliss above. ----
const ORANGE = hex("#F58A2A"), ORANGE_D = hex("#D96C14"), CREAM = hex("#FFF1DC");
const RED = hex("#E23B2E"), RED_D = hex("#B91F14"), GOLD = hex("#FFC53D");
const PINK = hex("#FF9FB2"), INK = hex("#3A2418"), WHITE = hex("#FFFFFF");
const TEAL = hex("#2E8C83"), BLUE = hex("#7FC8E8");

// Dawn backdrop: warm gradient + a big soft sun disc behind the cat.
for (let y = 0; y < H; y++) {
  const t = y / H;
  const c: RGB = [255 - 18 * t, 233 - 52 * t, 196 - 78 * t];
  for (let x = 0; x < W; x++) blend(x, y, c, 1);
}
circle(660, 430, 400, hex("#FFF7E2"), 0, 0.85, null);
// Rug: teal oval grounds the pair and pops the orange/red against it.
ellipse(512, 862, 470, 128, 0, TEAL, 8);
ellipse(512, 862, 408, 98, 0, hex("#3AA79B"), 0, 1, null);
ellipse(512, 850, 430, 92, 0, hex("#1F5F58"), 0, 0.35, null); // contact shadow

// Cat body first (behind the clock): one huge serene loaf, right of frame.
ellipse(668, 612, 348, 252, -0.10, ORANGE, 9);
ellipse(724, 736, 228, 126, -0.10, CREAM, 0, 0.95, null); // belly
// Body stripes: short confident arcs down the back.
for (const [sx, sy, ex, ey] of [[846, 436, 884, 486], [908, 520, 936, 574], [916, 624, 934, 676]] as const)
  capsule(sx, sy, ex, ey, 12, ORANGE_D, 0, 0.9, null);

// Tail wraps the front, tip cream, stripes across it — it owns the floor.
const tail: [number, number][] = [[958, 700], [940, 806], [820, 884], [640, 912], [460, 900], [330, 864]];
for (let i = 0; i < tail.length - 1; i++)
  capsule(tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], 50, OUT, 0, 1, null);
for (let i = 0; i < tail.length - 1; i++)
  capsule(tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], 42, ORANGE, 0, 1, null);
circle(322, 862, 50, OUT, 0, 1, null);
circle(322, 862, 42, CREAM, 0, 1, null);
for (const [sx, sy, ex, ey] of [[872, 842, 884, 892], [742, 874, 748, 924], [606, 880, 606, 930]] as const)
  capsule(sx, sy, ex, ey, 12, ORANGE_D, 0, 0.9, null);

// Clock legs splayed under the weight; one shoe kicked clean off.
capsule(268, 752, 196, 842, 17, INK, 0);
capsule(432, 752, 512, 830, 17, INK, 0);
ellipse(182, 852, 52, 24, -0.25, RED_D, 7);           // remaining shoe
ellipse(108, 742, 46, 22, 0.9, RED_D, 7);             // flying shoe
arc(150, 700, 66, Math.PI * 0.9, Math.PI * 1.45, 5, INK, 0.55); // its flight path

// Bells + stems (right bell will be muffled by the paw, drawn later).
capsule(272, 500, 232, 442, 13, INK, 0);
capsule(428, 500, 500, 462, 13, INK, 0);
ellipse(218, 428, 82, 58, -0.55, GOLD, 8);
ellipse(548, 478, 92, 64, 0.55, GOLD, 8);
circle(350, 452, 24, RED_D, 7);                        // hammer knob
capsule(350, 452, 350, 500, 10, INK, 0);
// Ringing motion arcs off the free (left) bell only — the other is silenced.
arc(218, 428, 112, Math.PI * 0.78, Math.PI * 1.5, 7, INK, 0.8);
arc(218, 428, 148, Math.PI * 0.86, Math.PI * 1.42, 7, INK, 0.5);
arc(482, 428, 108, Math.PI * -0.35, Math.PI * 0.18, 6, INK, 0.35); // faint, muffled

// Clock body: squashed red rim, cream dial. Ticks only — never numerals.
ellipse(350, 632, 196, 172, -0.04, RED, 9);
ellipse(350, 632, 158, 136, -0.04, CREAM, 7);
for (let i = 0; i < 12; i++) {
  const a = (i / 12) * Math.PI * 2;
  capsule(350 + 128 * Math.cos(a), 632 + 110 * Math.sin(a),
          350 + 142 * Math.cos(a), 632 + 122 * Math.sin(a), i % 3 === 0 ? 7 : 4, INK, 0);
}
// Hands at seven sharp: minute up, hour down-left. The cat does not care.
capsule(350, 632, 350, 540, 9, INK, 0);
capsule(350, 632, 292, 692, 11, INK, 0);
circle(350, 632, 15, RED_D, 5);

// Clock face: bulging eyes rolled up at the cat, screaming mouth, sweat.
ellipse(288, 582, 34, 40, 0, WHITE, 6);
ellipse(412, 582, 34, 40, 0, WHITE, 6);
circle(292, 562, 13, INK, 0, 1, null);                 // pupils up at the cat
circle(416, 562, 13, INK, 0, 1, null);
circle(297, 556, 4, WHITE, 0, 1, null);
circle(421, 556, 4, WHITE, 0, 1, null);
capsule(252, 528, 316, 544, 9, INK, 0);                 // strained brows
capsule(448, 528, 384, 544, 9, INK, 0);
ellipse(350, 724, 40, 48, 0, hex("#7A1E14"), 7);       // open scream
ellipse(350, 748, 26, 20, 0, PINK, 0, 1, null);        // tongue
ellipse(238, 672, 26, 16, 0, PINK, 0, 0.65, null);     // effort blush
ellipse(462, 672, 26, 16, 0, PINK, 0, 0.65, null);
for (const [dx, dy, s] of [[132, 540, 26], [104, 640, 20]] as const)
  poly([[dx, dy - s], [dx + s * 0.72, dy + s * 0.55], [dx, dy + s], [dx - s * 0.72, dy + s * 0.55]], BLUE, 5);

// Cat head draped over the clock's top-right: the alarm is her pillow.
poly([[452, 268], [408, 128], [548, 196]], ORANGE, 9);            // upright ear
poly([[462, 238], [440, 162], [520, 202]], PINK, 0, 1, null);
poly([[742, 210], [866, 150], [806, 300]], ORANGE, 9);            // flopped ear
poly([[752, 224], [826, 188], [792, 278]], PINK, 0, 1, null);
ellipse(606, 356, 222, 182, 0.10, ORANGE, 9);
ellipse(612, 452, 128, 82, 0.06, CREAM, 0, 0.95, null);           // muzzle/chin
for (const [sx, sy] of [[540, 216], [606, 200], [672, 214]] as const)
  capsule(sx, sy, sx + 6, sy + 44, 11, ORANGE_D, 0, 0.9, null);   // forehead stripes
// Blissfully shut eyes: two happy arcs. Nothing will open them.
arc(516, 348, 44, Math.PI * 0.12, Math.PI * 0.88, 10, INK);
arc(700, 348, 44, Math.PI * 0.12, Math.PI * 0.88, 10, INK);
poly([[588, 414], [640, 414], [614, 444]], PINK, 5);              // nose
arc(586, 448, 28, Math.PI * 0.08, Math.PI * 0.92, 7, INK);        // contented mouth
arc(642, 448, 28, Math.PI * 0.08, Math.PI * 0.92, 7, INK);
ellipse(452, 432, 34, 20, 0, PINK, 0, 0.6, null);                  // cheeks
ellipse(768, 432, 34, 20, 0, PINK, 0, 0.6, null);
for (const s of [-1, 1]) for (const dy of [-16, 4, 24])           // whiskers
  capsule(614 + s * 66, 428 + dy, 614 + s * 196, 416 + dy * 2.1, 5, INK, 0, 0.75, null);

// The muffling paw: foreleg flops down and pins the right bell silent.
capsule(706, 566, 540, 504, 58, OUT, 0, 1, null);
capsule(706, 566, 540, 504, 50, ORANGE, 0, 1, null);
ellipse(512, 496, 70, 54, 0.5, OUT, 0, 1, null);
ellipse(512, 496, 62, 46, 0.5, ORANGE, 0, 1, null);
for (const [tx, ty, ex, ey] of [[486, 476, 474, 516], [524, 466, 520, 508], [562, 472, 568, 514]] as const)
  capsule(tx, ty, ex, ey, 6, ORANGE_D, 0, 0.9, null);             // toe lines
// Second paw dangles limp over the dial's edge, utterly unbothered.
capsule(724, 584, 574, 684, 54, OUT, 0, 1, null);
capsule(724, 584, 574, 684, 46, ORANGE, 0, 1, null);
ellipse(560, 694, 62, 50, 0.7, OUT, 0, 1, null);
ellipse(560, 694, 54, 42, 0.7, ORANGE, 0, 1, null);
for (const [tx, ty, ex, ey] of [[524, 668, 512, 706], [560, 660, 556, 700]] as const)
  capsule(tx, ty, ex, ey, 6, ORANGE_D, 0, 0.9, null);

// Sleep bubbles rising from her nose — bubbles, not letters.
for (const [bx, by, br] of [[806, 330, 26], [862, 252, 38], [922, 158, 54]] as const) {
  circle(bx, by, br, BLUE, 6, 0.4, INK);
  circle(bx - br * 0.34, by - br * 0.36, br * 0.26, WHITE, 0, 0.85, null);
}

const png = encodePNG();
if (png.length > 1048576) throw new Error(`entry.png ${png.length} bytes exceeds 1 MiB gate`);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`entry.png ${W}x${H} ${png.length} bytes -> ${join(outDir, "entry.png")}`);
