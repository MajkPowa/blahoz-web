// Stébla: obraz složený ze svislých linek. Tónová mapa se kreslí ve 2D, shader ji převede na tloušťku stébel.
(() => {
const V = '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}';
const F = `#version 300 es
precision highp float;
uniform sampler2D s;uniform vec2 r,m;uniform float pitch,inv,occ,grow,shut,sway,time,lens,rad,base;
uniform vec3 bg,ink,acc;out vec4 o;
float h1(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);
  float up=clamp(1.-p.y/r.y,0.,1.);
  p.x+=sway*up*up*sin(time*.8+p.x*.0025+p.y*.0018);
  vec2 d=p-m;float f=exp(-dot(d,d)/(rad*rad));p.x-=d.x*f*lens;
  float col=floor(p.x/pitch),cx=(col+.5)*pitch,q=h1(col);
  vec4 a=texture(s,vec2(cx,p.y)/r),b=texture(s,p/r);
  vec4 c=mix(a,b,.42);
  float t=mix(c.a-c.r,c.r,inv);
  t=max(t,base*(.6+.8*q));
  t*=smoothstep(q*.55,q*.55+.45,grow);
  t=max(t,smoothstep(q*.5,q*.5+.5,shut)*1.2);
  float w=pitch*.5*clamp(t*1.14-.02,0.,1.25);
  float k=smoothstep(w+.7,w-.7,abs(p.x-cx));
  if(w<.5)k*=clamp(w/.5,0.,1.);
  float g=c.a>.01?c.g/c.a:0.;
  vec3 n=mix(ink,acc,smoothstep(.3,.62,g)*(1.-step(.5,shut)));
  float al=max(k,occ*smoothstep(.25,.75,b.a)*smoothstep(q*.55,q*.55+.45,grow));
  o=vec4(mix(bg,n,k)*al,al);
}`;
const G = document.createElement('canvas');
const gl = G.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
let U = {}, tex;
if (gl) {
  const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); return h; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, V)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p); gl.useProgram(p);
  for (const n of ['r','m','pitch','inv','occ','grow','shut','sway','time','lens','rad','base','bg','ink','acc']) U[n] = gl.getUniformLocation(p, n);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  for (const [k, v] of [[10240, 9729], [10241, 9729], [10242, 33071], [10243, 33071]]) gl.texParameteri(3553, k, v);
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const imgs = {};
const ready = Promise.all(Object.entries(SPR).map(([k, a]) => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { imgs[k] = i; r(); }; i.src = a.src; })));

// sprite: cx = střed, y = spodní hrana, h = výška, t = fáze pohybu 0..1
function spr(g, k, cx, y, h, t = .5, flip = 0, al = 1) {
  const a = SPR[k], im = imgs[k]; if (!im || !im.width) return;
  const w = h * a.w / a.h, fr = Math.max(0, Math.min(.9999, t)) * (a.n - 1), i = fr | 0, f = fr - i;
  g.save(); g.translate(cx, y - h); if (flip) g.scale(-1, 1);
  const one = (j, o) => { g.globalAlpha = o; g.drawImage(im, (j % a.cols) * a.w, (j / a.cols | 0) * a.h, a.w, a.h, -w / 2, 0, w, h); };
  one(i, al); if (f > .08 && i + 1 < a.n) one(i + 1, f * al);
  g.restore();
}
const tone = (l, a = 0, o = 1) => `rgba(${Math.round(l * 255)},${Math.round(a * 255)},0,${o})`;

const T = document.createElement('canvas'), tg = T.getContext('2d');
const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return [m[0] / 255, m[1] / 255, m[2] / 255]; };
const all = new Set();
const ptr = { x: -9999, y: -9999, sx: .5, sy: .5 };
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { ptr.x = ptr.y = -9999; });

