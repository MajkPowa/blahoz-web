{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const S = Stebla, N = window.SCS, calm = S.calm, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// ---------- stránky ----------
const Z = 'Jindřich Blahož – zoolog, chovatel a podnikatel', PR = ['Mé projekty – Zoo Sedlec, Resort Blatnice a Penzion Zoo Mikulov', 'Nahlédněte do proměny Zoo Sedlec. Naplánujte si pobyt v Mikulově s výletem za zvířaty nebo dovolenou v jihočeských lesích.'], ON = ['O nás – Jindřich Blahož a jeho cesta k zoologii', 'Jak se Jindřich Blahož dostal od rodinného řemesla k vlastní firmě, vedení Zoo Sedlec a spolupráci s indickým centrem Vantara?'];
const P = {
  'uvod': [Z, 'Krmiva pro chovatele a zoologické zahrady, příběh Zoo Sedlec u Mikulova a pozvání do Resortu Blatnice a Penzionu Zoo Mikulov.'],
  'maloobchod': ['Mražené myši, potkani a krmný hmyz – Blahoz.cz', 'Vyberte si myší holata, mražené myši a potkany z vlastního chovu nebo krmný hmyz. Nabízíme cvrčky i sarančata.'],
  'velkoobchod': ['Velkoobchod s krmivy pro zoo a prodejny – Blahoz.cz', 'Poptávejte dodávky krmných hlodavců a hmyzu pro zoo, prodejny a větší chovy v Česku, Německu, Polsku a Rakousku.'],
  'zoo-sedlec': PR, 'ubytovani': PR, 'pribeh': ON, 'vantara': ON, 'kontakt': [Z, 'Krmiva pro chovatele a zoologické zahrady, příběh Zoo Sedlec u Mikulova a pozvání do Resortu Blatnice a Penzionu Zoo Mikulov.']
};
let cart = {}; const list = () => Object.entries(cart).filter(e => e[1]).map(([k, n]) => `${k} ${n}×`);
let page = null, el = null, jump = null, busy = 0;
const op = $('#opona'); op.innerHTML = '<i></i>'.repeat(innerWidth < 700 ? 9 : 18); $$('i', op).forEach((e, i) => e.style.transitionDelay = (i * 37 % 100) * 1.3 + 'ms');
function put(k) {
  page = k; $$('.page').forEach(p => p.hidden = p.id !== 'p-' + k); el = $('#p-' + k);
  document.title = P[k][0]; $('meta[name=description]').content = P[k][1];
  $$('#menu a, footer nav a').forEach(a => a.getAttribute('href') === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $$('canvas', el).forEach(c => { if (c.slat && !calm.matches && !c.dataset.nogrow) c.slat.grow = 0; });
  const t = jump && document.getElementById(jump); jump = null; if (t) t.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
  N.kap = N.kapT = undefined; $('#cart').hidden = k !== 'maloobchod' || !list().length; tick();
}
function go(first) {
  let k = location.hash.slice(1); if (!P[k]) k = 'uvod'; if (k === page) return;
  closeMenu(); const n = ++busy;
  if (first || calm.matches) return put(k);
  op.className = 'go'; op.offsetWidth; op.className = 'go in';
  setTimeout(() => { if (n !== busy) return; put(k); const h = $('h1', el); h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true });
    setTimeout(() => { if (n !== busy) return; op.className = 'go out'; setTimeout(() => { if (n === busy) op.className = ''; }, 620); }, 60); }, 470);
}
addEventListener('hashchange', () => go());
const glide = (y) => scrollTo({ top: y, behavior: calm.matches ? 'instant' : 'smooth' });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) { if (!e.target.closest('#menu')) $$('#menu button').forEach(b => b.setAttribute('aria-expanded', false)); return; }
  if (a.dataset.skip !== undefined) { e.preventDefault(); const h = $('h1', el); h.tabIndex = -1; h.focus(); return; }
  if (a.dataset.topic) $('#k-tema').value = a.dataset.topic;
  if (a.dataset.cart !== undefined) $('#k-zprava').value = 'Mám zájem o: ' + list().join(', ') + '.';
  if (a.dataset.fill !== undefined) { setRows([['Pavilon plazů: myší holata', ''], ['Pavilon plazů: potkani, různé velikosti', ''], ['Drobní primáti: cvrčci', '']]); }
  const same = a.getAttribute('href') === '#' + page;
  if (a.dataset.jump) { if (same) { e.preventDefault(); const t = document.getElementById(a.dataset.jump); glide(t.getBoundingClientRect().top + scrollY - 60); } else jump = a.dataset.jump; }
  else if (same) { e.preventDefault(); closeMenu(); glide(0); }
});

