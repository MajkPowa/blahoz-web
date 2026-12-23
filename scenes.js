// Scény: každá kreslí tónovou mapu (světlost + akcent), stébla z ní udělá engine.js
(() => {
const { spr, tone, calm } = Stebla;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rnd = i => { const x = Math.sin(i * 127.1 + 11.3) * 43758.5453; return x - Math.floor(x); };
const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), r, 0, 7); g.fill(); };

function reeds(g, x0, x1, y, h, n, seed, t, l = .05) {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = rnd(seed + i), b = rnd(seed + i * 3.7 + 5), x = mix(x0, x1, (i + a * .9) / n), hh = h * (.5 + .5 * b), sw = Math.sin(t * .9 + i * 1.7) * hh * .025 + (a - .5) * hh * .16;
    g.strokeStyle = tone(l); g.lineWidth = 3 + hh * .008; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - hh * .5, x + sw, y - hh); g.stroke();
    if (i % 3 !== 1) { g.fillStyle = tone(l * .4, 0); ell(g, x + sw * 1.0, y - hh * .93, 5 + hh * .013, hh * .085, sw / hh); }
    g.lineWidth = 2.5 + hh * .006; const s = a > .5 ? 1 : -1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * hh * .05, y - hh * .55, x + s * hh * (.16 + .16 * b) + sw, y - hh * (.55 + .25 * a)); g.stroke();
  }
}
function water(g, x, y, w, h, t, a = .5) {
  const n = Math.max(6, h / 9 | 0);
  for (let j = 0; j < n; j++) { const f = j / n, yy = y + h * Math.pow(f, 1.25); g.fillStyle = tone(0, 0, a * (.28 + .34 * (.5 + .5 * Math.sin(j * 2.4 + t * 1.1)) + f * .3)); g.fillRect(x + Math.sin(j * 1.9 + t * .5) * 16, yy, w, h / n * .56); }
}
function lily(g, x, y, r, fl) { g.fillStyle = tone(.1); ell(g, x, y, r, r * .26); g.fillStyle = tone(.75); path(g, [[x, y], [x + r * .9, y - r * .16], [x + r * .9, y + r * .1]]);
  if (fl) for (let i = -2; i <= 2; i++) { g.fillStyle = tone(.85 - .1 * Math.abs(i), i % 2 ? 0 : 1); ell(g, x - r * .1 + i * r * .13, y - r * (.36 - .05 * Math.abs(i)), r * .1, r * .3, i * .42); } }
function spruce(g, x, y, h, l) { const w = h * .36; g.fillStyle = tone(l); const P = [[x, y - h]]; const R = [], L = []; for (let i = 1; i <= 6; i++) { const f = i / 6, yy = y - h + h * .94 * f; R.push([x + w * .5 * f, yy], [x + w * .5 * f * .62, yy - h * .018]); L.push([x - w * .5 * f, yy], [x - w * .5 * f * .62, yy - h * .018]); } path(g, [...P, ...R, [x, y - h * .06], ...L.reverse().map((q, i, a) => a[i ^ 1] || q)]); g.fillRect(x - h * .018, y - h * .08, h * .036, h * .08);
  g.fillStyle = tone(cl(l + .28), 0, .8); path(g, [[x - w * .02, y - h * .95], [x - w * .1, y - h * .5], [x - w * .32, y - h * .12], [x - w * .12, y - h * .16]]); }
function cabin(g, x, y, s, lit) { // chata: pata střechy, stín štítu, okna
  g.fillStyle = tone(.62); g.fillRect(x - s * .5, y - s * .42, s, s * .42);
  g.fillStyle = tone(.3); g.fillRect(x + s * .16, y - s * .42, s * .34, s * .42);
  g.fillStyle = tone(.06); path(g, [[x - s * .62, y - s * .38], [x - s * .12, y - s * .86], [x + s * .44, y - s * .86], [x + s * .64, y - s * .38]]);
  g.fillStyle = tone(.8); path(g, [[x - s * .5, y - s * .41], [x - s * .12, y - s * .79], [x + s * .17, y - s * .41]]);
  g.fillStyle = tone(.04); g.fillRect(x + s * .3, y - s * 1.0, s * .08, s * .2);
  for (const [a, b] of [[-.42, .16], [-.16, .16], [.24, .18]]) { g.fillStyle = tone(lit > .4 ? .1 : .04, lit > .4 ? 1 : 0); g.fillRect(x + s * a, y - s * .32, s * b, s * .19); }
  g.fillStyle = tone(.04); g.fillRect(x + s * .02, y - s * .29, s * .1, s * .29);
  if (lit > .1 && !calm.matches) for (let i = 0; i < 5; i++) { const f = (i / 5 + (performance.now() / 9000)) % 1; g.fillStyle = tone(.5, 0, .28 * (1 - f) * lit); ell(g, x + s * (.34 + .16 * f + .05 * Math.sin(f * 9)), y - s * (1.02 + f * .7), s * (.05 + f * .11), s * (.05 + f * .09)); } }