class Slat {
  constructor(cv) {
    this.cv = cv; this.c = cv.getContext('2d'); this.k = cv.dataset.s; const d = cv.dataset;
    this.pitch = +(d.p || 7); this.inv = d.inv ? 1 : 0; this.occ = d.occ ? 1 : 0; this.sway = +(d.sway || 0); this.lens = +(d.lens || 0); this.base = +(d.base || 0);
    this.still = !!d.still; this.vis = false; this.grow = calm.matches || d.nogrow ? 1 : 0; this.shut = 0; this.mx = .5; this.my = .5; this.lx = -9999; this.ly = -9999; this.dirty = true; this.u = {};
    all.add(this); cv.slat = this; io.observe(cv); ro.observe(cv);
  }
  size() { const b = this.cv.getBoundingClientRect(); this.w = this.cv.clientWidth; this.h = this.cv.clientHeight; const q = Math.min(devicePixelRatio || 1, 2); const W = Math.round(this.w * q), H = Math.round(this.h * q); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } this.q = q;
    const s = getComputedStyle(this.cv); this.col = [s.outlineColor, s.color, s.caretColor].map(rgb); this.sized = true; }
  draw(now) {
    if (!this.sized) this.size(); if (!this.w || !this.h) return;
    const { cv, w, h, q } = this, W = cv.width, H = cv.height, b = cv.getBoundingClientRect(), vh = innerHeight;
    const st = this.u; st.t = calm.matches ? 0 : now / 1000; st.p = Math.max(0, Math.min(1, (vh - b.top) / (vh + b.height)));
    const over = ptr.x > -999, tx = over ? (ptr.x - b.left) / w : .5 + .32 * Math.sin(st.t * .45), ty = over ? (ptr.y - b.top) / h : .5;
    this.mx += (Math.max(0, Math.min(1, tx)) - this.mx) * .07; this.my += (Math.max(0, Math.min(1, ty)) - this.my) * .07; st.mx = this.mx; st.my = this.my;
    if (this.grow < 1) this.grow = Math.min(1, this.grow + Math.min(160, now - (this.last || now - 16)) / 1300);
    this.last = now;
    const kx = Math.min(1, 1100 / w), tw = Math.max(2, Math.round(w * kx)), th = Math.max(2, Math.round(h * kx));
    if (T.width !== tw || T.height !== th) { T.width = tw; T.height = th; } else { tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, tw, th); }
    tg.setTransform(kx, 0, 0, kx, 0, 0); tg.globalAlpha = 1;
    (window.SC[this.k] || (() => {}))(tg, w, h, st, this);
    if (!gl) return this.soft(W, H, q);
    if (G.width < W || G.height < H) { G.width = Math.max(G.width, W); G.height = Math.max(G.height, H); }
    gl.viewport(0, 0, W, H); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const lo = over && b.top < ptr.y && b.bottom > ptr.y;
    this.lx += ((lo ? ptr.x - b.left : this.lx) - this.lx) * (this.lx < -999 ? 1 : .12); this.ly += ((lo ? ptr.y - b.top : this.ly) - this.ly) * (this.ly < -999 ? 1 : .12);
    this.le = (this.le || 0) + ((lo ? this.lens : 0) - (this.le || 0)) * .06;
    gl.uniform2f(U.r, W, H); gl.uniform2f(U.m, this.lx * q, this.ly * q);
    const P = (w < 640 ? Math.max(4, this.pitch * .78) : this.pitch) * q;
    for (const [n, v] of [['pitch', P], ['inv', this.inv], ['occ', this.occ], ['grow', this.grow], ['shut', this.shut], ['sway', calm.matches ? 0 : this.sway * q], ['time', st.t], ['lens', calm.matches ? 0 : this.le], ['rad', 190 * q], ['base', this.base]]) gl.uniform1f(U[n], v);
    gl.uniform3fv(U.bg, this.col[0]); gl.uniform3fv(U.ink, this.col[1]); gl.uniform3fv(U.acc, this.col[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.c.clearRect(0, 0, W, H); this.c.drawImage(G, 0, G.height - H, W, H, 0, 0, W, H);
  }
  // záložní kreslení bez WebGL
  soft(W, H, q) {
    const P = this.pitch * q, d = tg.getImageData(0, 0, T.width, T.height).data, c = this.c, css = v => `rgb(${v.map(x => x * 255 | 0)})`; c.clearRect(0, 0, W, H);
    for (let x = P / 2; x < W; x += P) { const tx = Math.min(T.width - 1, x / W * T.width | 0); for (let y = 0; y < H; y += 3) { const i = ((y / H * T.height | 0) * T.width + tx) * 4, a = d[i + 3] / 255; const t = Math.max(this.shut, a * (this.inv ? d[i] / 255 : 1 - d[i] / 255)); if (t < .04) continue; c.fillStyle = css(this.col[d[i + 1] > 110 ? 2 : 1]); const ww = P * Math.min(1, t * 1.14); c.fillRect(x - ww / 2, y, ww, 3); } }
  }
}
const io = new IntersectionObserver(es => es.forEach(e => { const s = e.target.slat; if (s) { s.vis = e.isIntersecting; s.dirty = true; } }), { rootMargin: '80px' });
const ro = new ResizeObserver(es => es.forEach(e => { const s = e.target.slat; if (s) { s.sized = false; s.dirty = true; } }));
let odd = 0, scr = true;
addEventListener('scroll', () => { scr = true; }, { passive: true });
function loop(now) {
  odd ^= 1;
  for (const s of all) if (s.vis && s.cv.offsetParent !== null) {
    if (s.before) s.before();
    if (s.dirty || s.grow < 1 || (scr && !s.still) || (!calm.matches && !s.still && odd)) { s.draw(now); s.dirty = false; }
  }
  scr = false; window.TICK && window.TICK(now); requestAnimationFrame(loop);
}
window.Stebla = { Slat, spr, tone, ptr, calm, ready, all, start() { ready.then(() => { document.querySelectorAll('canvas[data-s]').forEach(c => new Slat(c)); requestAnimationFrame(loop); }); }, redraw() { all.forEach(s => { s.sized = false; s.dirty = true; }); } };
})();