// ---------- nabídka ----------
const menu = $('#menu'), burger = $('#burger');
function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); document.body.style.overflow = ''; $$('button', menu).forEach(b => b.setAttribute('aria-expanded', false)); }
burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; regrow(menu); };
const regrow = r => $$('canvas', r).forEach(c => { if (c.slat && !calm.matches) c.slat.grow = 0; });
$$('.g>button', menu).forEach(b => b.onclick = () => { const o = b.getAttribute('aria-expanded') !== 'true'; $$('button', menu).forEach(x => x.setAttribute('aria-expanded', false)); b.setAttribute('aria-expanded', o); if (o) regrow(b.nextElementSibling); });
addEventListener('keydown', e => { if (e.key === 'Escape') { const b = $('button[aria-expanded=true]', menu) || (menu.classList.contains('open') && burger); closeMenu(); if (b) b.focus(); } });

// ---------- typografie: předložky na konci řádku, slova perexu ----------
{ const w = document.createTreeWalker($('#main'), 4); let n; while (n = w.nextNode()) n.data = n.data.replace(/(^|[\s(])([kvszouaiKVSZOUAI]) (?=\S)/g, '$1$2\u00a0').replace(/(\d)\. (?=\S)/g, '$1.\u00a0'); }
{ const p = $('.perex'); p.innerHTML = p.textContent.split(' ').map(x => `<i>${x}</i>`).join(' '); }

// ---------- scény řízené posunem ----------
const stage = k => $(`[data-stage=${k}]`), prog = s => { const b = s.getBoundingClientRect(); return cl(-b.top / Math.max(1, b.height - innerHeight)); };
const hero = stage('hero'), hc = $('canvas', hero), perex = $('.perex'), words = $$('i', perex);
const fan = stage('fan'), pans = $$('.pan', fan);
const walk = stage('walk'), says = $$('.says p', walk), stops = $('.stops', walk);
const day = stage('day'), dc = $('canvas', day), hrs = $$('.hours span', day), dpin = $('.pin', day);
const story = stage('story'), chs = $$('.ch', story), see = $('.see'), bar = $('#bar');
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const DAY = [[0, '#F7D9C4', '#123E2E'], [.2, '#DCE8C8', '#123E2E'], [.5, '#BFE0E6', '#123E2E'], [.72, '#FFB56B', '#3A2418'], [.86, '#3F6F78', '#071F24'], [1, '#2B5563', '#041419']].map(([p, g, i]) => [p, hex(g), hex(i)]);
const KG = ['#C9D84A', '#D3E6EA', '#FF6A13', '#FFB81C'];
let cw = 0;
function tick() {
  if (!el) return;
  const wide = innerWidth > 900;
  if (page === 'uvod') {
    const p = prog(hero), sh = ss(.1, .52, p); if (hc.slat) { hc.slat.shut = sh; hc.slat.grow = Math.max(hc.slat.grow, sh); }
    perex.style.visibility = p > .4 ? 'visible' : 'hidden'; perex.style.opacity = ss(.4, .52, p);
    const n = ss(0, 1, (p - .5) / .36) * (words.length + 1); words.forEach((w, i) => w.style.setProperty('--o', i < n ? 1 : .38));
    if (wide) { const f = prog(fan) * 2; pans.forEach((e, i) => { const o = cl(1 - Math.abs(f - i) * 1.25), g = Math.max(.16, 1 - ss(0, 1, Math.abs(f - i))); e.style.setProperty('--f', g); e.style.setProperty('--o', ss(.35, .9, o)); e.classList.toggle('on', o > .6); }); }
  }
  if (page === 'zoo-sedlec') {
    const p = prog(walk) * 3, k = Math.round(p), f = p - Math.floor(p), hold = Math.floor(p) + ss(.18, .82, f); // u zastávky se kamera zdrží
    const goal = calm.matches ? k : hold; cw += (goal - cw) * (calm.matches ? 1 : .14); if (Math.abs(goal - cw) < .0005) cw = goal; N.walk = cw;
    says.forEach((s, i) => s.classList.toggle('on', i === k)); $$('button', stops).forEach((b, i) => { b.classList.toggle('on', i === k); i === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); }); stops.style.setProperty('--w', (p / 3 * 100) + '%');
    N.owls = wide ? cl(prog(stage('owls')) * 1.15 + .22) : 1;
    const b = $('canvas', stage('pav')).getBoundingClientRect(); N.pav = cl((innerHeight - b.top) / (b.height * 1.05));
  }
  if (page === 'ubytovani') {
    const p = prog(day); N.day = calm.matches ? Math.round(p * 2) / 2 * .9 + .05 : p; let i = 0; while (i < DAY.length - 2 && N.day > DAY[i + 1][0]) i++;
    const a = DAY[i], b = DAY[i + 1], t = cl((N.day - a[0]) / (b[0] - a[0])), g = lerp(a[1], b[1], t), k = lerp(a[2], b[2], t);
    dpin.style.backgroundColor = `rgb(${g})`; dpin.style.color = N.day > .79 ? '#fff' : `rgb(${k})`;
    if (dc.slat) { dc.slat.sized || dc.slat.size(); dc.slat.col = [g, k, N.day > .8 ? hex('#FFE27A') : hex('#F0600A')].map(c => c.map(v => v / 255)); }
    const h = p < .3 ? 0 : p < .55 ? 1 : 2; hrs.forEach((s, j) => s.classList.toggle('on', j <= h));
  }
  if (page === 'pribeh') {
    const mid = innerHeight * (wide ? .55 : .72); let k = 0; chs.forEach((c, i) => { if (c.getBoundingClientRect().top < mid) k = i; });
    if (k !== N.kapT) { N.kapT = k; N.kapS = performance.now(); if (N.kap === undefined) N.kap = k; }
    see.style.setProperty('--g', KG[k]); see.style.backgroundColor = KG[k]; const s = $('canvas', see).slat;
    if (s) { s.sized || s.size(); const q = cl((performance.now() - N.kapS) / 420), c = hex(KG[k]).map(v => v / 255); s.col = [c, hex('#0B3440').map(v => v / 255), k === 2 ? [1, 1, 1] : hex('#F0500A').map(v => v / 255)]; if (N.kap !== k) { s.grow = calm.matches ? 1 : 1 - q; if (q >= 1 || calm.matches) { N.kap = k; s.grow = calm.matches ? 1 : 0; } } s.dirty = true; }
  }
  // hlavička přebírá barvu oddílu pod sebou
  let sec = null; for (const s of [...el.children, $('footer')]) { const b = s.getBoundingClientRect(); if (b.top <= 34 && b.bottom > 34) { sec = s; break; } }
  if (sec) { let g, i; if (sec === hero) { const d = prog(hero) > .42; g = d ? '#0B3440' : '#fff'; i = d ? '#fff' : '#0B3440'; } else if (sec === day) { g = dpin.style.backgroundColor; i = dpin.style.color; } else if (sec === story) { g = wide ? '#fff' : KG[N.kapT || 0]; i = '#0B3440'; } else { const c = getComputedStyle(sec); g = c.backgroundColor; i = c.color; }
    if (menu.classList.contains('open')) { g = '#fff'; i = '#0B3440'; } bar.style.setProperty('--hb', g); bar.style.setProperty('--hi', i); }
}
window.TICK = tick;
const to = (s, f) => glide(s.getBoundingClientRect().top + scrollY + f * (s.offsetHeight - innerHeight));
$$('button', stops).forEach((b, i) => b.onclick = () => to(walk, i / 3));
$$('.spine', fan).forEach((b, i) => b.onclick = () => to(fan, i / 2));