function castle(g, x, y, s) { // Mikulov: kopec, zámek s věží, naproti Svatý kopeček
  g.fillStyle = tone(.42); g.beginPath(); g.moveTo(x + s * .55, y); g.bezierCurveTo(x + s * .8, y - s * .1, x + s * .95, y - s * .46, x + s * 1.2, y - s * .46); g.bezierCurveTo(x + s * 1.5, y - s * .46, x + s * 1.6, y - s * .1, x + s * 2, y); g.fill();
  g.fillStyle = tone(.75); g.fillRect(x + s * 1.13, y - s * .53, s * .13, s * .09); g.fillRect(x + s * 1.1, y - s * .58, s * .035, s * .14); g.fillRect(x + s * 1.255, y - s * .58, s * .035, s * .14); g.fillStyle = tone(.1); ell(g, x + s * 1.195, y - s * .53, s * .045, s * .045);
  g.fillStyle = tone(.24); g.beginPath(); g.moveTo(x - s * 1.1, y); g.bezierCurveTo(x - s * .7, y - s * .12, x - s * .6, y - s * .3, x - s * .3, y - s * .32); g.lineTo(x + s * .32, y - s * .32); g.bezierCurveTo(x + s * .55, y - s * .28, x + s * .6, y - s * .1, x + s * .9, y); g.fill();
  const W = (a, b, c, d) => { g.fillStyle = tone(.86); g.fillRect(x + s * a, y - s * b, s * c, s * d); g.fillStyle = tone(.05); path(g, [[x + s * (a - .012), y - s * b], [x + s * (a + .03), y - s * (b + .075)], [x + s * (a + c - .03), y - s * (b + .075)], [x + s * (a + c + .012), y - s * b]]); for (let i = 0; i < c / .055; i++) for (const r of [.03, .1]) if (r + .05 < d) { g.fillStyle = tone(.12, 0); g.fillRect(x + s * (a + .018 + i * .055), y - s * (b - r), s * .02, s * .036); } };
  W(-.42, .5, .3, .2); W(.05, .53, .3, .23); W(-.14, .47, .2, .17);
  g.fillStyle = tone(.92); g.fillRect(x - s * .105, y - s * .72, s * .11, s * .36); g.fillStyle = tone(.45); g.fillRect(x - s * .03, y - s * .72, s * .035, s * .36);
  g.fillStyle = tone(.05); ell(g, x - s * .05, y - s * .73, s * .072, s * .055); g.fillRect(x - s * .075, y - s * .83, s * .05, s * .08); ell(g, x - s * .05, y - s * .83, s * .04, s * .035); g.fillRect(x - s * .054, y - s * .94, s * .009, s * .1); g.fillRect(x - s * .075, y - s * .66, s * .022, s * .045); }
function vines(g, w, y, h) { for (let r = 0; r < 5; r++) { const f = r / 5, yy = y + h * f * f + 6, n = 16 - r * 2, sz = 7 + r * 7; for (let i = 0; i <= n; i++) { const x = w * i / n + (r % 2) * w / n / 2; g.fillStyle = tone(.28 - r * .04); ell(g, x, yy, sz * 1.25, sz * .8); g.fillStyle = tone(.55); ell(g, x - sz * .3, yy - sz * .28, sz * .6, sz * .3); g.fillStyle = tone(.05); g.fillRect(x - 2, yy, 4, sz * 1.4); if (r > 1 && i % 2) { g.fillStyle = tone(.5, 1); ell(g, x + sz * .5, yy + sz * .35, sz * .24, sz * .34); } } } }

