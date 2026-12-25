/* The dig: scroll is depth, depth is time, and every nugget is an event in a dossier's own timeline. */
(() => {
  const M = JSON.parse($('#data').textContent), dig = $('#dig'), rock = ROCK.make($('#rock')), ov = $('#gold'), g = ov.getContext('2d'), NOW = 2026, coarse = ROCK.coarse, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!rock) document.documentElement.classList.add('norock');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ERA = [[2004, 'One atom thick', 'Graphene is isolated in 2004.'], [1980, 'Topology enters', 'The quantum Hall effect, 1980.'], [1957, 'Many bodies', 'Superconductivity explained, 1957.'], [1928, 'Fields and solids', 'Dirac’s electron, 1928.'], [1925, 'Quantum mechanics', 'Written down in three years, 1925 to 1927.'], [1900, 'The first quanta', 'Planck’s law, 1900.'], [1862, 'Classical ground', 'Heat, light and electricity.']];
  let Z = 1, W, H, PY, TOP, END, surf, gems = {}, hov = null, hovE = -1, picked = false;
  const X0 = () => W > 1100 ? Math.max(270, W * .13) : W > 700 ? 170 : 74, X1 = () => W > 1100 ? W - Math.max(470, W * .17) : W - (W > 700 ? 50 : 22);
  const yOf = y => TOP + (NOW - y) * PY, yearAt = y => NOW - (y - TOP) / PY;
  /* veins that start close together in time are kept far apart in space */
  const order = M.map((d, i) => i).sort((a, b) => M[a].e[0][0] - M[b].e[0][0]), lane = {}; { const n = M.length; let step = Math.max(2, Math.round(n * .382)); const gcd = (a, b) => b ? gcd(b, a % b) : a; while (gcd(step, n) > 1) step++; order.forEach((i, k) => { lane[i] = (k * step) % n; }); }
  function vx(d, y) { return d.x + (ROCK.noise(y * .0042, d.i + 1) - .5) * d.amp + (ROCK.noise(y * .021, d.i + 50) - .5) * d.amp * .34 + (ROCK.noise(y * .09, d.i + 90) - .5) * 5; }
  function layout() {
    W = innerWidth; H = innerHeight; PY = W < 700 ? 42 : W >= 1900 ? 66 : 50; Z = W < 700 ? .62 : W >= 1900 ? 1.5 : 1; surf = Math.round(H * .74); TOP = surf + Math.max(230, H * .3); END = yOf(1854) + H * .75; dig.style.height = END + 'px';
    const D = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2); ov.width = Math.round(W * D); ov.height = Math.round(H * D); ov._d = D; const x0 = X0(), x1 = X1(), n = M.length, gap = (x1 - x0) / (n - 1);
    M.forEach((d, i) => { d.i = i; d.x = x0 + lane[i] * gap; d.amp = Math.min(120, gap * 2.1); const by = {}; d.e.forEach(e => (by[e[0]] = by[e[0]] || []).push(e)); d.p = d.e.map(e => { const l = by[e[0]], k = l.indexOf(e); const y = yOf(e[0] + (l.length > 1 ? (k + .5) / l.length - .5 : 0) * .8); return { y, x: vx(d, y) }; });
      const a = d.p[d.p.length - 1].y, b = d.p[0].y; d.a = a; d.b = b; d.line = new Path2D(); d.fat = new Path2D(); d.twig = new Path2D(); let first = true, on = false; for (let y = a - 46; y <= b + 4; y += 6) { const x = vx(d, y); first ? d.line.moveTo(x, y) : d.line.lineTo(x, y); first = false; const f = ROCK.noise(y * .03, i + 7) > .62; if (f) { on ? d.fat.lineTo(x, y) : d.fat.moveTo(x, y); } on = f; }
      const R = k => ROCK.noise(k * 3.7, i + 21); d.p.forEach((p, k) => { for (let j = 0; j < 2; j++) { const q = k * 5 + j * 2.3 + i; let an = (R(q) > .5 ? 1 : -1) * (.5 + R(q + 9) * 1.1) + (j ? Math.PI : 0) + Math.PI / 2, x = p.x, y = p.y; d.twig.moveTo(x, y); const n = 3 + (R(q + 4) * 5 | 0); for (let s = 0; s < n; s++) { an += (R(q + s * 1.7) - .5) * 1.3; x += Math.cos(an) * 8; y += Math.sin(an) * 8; d.twig.lineTo(x, y); } } }); });
    labels(); need = 1;
  }
  function labels() {
    let h = ''; for (let y = 2020; y >= 1860; y -= 10) if (!ERA.some(e => y >= e[0] - 1 && (y - e[0]) * PY < 118)) h += `<span class="yr" style="top:${yOf(y)}px">${y}</span>`; h += ERA.map(e => `<div class="era" style="top:${yOf(e[0])}px"><div><b>${e[1]}</b><span>${e[2]}</span></div></div>`).join(''); $('#scale').innerHTML = h;
    const box = $('#names'); box.innerHTML = M.map(d => `<a href="${d.g}.html" data-i="${d.i}">${esc(d.s)}</a>`).join(''); const placed = M.map(d => [d.p[0].x - 15, d.p[0].y - 13, 18, 26]), els = [...box.children].sort((a, b) => M[a.dataset.i].b - M[b.dataset.i].b);
    els.forEach(a => { const d = M[a.dataset.i], q = d.p[0], w = a.offsetWidth, hh = a.offsetHeight; let x = q.x + 18; if (x + w > (W > 1100 ? X1() + 60 : W - 10)) x = Math.max(8, q.x - w - 18); let y = q.y - hh / 2, k = 0; const bad = () => placed.some(r => x < r[0] + r[2] + 12 && r[0] < x + w + 12 && y < r[1] + r[3] + 5 && r[1] < y + hh + 5); while (bad() && k < 40) { k++; y = q.y - hh / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 9; if (k === 12) x = Math.max(8, q.x - w - 18); } placed.push([x, y, w, hh]); a.style.left = x + 'px'; a.style.top = y + 'px'; });
  }
  const sprite = (k, b) => { const l = isLight() ? 1 : 0, id = k + '|' + b + '|' + l; return gems[id] || (gems[id] = ROCK.gem(k, b, l)); };

  /* the headlamp */
  const lamp = { x: innerWidth * .6, y: innerHeight * .84, tx: innerWidth * .6, ty: innerHeight * .84 }; let need = 1, last = 0, sy = -1;
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; lamp.tx = e.clientX; lamp.ty = e.clientY; if (!lamp.in) { lamp.in = 1; } find(e); need = 1; }, { passive: true });
  function find(e) {
    if (!e.target.closest || e.target.closest('#bar,#card,#list,.top a,.top button')) { if (!e.target.closest('#card')) set(null); return; } const nm = e.target.closest('#names a'); if (nm) { set(M[nm.dataset.i], 0); return; }
    const x = e.clientX, y = e.clientY + scrollY, reach = coarse ? 30 : 24; let b = null, bd = reach, k = -1; for (const d of M) { if (y < d.a - 60 || y > d.b + 40) continue; d.p.forEach((p, i) => { const r = Math.hypot(p.x - x, p.y - y); if (r < bd) { bd = r; b = d; k = i; } }); }
    if (!b) { bd = coarse ? 22 : 13; for (const d of M) if (y > d.a - 40 && y < d.b + 8) { const r = Math.abs(vx(d, y) - x); if (r < bd) { bd = r; b = d; } } if (b) { let m = 1e9; b.p.forEach((p, i) => { const r = Math.abs(p.y - y); if (r < m) { m = r; k = i; } }); } } set(b, k);
  }
  const card = $('#card'); function set(d, k) {
    if (d === hov && k === hovE) return; hov = d; hovE = k; need = 1; dig.style.cursor = d ? 'pointer' : ''; $$('#names a.on').forEach(a => a.classList.remove('on')); if (!d) return; picked = true; const el = $(`#names a[data-i="${d.i}"]`); el && el.classList.add('on'); const e = d.e[k];
    card.classList.add('live'); card.innerHTML = `<h2>${esc(d.s)}</h2><p class="z">${ty(esc(d.t))}</p><div class="ev"><b>${e[0]}</b><div>${e[1] ? `<strong>${esc(e[1])}</strong>` : ''}<p>${ty(esc(e[2]))}</p></div></div><p class="ft">${d.e[0][0]} to ${d.e[d.e.length - 1][0]}, ${d.r} sources</p><a class="btn" href="${d.g}.html">Open the dossier</a>`;
  }
  dig.addEventListener('click', e => { if (e.target.closest('a,button')) return; if (coarse || e.pointerType === 'touch') { lamp.tx = e.clientX; lamp.ty = e.clientY; find(e); need = 1; return; } find(e); if (hov) location.href = hov.g + '.html'; });

  function draw() {
    const y0 = scrollY, light = isLight(); if (rock) rock.draw({ x: lamp.x, y: lamp.y, scroll: y0, light, surf, end: END, r: coarse ? 170 : Math.min(470, 150 + W * .095), pow: Math.min(1, Math.max(.75, (y0 + lamp.y - surf + 160) / 300)) });
    const D = ov._d; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(D, 0, 0, D, 0, -y0 * D); g.lineJoin = g.lineCap = 'round'; const R = coarse ? 230 : Math.min(640, 200 + W * .13), lx = lamp.x, ly = lamp.y + y0, rg = g.createRadialGradient(lx, ly, 0, lx, ly, R); rg.addColorStop(0, light ? 'rgba(255,196,84,1)' : 'rgba(255,205,112,1)'); rg.addColorStop(.45, 'rgba(236,164,62,.8)'); rg.addColorStop(1, 'rgba(200,130,40,0)');
    const vis = M.filter(d => d.a - 60 < y0 + H && d.b + 60 > y0);
    for (const d of vis) { const h = d === hov; g.strokeStyle = light ? 'rgba(60,32,8,.5)' : 'rgba(0,0,0,.62)'; g.lineWidth = 5 * Z; g.stroke(d.line); g.lineWidth = 8 * Z; g.stroke(d.fat); g.strokeStyle = light ? '#a4701f' : '#4a3414'; g.lineWidth = 1; if (Z >= 1) g.stroke(d.twig); g.lineWidth = 1.7 * Z; g.stroke(d.line); g.lineWidth = 3.8 * Z; g.stroke(d.fat); g.strokeStyle = h ? '#ffc766' : rg; g.lineWidth = 1.2; if (Z >= 1) g.stroke(d.twig); g.lineWidth = (h ? 2.6 : 1.9) * Z; g.stroke(d.line); g.lineWidth = (h ? 5 : 4) * Z; g.stroke(d.fat); }
    for (const d of vis) d.p.forEach((p, i) => { if (p.y < y0 - 30 || p.y > y0 + H + 30) return; const h = d === hov, r = Math.hypot(p.x - lx, p.y - ly), b = h ? 1 : Math.max(0, 1 - r / R), s = (i ? 25 : 40) * (Z < 1 ? .8 : Math.sqrt(Z)) * (h && i === hovE ? 1.5 : 1), k = (d.i * 5 + i) % 9; g.drawImage(sprite(k, 0), p.x - s / 2, p.y - s / 2, s, s); if (b > .02) { g.globalAlpha = Math.min(1, b * 1.35); g.drawImage(sprite(k, 1), p.x - s / 2, p.y - s / 2, s, s); g.globalAlpha = 1; } });
    if (hov && hovE >= 0 && Z >= 1) { const p = hov.p[hovE]; g.font = '600 17px Newsreader,Georgia,serif'; const t = String(hov.e[hovE][0]), w = g.measureText(t).width, x = p.x - w / 2, y = p.y - 27; g.lineWidth = 5; g.strokeStyle = light ? '#e8e5ec' : '#0b0910'; g.strokeText(t, x, y); g.fillStyle = light ? '#16121c' : '#f4eff7'; g.fillText(t, x, y); }
    const yr = Math.round(yearAt(y0 + lamp.y)), show = y0 + H * .6 > TOP && y0 + H * .5 < END - H * .3; $('#hud').classList.toggle('on', show); card.classList.toggle('on', show); $('#year').textContent = Math.max(1854, Math.min(NOW, yr)); $('#list').style.setProperty('--in', 1);
  }
  function tick(now) {
    requestAnimationFrame(tick); if (document.hidden) return; const dt = now - last; last = now; const k = calm ? 1 : 1 - Math.exp(-Math.min(60, dt) * .012); const dx = lamp.tx - lamp.x, dy = lamp.ty - lamp.y; if (Math.abs(dx) + Math.abs(dy) > .4) { lamp.x += dx * k; lamp.y += dy * k; need = 1; }
    if (scrollY !== sy) { sy = scrollY; need = 1; } if (!need || scrollY > END) return; need = 0; draw(); if (rock) rock.pace(dt);
  }
  addEventListener('resize', layout); addEventListener('themed', () => { need = 1; });

  /* the plain list */
  let kind = 'all'; const q = $('#q'), yx = v => 4 + (v - 1850) / 176 * 292;
  $('#rows').innerHTML = M.map(d => `<a class="r" href="${d.g}.html" data-k="${d.k}" data-q="${esc((d.s + ' ' + d.t + ' ' + d.o + ' ' + d.w).toLowerCase())}"><span><b>${esc(d.s)}</b><i>${esc(d.t)}</i></span><svg viewBox="0 0 300 26" role="img" aria-label="${d.e[0][0]} to ${d.e[d.e.length - 1][0]}"><line x1="4" x2="296" y1="13" y2="13"/>${d.e.map((e, i) => `<circle cx="${yx(e[0]).toFixed(1)}" cy="13" r="${i ? 2.7 : 4.6}"/>`).join('')}</svg><em>${d.r} sources</em></a>`).join('');
  const sift = () => { const s = q.value.trim().toLowerCase().normalize('NFC'); let n = 0; $$('#rows .r').forEach(r => { const ok = (kind === 'all' || r.dataset.k === kind) && s.split(/\s+/).every(w => r.dataset.q.includes(w)); r.hidden = !ok; n += ok; }); $('#none').hidden = n > 0; };
  q.addEventListener('input', sift); $$('#kinds button').forEach(b => b.onclick = () => { kind = b.dataset.k; $$('#kinds button').forEach(x => x.setAttribute('aria-pressed', x === b)); sift(); });

  function start() { layout(); const id = decodeURIComponent(location.hash.slice(1)), d = M.find(x => x.g === id); if (d) { scrollTo(0, d.b - H * .5); lamp.x = lamp.tx = d.p[0].x; lamp.y = lamp.ty = H * .5; set(d, 0); } requestAnimationFrame(tick); }
  start(); document.fonts && document.fonts.ready.then(() => { labels(); need = 1; });
  window.DIG = { draw, lamp, set, M, yOf, step() { lamp.x = lamp.tx; lamp.y = lamp.ty; draw(); }, info: () => ({ W, H, END, TOP, surf }) };
})();