// ---------- krmiva: rozbalovací kniha a košík ----------
const FEED = { mysi: ['Myší holata', 'Další velikosti', 'Dospělé myši'], potkani: ['Menší potkani', 'Střední potkani', 'Větší potkani'], hmyz: ['Cvrčci', 'Sarančata'] };
function paint() { $$('.qty').forEach(q => $('output', q).textContent = cart[q.dataset.k] || 0); const l = list(); $('#cart').hidden = !l.length || page !== 'maloobchod'; $('#cart p').textContent = 'Košík: ' + l.join(', '); snap(); }
$$('.row').forEach(r => {
  const k = r.dataset.feed, b = $('.tx .b', r), bug = k === 'hmyz', H = [bug ? 'Druh' : 'Velikost', bug ? 'Velikost' : 'Hmotnost kusu', 'Kusů v balení', 'Cena', 'Dostupnost', 'Počet balení'];
  $('.fold>div', r).innerHTML = `<table class="led-t"><thead><tr>${H.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${FEED[k].map(n => `<tr><th scope="row">${n}</th>${H.slice(1, 5).map(h => `<td data-l="${h}"><span class="blank" role="img" aria-label="údaj chybí"></span></td>`).join('')}<td><span class="qty" data-k="${n}"><button type="button" aria-label="${n}: ubrat balení">−</button><output>0</output><button type="button" aria-label="${n}: přidat balení">+</button></span></td></tr>`).join('')}</tbody></table><p class="note">Náhled: skutečné položky, hmotnosti, balení, ceny a dostupnost se doplní před spuštěním.</p>`;
  b.onclick = () => { const o = r.classList.toggle('open'); b.setAttribute('aria-expanded', o); };
});
$('.feed').addEventListener('click', e => { const q = e.target.closest('.qty'), b = e.target.closest('.qty button'); if (!b) return; const k = q.dataset.k; cart[k] = Math.max(0, (cart[k] || 0) + (b === q.firstElementChild ? -1 : 1)); paint(); });
$('#cart-x').onclick = () => { cart = {}; paint(); };