// had: tělo po křivce, vzor po něm klouže, hlava se sluncem v oku a jazyk
function snake(g, pts, R, t) {
  const P = [], n = pts.length, at = (i, k) => pts[Math.max(0, Math.min(n - 1, i))][k];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 26; j++) { const u = j / 26, c = k => .5 * (2 * at(i, k) + (at(i + 1, k) - at(i - 1, k)) * u + (2 * at(i - 1, k) - 5 * at(i, k) + 4 * at(i + 1, k) - at(i + 2, k)) * u * u + (3 * at(i, k) - at(i - 1, k) - 3 * at(i + 1, k) + at(i + 2, k)) * u * u * u); P.push([c(0), c(1)]); }
  let L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1];
  const rr = i => { const a = L[i] / T, z = (T - L[i]) / R; return R * Math.pow(Math.min(1, a * 3.2), .6) * (.66 + .34 * ss(1.2, 5, z)); };
  P.forEach(([x, y], i) => { g.fillStyle = tone(.08); ell(g, x, y, rr(i), rr(i)); });
  P.forEach(([x, y], i) => { const q = Math.sin(L[i] / R * 1.7 - t * .9); g.fillStyle = q > .1 ? tone(.13) : tone(.84); const r = rr(i); ell(g, x, y, r * .8, r * .8); });
  P.forEach(([x, y], i) => { const q = Math.sin(L[i] / R * 1.7 - t * .9); if (q > .1 && q < .42 || q > .86) { g.fillStyle = tone(q > .86 ? .52 : .02); const r = rr(i); ell(g, x, y - r * .2, r * .4, r * .36); } });
  const e = P[P.length - 1], b = P[P.length - 9], a = Math.atan2(e[1] - b[1], e[0] - b[0]); g.save(); g.translate(e[0], e[1]); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1);
  const f = calm.matches ? .7 : Math.max(0, Math.sin(t * 1.3)) * (.75 + .25 * Math.sin(t * 17)); if (f > .05) { g.strokeStyle = tone(.5, 1); g.lineWidth = Math.max(3, R * .16); g.lineCap = 'round'; g.beginPath(); g.moveTo(R * 1.6, R * .22); g.lineTo(R * (1.7 + 1.0 * f), R * .26); g.lineTo(R * (1.7 + 1.55 * f), R * -.08); g.moveTo(R * (1.7 + 1.0 * f), R * .26); g.lineTo(R * (1.7 + 1.6 * f), R * .56); g.stroke(); }
  g.fillStyle = tone(.08); ell(g, R * .55, 0, R * 1.42, R * .92); g.fillStyle = tone(.8); ell(g, R * .6, R * .3, R * 1.18, R * .44); g.fillStyle = tone(.24); ell(g, R * .45, -R * .28, R * 1.12, R * .46); g.fillStyle = tone(.95); ell(g, R * .86, -R * .3, R * .34, R * .32); g.fillStyle = tone(.5, 1); ell(g, R * .88, -R * .3, R * .26, R * .25); g.fillStyle = tone(0); ell(g, R * .9, -R * .3, R * .08, R * .22);
  g.restore();
}
const esko = (x, y, s, t) => [[-.62, .4], [-.46, .33], [-.24, .4], [.06, .42], [.36, .36], [.44, .16], [.2, .04], [-.12, .06], [-.36, -.06], [-.3, -.26], [-.02, -.3], [.2, -.32]].map(([a, b], i) => [x + a * s, y + (b + (calm.matches ? 0 : Math.sin(t * .9 + i) * .012)) * s]);

// stébla se ke kraji plátna ztenčí do ztracena
function fade(g, x0, y0, x1, y1, w, h) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }

const N = {}; // stav pro sekce řízené scrollem
window.SCS = N;
window.SC = {
  hero(g, w, h, s) {
    const tall = h > w, H = tall ? Math.min(h * .56, w * 1.06) : Math.min(h * .84, w * .515), cx = tall ? w * .5 : w * .705, by = h * (tall ? 1.0 : 1.04);
    water(g, 0, h * .9, w, h * .12, s.t, .5);
    reeds(g, w * (tall ? .72 : .9), w * 1.02, h * 1.02, h * (tall ? .3 : .42), tall ? 5 : 8, 3, s.t);
    spr(g, 'zebra', cx, by, H, .12 + s.mx * .62);
    reeds(g, w * -.02, w * (tall ? .4 : .26), h * 1.04, h * (tall ? .16 : .24), tall ? 7 : 10, 40, s.t);
    reeds(g, w * .45, w * 1.0, h * 1.05, h * .13, 14, 90, s.t);
    if (!tall) { const K = h * .27, x = w * .36, y = h * .885; g.strokeStyle = tone(.05); g.lineWidth = 9; g.beginPath(); g.moveTo(x + w * .012, h * 1.02); g.quadraticCurveTo(x + w * .014, h * .9, x + K * .02, y - K * .24); g.stroke(); spr(g, 'lednacek', x, y, K, .3 + s.mx * .6); }
  },
  lemur(g, w, h, s) { spr(g, 'kata', w * .52, h * 1.02, Math.min(h * 1.0, w * 1.15), s.mx); },
  had(g, w, h, s) { const W = (x, i) => x * w, m = (y, i) => (y + (calm.matches ? 0 : Math.sin(s.t * .8 + i * 1.3) * .012)) * h, n = w < 900; const L = n ? [[1.2, .9], [1.0, .84], [.8, .92], [.58, .84], [.36, .9], [.17, .78], [.12, .56], [.27, .42], [.48, .5], [.62, .36], [.66, .2]] : [[1.12, .9], [.98, .86], [.84, .94], [.7, .87], [.56, .94], [.42, .85], [.27, .91], [.13, .82], [.075, .62], [.14, .43], [.27, .47], [.35, .36], [.385, .21]]; snake(g, L.map(([x, y], i) => [W(x), m(y, i)]), Math.min(h * .062, w * .06), s.t); },
  lvicek(g, w, h, s) { const H = Math.min(h * 1.75, w * 1.6); spr(g, 'lvicek', w * .5, h * .44 + H * .77, H, s.mx); },
  kosman(g, w, h, s) { const H = Math.min(h * 1.25, w * .98); spr(g, 'kosman', w * .47, h * .5 + H * .52, H, s.mx); fade(g, w * .09, 0, w * .3, 0, w, h); },
  slon(g, w, h, s) { const n = w < 900, H = n ? Math.min(h, w * .9) : Math.min(h * .98, w * .58); water(g, 0, h * .9, w, h * .12, s.t, .55); spr(g, 'slon', w * (n ? .52 : .735), h * 1.02, H, .5 + .5 * Math.sin(s.t * .5 + s.mx * 2)); },
  chameleon(g, w, h, s) { const H = Math.min(h * 1.3, w * .98); const f = calm.matches ? .1 : (s.t * .16) % 1; spr(g, 'chameleon', w * .5, h * .5 + H * .5, H, f); fade(g, 0, 0, w * .2, 0, w, h); },
  lvicekF(g, w, h, s) { SC.lvicek(g, w, h, s); fade(g, 0, h, 0, h * .7, w, h); },
  rys(g, w, h, s) { reeds(g, 0, w, h * 1.02, h * .62, 14, 7, s.t, .16); spr(g, 'rys', w * .5, h * 1.02, Math.min(h * .98, w * 1.2), s.mx); reeds(g, -10, w * .3, h * 1.04, h * .34, 7, 60, s.t); reeds(g, w * .72, w * 1.02, h * 1.04, h * .4, 7, 70, s.t); },
  lednacek(g, w, h, s) { const H = Math.min(h * .62, w * .7); reeds(g, w * .1, w * .95, h * 1.02, h * .5, 10, 21, s.t); g.strokeStyle = tone(.05); g.lineWidth = 10; g.beginPath(); g.moveTo(w * .52, h * 1.02); g.quadraticCurveTo(w * .5, h * .8, w * .46, h * .1 + H * .74); g.stroke(); spr(g, 'lednacek', w * .47, h * .1 + H, H, s.mx); },
  // panely projektů
  pSedlec(g, w, h, s) { reeds(g, 0, w, h * 1.0, h * .5, 26, 5, s.t, .2); spr(g, 'zebra', w * .24, h * .99, Math.min(h * .72, w * .6), .3 + s.mx * .5); spr(g, 'rys', w * .6, h * 1.02, Math.min(h * .68, w * .8), s.mx); water(g, 0, h * .94, w, h * .08, s.t); reeds(g, w * .72, w * 1.02, h * 1.03, h * .42, 9, 70, s.t); },
  pBlatnice(g, w, h, s) { SC.les(g, w, h, { ...s, d: .72 }); },
  pMikulov(g, w, h, s) { const z = Math.min(w * .5, h * .78); castle(g, w * .5, h * .74, z); vines(g, w, h * .76, h * .24); },
  // procházka zoo: kamera jede podél potoka
  walk(g, w, h, s) {
    const c = N.walk ?? 0, V = Math.max(w, h * .86), fo = [.6, 1.46, 2.55, 3.55], i0 = Math.min(2, c | 0), F = V > w + 1 ? mix(fo[i0], fo[i0 + 1], c - i0) : c + .5, X = x => (x - F) * V + w / 2, y = h * .9, t = s.t, u = Math.min(h * .62, V * .62), sm = w < 700 ? .8 : 1;
    const on = (x, r = .5) => X(x) > -V * r && X(x) < w + V * r;
    for (let i = 0; i < 26; i++) { const x = X(-.1 + i * .17 + rnd(i) * .1) * 1 + c * V * .5; if (x > -200 && x < w + 200) spruce(g, x, y - h * .05, h * (.16 + .12 * rnd(i + 9)), .62); }
    g.fillStyle = tone(.3); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 20; x += 20) { const q = (x - w / 2) / V + F; g.lineTo(x, y - h * .02 + Math.sin(q * 5.1) * h * .012); } g.lineTo(w, h); g.fill();
    water(g, 0, h * .925, w, h * .08, t, .9);
    // jezírko
    if (on(.55, .9)) { g.save(); water(g, X(.02), h * .79, V * .92, h * .16, t, .8); g.restore(); for (const [a, b, r, f] of [[.12, .86, .05, 1], [.24, .9, .07, 0], [.36, .83, .045, 1], [.5, .9, .075, 1], [.66, .85, .05, 0], [.76, .91, .06, 1]]) lily(g, X(a), h * b, V * r * .8, f); reeds(g, X(.78), X(.98), h * .95, u * .82, 9, 4, t); reeds(g, X(-.04), X(.08), h * .97, u * .5, 5, 14, t);
      g.strokeStyle = tone(.05); g.lineWidth = 10; g.beginPath(); g.moveTo(X(.7), h * .9); g.quadraticCurveTo(X(.71), h * .7, X(.66), h * .5); g.stroke(); spr(g, 'lednacek', X(.66), h * .57, u * .56 * sm, .2 + s.mx * .7); }
    // lemuři, plazi, dvorek
    if (on(1.5, .9)) { spr(g, 'kata', X(1.42), y + h * .03, u * .98 * sm, s.mx); spr(g, 'kata', X(1.68), y + h * .02, u * .66 * sm, 1 - s.mx, 1); g.fillStyle = tone(.18); ell(g, X(1.93), y - h * .02, V * .1, h * .05); spr(g, 'chameleon', X(1.95), y - h * .0, u * .4 * sm, (t * .14) % 1); }
    // tůně: rys, zebra, velbloud
    if (on(2.55, 1.1)) { water(g, X(2.12), h * .84, V * .3, h * .1, t, .8); reeds(g, X(2.1), X(2.24), h * .95, u * .7, 7, 31, t); spr(g, 'velbloud', X(2.86), y + h * .015, u * .92 * sm, .3 + s.mx * .5, 1); spr(g, 'zebra', X(2.6), y + h * .035, u * .98 * sm, .2 + s.mx * .6); spr(g, 'rys', X(2.31), y + h * .045, u * .74 * sm, s.mx); }
    // Včelínek
    if (on(3.5, 1)) { water(g, X(3.06), h * .74, V * 1.1, h * .26, t, 1); reeds(g, X(3.1), X(3.42), h * .98, u * .86, 12, 51, t); reeds(g, X(3.78), X(4.06), h * 1.0, u * 1.05, 12, 77, t); for (const [a, b, r, f] of [[3.5, .84, .05, 1], [3.62, .92, .07, 0], [3.72, .86, .045, 1]]) lily(g, X(a), h * b, V * r * .8, f); }
  },
  owls(g, w, h, s) {
    const p = N.owls ?? .6, tall = h > w * 1.1, S = Math.min(h * (tall ? .3 : .46), w * (tall ? .6 : .3));
    g.fillStyle = tone(.9); ell(g, w * (tall ? .78 : .86), h * .17, S * .2, S * .2); g.fillStyle = tone(.62); ell(g, w * (tall ? .78 : .86) - S * .05, h * .17 + S * .03, S * .05, S * .04); ell(g, w * (tall ? .78 : .86) + S * .07, h * .17 - S * .07, S * .035, S * .03);
    const P = tall ? [[.3, .34, .8], [.7, .52, .92], [.3, .72, 1], [.72, .92, 1.1]] : [[.14, .5, .8], [.38, .42, .95], [.62, .56, 1.05], [.83, .82, 1.25]];
    P.forEach(([x, y, k], i) => { const a = ss(i * .2, i * .2 + .34, p); if (a <= 0) return; const e = 1 - Math.pow(1 - a, 3); spr(g, 'sova', w * mix(x - .28, x, e), h * mix(y + .5, y, e) + S * k * .4 + Math.sin(s.t * 1.1 + i * 2) * 8, S * k * mix(.5, 1, e), calm.matches ? .1 + i * .2 : (s.t * (.62 + i * .05) + i * .27) % 1, 0, 1); });
  },
  pavilon(g, w, h, s) { const n = 13, c = w / n, p = N.pav ?? 1; for (let i = 0; i < n; i++) { const a = ss(i / n * .7, i / n * .7 + .3, p), hh = h * (.62 + .3 * rnd(i * 2.3 + 1)) * a, x = i * c, y = h; if (hh < 4) continue; g.fillStyle = tone(.74); g.fillRect(x + c * .06, y - hh, c * .88, hh); g.fillStyle = tone(.08); g.fillRect(x + c * .06, y - hh, c * .88, h * .035); g.fillRect(x + c * .06, y - h * .03, c * .88, h * .03);
      const k = ['kata', 'lvicek', 'kosman', 'kata', 'lvicek'][i % 5]; g.save(); g.beginPath(); g.rect(x + c * .06, y - hh + h * .035, c * .88, hh); g.clip(); if (a > .6) spr(g, k, x + c * (k === 'kosman' ? .5 : .54), y - h * .02, Math.min(c * (k === 'kosman' ? .86 : 1.25), hh * .8), .5 + .5 * Math.sin(s.t * .6 + i * 1.3)); if (a > .6 && hh > c * 2.5) { const k2 = ['kosman', 'kata', 'lvicek', 'lvicek', 'kosman'][i % 5], yy = y - Math.max(c * 1.5, hh * .52); g.fillStyle = tone(.1); g.fillRect(x, yy, c, h * .016); spr(g, k2, x + c * .5, yy + (k2 === 'kata' ? c * .04 : c * .16), c * (k2 === 'kosman' ? .8 : 1.05), .5 + .5 * Math.sin(s.t * .5 + i * 2.1), i % 2); } g.restore(); } },
  les(g, w, h, s) {
    const d = s.d ?? N.day ?? .3, y = h * .8, lit = ss(.55, .8, d), sx = w * mix(.1, .92, d), sy = h * (.78 - Math.sin(cl(d) * Math.PI) * (s.d ? .6 : .4));
    const no = s.d ? 0 : ss(.84, .95, d), R = Math.min(w, h) * .075; if (no < 1) { g.fillStyle = tone(.16, 1, 1 - no); ell(g, sx, sy, R, R); } if (no > 0) { const mx = w * .8, my = h * (w < 700 ? .5 : .36); g.fillStyle = tone(.1, 1, no); ell(g, mx, my, R * .8, R * .8); }
    const m1 = w < 700 ? 9 : 26, m2 = w < 700 ? 6 : 15; for (let i = 0; i < m1; i++) spruce(g, w * (i / (m1 - 1)) + (rnd(i) - .5) * 40, y - h * .02, h * (.24 + .15 * rnd(i + 3)) * (s.d ? 1.3 : 1), .66);
    for (let i = 0; i < m2; i++) { const x = w * (i / (m2 - 1)) + (rnd(i + 40) - .5) * 60; if (Math.abs(x - w * .6) < Math.min(w, h) * .3) continue; spruce(g, x, y + h * .03, h * (.32 + .17 * rnd(i + 23)) * (s.d ? 1.35 : 1), .2); }
    cabin(g, w * .6, y + h * .035, Math.min(w * .42, h * (s.d ? .42 : .38)), lit);
    g.fillStyle = tone(.4); g.beginPath(); g.moveTo(0, h); g.lineTo(0, y); g.quadraticCurveTo(w * .4, y + h * .05, w, y + h * .02); g.lineTo(w, h); g.fill();
    water(g, 0, y + h * .07, w, h * .15, s.t, 1); reeds(g, -10, w * .2, h * 1.03, h * .3, 7, 12, s.t); reeds(g, w * .86, w * 1.02, h * 1.03, h * .26, 5, 18, s.t);
  },
  mikulov(g, w, h, s) { const z = Math.min(w * .46, h * .82); g.fillStyle = tone(.2, 1); ell(g, w * .86, h * .2, z * .13, z * .13); castle(g, w * .48, h * .76, z); vines(g, w, h * .77, h * .24); },
  // velikostní řada myší: od holátek po dospělé
  mysi(g, w, h, s) { const n = w < 560 ? 4 : 5, S = []; let sum = 0; for (let i = 0; i < n; i++) { const k = .24 + .76 * Math.pow(i / (n - 1), 1.1); S.push(k); sum += k; } const u = w * .97 / sum; let x = w * .015; S.forEach((k, i) => { const H = u * k * 1.3 * SPR.mys.h / SPR.mys.w * .98; spr(g, 'mys', x + u * k * .46, h * .8 + H * .3, H, .5 + .5 * Math.sin(s.t * .9 + i)); x += u * k; }); },
  potkani(g, w, h, s) { const H = Math.min(h * 1.3, w * .5); spr(g, 'potkan', w * .3, h * .5 + H * .47, H * .78, 0); spr(g, 'potkan', w * .7, h * .5 + H * .55, H * 1.0, 0); },
  hmyz(g, w, h, s) { const H = Math.min(h * 1.05, w * .42); const f = i => calm.matches ? .2 : (s.t * .5 + i) % 1; spr(g, 'cvrcek', w * .2, h * .94, H * .62, f(0)); spr(g, 'cvrcek', w * .5, h * .98, H * .86, f(.4)); spr(g, 'cvrcek', w * .82, h * 1.02, H * 1.05, f(.7), 1); },
  miniChata(g, w, h, s) { spruce(g, w * .2, h, h * .9, .3); spruce(g, w * .86, h, h * .7, .4); cabin(g, w * .52, h, Math.min(w * .62, h * .8), 0); },
  oddeleni(g, w, h, s) { const n = w < 700; const H = Math.min(h * 1.02, w * (n ? .6 : .32)); const L = n ? [['kosman', .24, .9], ['snake', .69, .82]] : [['kosman', .13, 1], ['snake', .385, .98], ['kata', .65, 1.02], ['chameleon', .88, .86]]; L.forEach(([k, x, q], i) => k === 'snake' ? snake(g, esko(w * x, h * 1.03 - H * .48, H * .92, s.t), H * .083, s.t) : spr(g, k, w * x, h * 1.03, H * q, k === 'chameleon' ? (calm.matches ? .1 : (s.t * .13) % 1) : s.mx, k === 'chameleon' ? 1 : 0)); },
  zebraBig(g, w, h, s) { const n = w < 700, H = n ? h * 1.7 : Math.max(h * 1.6, w * .84); spr(g, 'zebra', w * (n ? .8 : .86), h * .02 + H * .97, H, .3 + (1 - s.mx) * .5, 1); },
  typy(g, w, h, s) { const y = h * .86; for (let i = 0; i < 30; i++) spruce(g, w * (i / 29), y, h * (.44 + .3 * rnd(i + 3)), .68); const n = w < 700; cabin(g, w * (n ? .22 : .155), y + h * .03, Math.min(h * (n ? .5 : .74), w * (n ? .36 : .225)), 0); const x = w * (n ? .62 : .4), z = Math.min(h * (n ? .5 : .72), w * (n ? .36 : .23)); g.fillStyle = tone(.55); g.fillRect(x - z * .4, y - z * .5, z * .8, z * .53); g.fillStyle = tone(.05); path(g, [[x - z * .56, y - z * .4], [x, y - z * 1.02], [x + z * .56, y - z * .4], [x + z * .46, y - z * .36], [x, y - z * .82], [x - z * .46, y - z * .36]]); for (const a of [-.27, -.03, .16]) { g.fillStyle = tone(.05); g.fillRect(x + z * a, y - z * .36, z * .14, z * .17); } g.fillRect(x - z * .42, y - z * .14, z * .84, z * .035);
    for (let i = 0; i < 6; i++) { const m = Math.min(h * .3, w * (n ? .14 : .064)), bx = n ? w * (.1 + i * .165) : w * (.565 + i * .076), by = n ? h * .99 : y + h * .03; g.fillStyle = tone(.7); g.fillRect(bx - m * .42, by - m * .55, m * .84, m * .55); g.fillStyle = tone(.05); path(g, [[bx - m * .54, by - m * .5], [bx - m * .54, by - m * .62], [bx + m * .54, by - m * .82], [bx + m * .54, by - m * .7]]); g.fillStyle = tone(.05); g.fillRect(bx - m * .3, by - m * .4, m * .24, m * .4); g.fillStyle = tone(.5, 1); g.fillRect(bx + m * .04, by - m * .4, m * .28, m * .22); }
    g.fillStyle = tone(.35); g.fillRect(0, h * (n ? .985 : .89), w, h * .12); },
  kapitoly(g, w, h, s) { const k = N.kap || 0, H = Math.min(h * .96, w * 1.05); if (k === 0) { spr(g, 'kata', w * .38, h * 1.02, H * .98, s.mx); spr(g, 'kata', w * .77, h * 1.02, H * .62, 1 - s.mx, 1); } else if (k === 1) { const z = Math.min(w * .82, h * .8); spr(g, 'mys', w * .5, h * .5 + z * .5, z, .5 + .5 * Math.sin(s.t)); } else if (k === 2) spr(g, 'kosman', w * .5, h * .52 + H * .5, Math.min(H, w * .86), s.mx); else spr(g, 'lvicek', w * .5, h * 1.04, H * 1.04, s.mx); },
  most(g, w, h, s) { // Morava a Indie: vinice a kopec vlevo, palmy vpravo, mezi nimi let hejna
    const y = h * .84, z = Math.min(w * .13, h * .42); castle(g, w * .12, y, z); 
    for (const [x, k, q] of [[.8, .8, 1], [.87, 1, -1], [.94, .7, 1]]) { const X = w * x, H = h * .8 * k, tx = X + q * H * .08; g.strokeStyle = tone(.12); g.lineWidth = 6 + H * .02; g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + q * H * .1, y - H * .5, tx, y - H * .84); g.stroke(); for (let i = 0; i < 9; i++) { const a = -Math.PI * (i / 8) + Math.sin(s.t * .8 + i) * .04, r = H * .36; g.fillStyle = tone(.08 + (i % 2) * .2); g.beginPath(); g.moveTo(tx, y - H * .84); g.quadraticCurveTo(tx + Math.cos(a) * r * .6, y - H * .84 + Math.sin(a) * r * .75 - r * .16, tx + Math.cos(a) * r, y - H * .84 + Math.sin(a) * r * .5 + r * .28); g.quadraticCurveTo(tx + Math.cos(a) * r * .5, y - H * .84 + Math.sin(a) * r * .45, tx, y - H * .84); g.fill(); } }
    g.fillStyle = tone(.3); g.fillRect(0, y, w, h * .02); water(g, 0, y + h * .03, w, h * .14, s.t, .8);
    const A = q => [w * mix(.16, .84, q), y - h * .18 - Math.sin(q * Math.PI) * h * .5]; for (let i = 0; i < 46; i++) { const q = i / 45, [x, yy] = A(q), on = calm.matches ? 1 : (q - s.t * .08 + 9) % 1; g.fillStyle = tone(.2 + .5 * on, 1, .95); ell(g, x, yy, w * .0065, h * .016 + h * .03 * (1 - on)); } },
  slonBazen(g, w, h, s) { const H = Math.min(h * .98, w * 1.02); spr(g, 'slon', w * .52, h * .97, H, .5 + .5 * Math.sin(s.t * .5)); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(0, h * .68, w, h); g.globalCompositeOperation = 'source-over'; for (let j = 0; j < 11; j++) { const yy = h * (.685 + j * .031), q = g.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, tone(.1, 0, .22 + .6 * Math.pow(.5 + .5 * Math.sin(i * 1.5 - s.t * 1.8 + j * .9), 2))); g.fillStyle = q; g.fillRect(0, yy, w, h * .018); } },
  ostrovy(g, w, h, s) { const L = [[.27, .4, .19, 0], [.6, .24, .15, 1], [.84, .5, .15, 0], [.46, .76, .17, 1], [.8, .87, .13, 0]]; const m = Math.min(w, h * 1.3); L.forEach(([x, y, r, f], i) => { const X = w * x, Y = h * y, R = m * r; g.fillStyle = tone(.38); ell(g, X, Y, R, R * .3); for (let k = 0; k < 11; k++) { const a = rnd(i * 20 + k), b = rnd(i * 20 + k + 60), tx = X + (k / 10 - .5) * R * 1.7, th = R * (.4 + .42 * b) * (1 - Math.abs(k / 10 - .5) * .7); g.fillStyle = tone(.3); g.fillRect(tx - 2, Y - th * .7, 4, th * .7); g.fillStyle = tone(.4 + .22 * a); ell(g, tx, Y - th * .8, R * .17, th * .34); } g.fillStyle = tone(0, 0, 1); ell(g, X, Y - R * .22, R * .3, R * .36); spr(g, 'lvicek', X, Y + R * .1, R * .8, .5 + .5 * Math.sin(s.t * .7 + i * 2), f); }); },
  // malý portrét: data-m="druh,výška,střed x,spodek y,fáze"
  mini(g, w, h, s, o) { const [k, H, x, y, t] = o.cv.dataset.m.split(','); k === 'snake' ? snake(g, esko(w * .5, h * .5, Math.min(w, h * 1.2) * .92, 0), h * .1, 0) : spr(g, k, w * x, h * y, h * H, +t); },
  pata(g, w, h, s) { reeds(g, 0, w, h * 1.03, h * .95, Math.max(10, w / 34 | 0), 5, s.t, .95); spr(g, 'kata', w * (w < 700 ? .74 : .84), h * 1.02, h * .92, s.mx); },
};
})();