// ---------- formuláře ----------
const rows = $('#rows'); let rid = 0;
function addRow(a = '', b = '') { const i = ++rid, d = document.createElement('div'); d.className = 'it'; d.innerHTML = `<label>Požadované krmivo<input id="v-k${i}" aria-describedby="v-help"></label><label>Množství a četnost odběru<input id="v-m${i}" aria-describedby="v-help"></label><button type="button" aria-label="Odebrat položku">×</button>`; const f = $$('input', d); f[0].value = a; f[1].value = b; $('button', d).onclick = () => { if (rows.children.length > 1) { d.remove(); } else f.forEach(x => x.value = ''); snap(); }; rows.append(d); return f[0]; }
const getRows = () => $$('.it', rows).map(d => $$('input', d).map(i => i.value)), setRows = l => { rows.innerHTML = ''; (l.length ? l : [['', '']]).forEach(r => addRow(...r)); };
setRows([]); $('#add').onclick = () => { addRow().focus(); snap(); };
for (const [id, msg] of [['fv', 'Doplňte prosím jméno a platný e-mail.'], ['fk', 'Doplňte prosím jméno, platný e-mail a zprávu.']]) {
  const f = $('#' + id), ok = $('#' + id + '-ok');
  f.addEventListener('submit', e => { e.preventDefault(); const bad = $$('[required]', f).filter(i => { const b = !i.value.trim() || !i.checkValidity(); i.setAttribute('aria-invalid', b); return b; }); $('.err', f).textContent = bad.length ? msg : ''; if (bad.length) return bad[0].focus(); f.reset(); if (id === 'fv') setRows([]); f.hidden = true; ok.hidden = false; ok.focus(); snap(); });
  f.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) e.target.removeAttribute('aria-invalid'); snap(); });
  $(`[data-again=${id}]`).onclick = () => { ok.hidden = true; f.hidden = false; $('input', f).focus(); };
}
// rozepsaný obsah přežije novou verzi stránky
const FI = ['v-jmeno', 'v-email', 'v-tel', 'v-misto', 'k-jmeno', 'k-email', 'k-tema', 'k-zprava'];
function snap() { window.claude?.hot?.snapshot(() => ({ f: FI.map(i => [i, document.getElementById(i).value]), r: getRows(), c: cart })); }
function boot(d) { d = d || {}; (d.f || []).forEach(([i, v]) => { const e = document.getElementById(i); if (e) e.value = v; }); if (d.r) setRows(d.r); if (d.c) { cart = d.c; paint(); } }
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);

go(true); S.start(); document.fonts?.ready.then(() => S.redraw());
}
