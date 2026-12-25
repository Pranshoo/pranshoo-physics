
function esc(s){return (s==null?'':String(s)).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
/* spacing macros (\, \! \; \:) directly before ^/_ are invalid in KaTeX
   (common in term symbols like \,^{2}\!S); insert an empty group to repair. */
function _mfix(x){return x
  .replace(/(\\[,!;:>\s])\s*(?=[\^_])/g,'$1{}')          /* \,^{2} term symbols */
  .replace(/([_^])\\([a-zA-Z]+)(?![A-Za-z{])/g,'$1{\\$2}') /* T_\min -> T_{\min} */
  .replace(/\\iiiint/g,'\\int\\!\\!\\!\\!\\int\\!\\!\\!\\!\\int\\!\\!\\!\\!\\int'); /* unsupported quad integral */}
function _kmath(x,d){
  try{return katex.renderToString(x,{displayMode:d,throwOnError:true});}
  catch(e){
    try{return katex.renderToString(_mfix(x),{displayMode:d,throwOnError:true});}
    catch(e2){
      try{return katex.renderToString(_mfix(x),{displayMode:d,throwOnError:false});}
      catch(e3){return '<code class="mathraw">'+esc(x)+'</code>';}}}
}
/* Strict left-to-right inline-math pairing. The naive /\$..\$(?!\d)/ regex
   desyncs whenever a closing $ is followed by a digit (e.g. "$\sim$95%"),
   cascading prose into math mode. This walks the string and pairs $ in
   order, never crossing a newline, honouring \$ escapes. */
function protectInline(s,maths){
  var out='',i=0,n=s.length;
  while(i<n){
    var c=s[i];
    if(c==='\\'){ out+=s.substr(i,2); i+=2; continue; }
    if(c==='$'){
      var j=i+1, buf='';
      while(j<n){
        if(s[j]==='\n'){ break; }
        if(s[j]==='\\'){ buf+=s.substr(j,2); j+=2; continue; }
        if(s[j]==='$'){ break; }
        buf+=s[j]; j++;
      }
      if(j<n && s[j]==='$' && buf.trim().length){
        maths.push({x:buf,d:false});
        out+='@@M'+(maths.length-1)+'@@'; i=j+1; continue;
      }
      out+=c; i++; continue;   // no closing $ on this line -> literal
    }
    out+=c; i++;
  }
  return out;
}
function renderRich(md,nRefs){
  if(!md) return '';
  var svgs=[],maths=[];
  md=md.replace(/<svg[\s\S]*?<\/svg>/gi,function(m){svgs.push(m);return '@@S'+(svgs.length-1)+'@@';});
  /* display math = block-level only: $$ must begin a line and $$ end a line.
     This stops adjacent inline math in table cells ("$x$$y$") from being
     mistaken for a $$...$$ display block. */
  md=md.replace(/(^|\n)[ \t]*\$\$([\s\S]*?)\$\$[ \t]*(?=\n|$)/g,function(m,pre,x){maths.push({x:x,d:true});return pre+'@@M'+(maths.length-1)+'@@';});
  md=protectInline(md,maths);
  var h=marked.parse(md,{mangle:false,headerIds:false});
  h=h.replace(/@@M(\d+)@@/g,function(m,i){var o=maths[+i];return _kmath(o.x,o.d);});
  h=h.replace(/@@S(\d+)@@/g,function(m,i){return '<div class="fig">'+svgs[+i]+'</div>';});
  if(nRefs>0){h=h.replace(/\[(\d{1,3})\](?!\()/g,function(m,n){return (+n>=1&&+n<=nRefs)?'<a class="cite" href="#ref-'+n+'">['+n+']</a>':m;});}
  return h;
}

/* One dossier: header, the origins vein, the forgotten hands, the sections, the language audit, the sources. */
(() => {
  const D = JSON.parse($('#data').textContent), nR = (D.references || []).length, REF = {}; (D.references || []).forEach(r => { REF[r.n] = r; });
  const cite = s => s.replace(/\[(\d{1,3})\]/g, (m, n) => REF[n] ? `<a class="cite" href="#ref-${n}">[${n}]</a>` : m), tx = s => cite(ty(esc(s))), one = n => n && REF[n] ? ` <a class="cite" href="#ref-${n}">[${n}]</a>` : '';
  const T = (D.timeline || []).filter(t => /\d{4}/.test(t.year)).map(t => ({ ...t, y: +String(t.year).match(/\d{4}/)[0] })).sort((a, b) => a.y - b.y), KIND = { theory: 'Theory', formalization: 'Formal statement', observation: 'Experiment', revival: 'Revival', naming: 'Naming', book: 'Book' };
  const head = [['Why it was big', D.why_big], ['Abuse alert', D.abuse], ['Origin', D.origin_story]].filter(x => x[1]);
  const strip = s => s.replace(/^\s*#{1,3}\s+.*\n/, '').replace(/(\w) \$\$(?=[.,;])/g, '$1 […]'), sec = [];
  let doc = `<header class="top wrap"><p class="kd">${esc(D.kindname)}, ${esc(D.date)}</p><h1>${esc(D.title)}</h1>${D.subtitle && D.subtitle !== D.title ? `<p class="sub">${esc(D.subtitle)}</p>` : ''}<dl>${D.domain ? `<div><dt>Field</dt><dd>${esc(D.domain)}</dd></div>` : ''}${D.era ? `<div><dt>Period</dt><dd>${esc(D.era)}</dd></div>` : ''}${D.also.length ? `<div><dt>Also called</dt><dd>${D.also.map(esc).join(', ')}</dd></div>` : ''}</dl></header>`;
  if (head.length) doc += `<div class="wrap brief n${head.length}">${head.map(h => `<div><h2>${h[0]}</h2><p>${tx(h[1])}</p></div>`).join('')}</div>`;
  if (T.length) { sec.push(['origins', 'Origins']); doc += `<section id="origins"><div class="wrap oh"><h2>Origins</h2><p>${T[0].y} to ${T[T.length - 1].y}, to scale. Drag the lamp along the vein, or use the arrows.</p></div><div id="face"><canvas id="rock" aria-hidden="true"></canvas><canvas id="gold" aria-hidden="true"></canvas><div id="yrs" aria-hidden="true"></div><div id="grip" role="slider" tabindex="0" aria-label="Year on the origins timeline" aria-valuemin="${T[0].y}" aria-valuemax="${T[T.length - 1].y}"></div></div><div class="wrap find"><button id="pv" aria-label="Earlier">${AR(1)}</button><button id="nx" aria-label="Later">${AR(0)}</button><div id="ev" aria-live="polite"></div></div></section>`; }
  let A = '';
  if (D.neglected && D.neglected.length) { sec.push(['forgotten', 'The forgotten hands']); A += `<section id="forgotten"><h2>The forgotten hands</h2><p class="lead">People the textbooks dropped.</p><div class="hands">${D.neglected.map(n => `<div><h3>${esc(n.name)}${one(n.ref)}</h3><p>${tx(n.role)}</p>${n.evidence ? `<p class="evd">${tx(n.evidence)}</p>` : ''}</div>`).join('')}</div>${D.credit_audit ? `<div class="audit"><h3>Credit audit</h3><p>${tx(D.credit_audit)}</p></div>` : ''}</section>`; }
  D.sections.forEach(s => { const id = 's-' + s.id, t = s.title.replace(/^#+\s*/, ''); sec.push([id, t]); A += `<section id="${esc(id)}" class="prose${s.id === 'verdict' ? ' verdict' : ''}"><h2>${esc(t)}</h2>${renderRich(strip(s.markdown), nR)}</section>`; });
  if (D.conflations && D.conflations.length) { sec.push(['language', 'Watch your language']); A += `<section id="language"><h2>Watch your language</h2><p class="lead">Claims that travel under this name but should not.</p><div class="said">${D.conflations.map(c => `<div><p class="cl">${tx(c.claim)}</p><p>${tx(c.clarification)}</p></div>`).join('')}</div></section>`; }
  if (nR) { sec.push(['sources', 'References']); A += `<section id="sources"><h2>References</h2><p class="lead">From real indexes: OpenAlex, Crossref, arXiv and the Nobel archive. Check before citing in print.</p><ol>${D.references.map(r => `<li id="ref-${r.n}"><span>${r.n}</span><p>${refT(r)}</p></li>`).join('')}</ol></section>`; }
  /* index titles sometimes carry raw LaTeX */
  function rt(s) {
    const plain = x => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    return esc(s).replace('m$ouml$ssbauer', 'Mössbauer').replace(/\$([^$]{1,80})\$/g, (m, x) => window.katex ? katex.renderToString(plain(x), { throwOnError: false }) : x);
  }
  function refT(r) { const au = (r.authors || []).slice(0, 4).join(', ') + ((r.authors || []).length > 4 ? ' et al.' : ''), v = [r.venue, r.year].filter(Boolean).join(', '); return `<b>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${rt(r.title)}</a>` : rt(r.title)}</b><br>${esc(au)}${v ? `. ${esc(v)}` : ''}`; }
  function AR(l) { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${l ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8'}"/></svg>`; }
  const HUE = ['#4c556b', '#6b4a35', '#8f6b48', '#77706a', '#74382a', '#4a3d61'];
  const core = sec.map((s, i) => `<a href="#${esc(s[0])}" style="--c:${HUE[(i * 5 + sec.length) % 6]};--k:${1 + ((i * 7) % 5) * .22}"><i></i><span>${esc(s[1])}</span></a>`).join('');
  $('#main').innerHTML = doc + `<div class="wrap read"><nav id="core" aria-label="Contents">${core}</nav><article>${A}</article><aside id="margin" aria-hidden="true"></aside></div><nav class="wrap more">${D.near.map(n => `<a href="${n[0]}.html"><small>${n[2]}</small><b>${esc(n[1])}</b></a>`).join('')}</nav>`;
  $$('.prose table').forEach(t => { const d = document.createElement('div'); d.className = 'tb'; t.replaceWith(d); d.append(t); });

  /* long inline formulas scroll inside the column instead of pushing the page wider */
  const fit = () => {
    const w = $('article').clientWidth, k = $$('article .katex, .brief .katex').filter(e => !e.closest('.katex-display') && !e.closest('.tb,.fig'));
    k.forEach(e => e.classList.remove('wide'));
    k.filter(e => { const b = e.getBoundingClientRect(); return b.width > w - 2 || b.right > innerWidth - 4; }).forEach(e => e.classList.add('wide'));
  };
  fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);

  /* the core sample: what you have read is lit */
  const links = $$('#core a'), secs = sec.map(s => document.getElementById(s[0])); let cur = -1;
  function spy() { let c = 0; const y = innerHeight * .34; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= y) c = i; }); const s = secs[c].getBoundingClientRect(), f = Math.max(0, Math.min(1, (y - s.top) / Math.max(1, s.height))); links[c] && links[c].style.setProperty('--f', f); if (c === cur) return; cur = c; links.forEach((a, i) => { a.classList.toggle('on', i === c); a.classList.toggle('done', i < c); }); const nav = $('#core'), a = links[c]; if (nav.scrollHeight > nav.clientHeight + 4) nav.scrollTo({ top: a.offsetTop - nav.clientHeight / 2, behavior: 'smooth' }); }
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();

  /* on a wide screen the margin carries the sources cited in the lines you are reading */
  const mg = $('#margin'), wide = matchMedia('(min-width:1560px)');
  let was = '', due = 0;
  function margin() {
    due = 0; if (!wide.matches) return;
    const s = new Set(), h = innerHeight;
    for (const a of $$('article .cite')) { const y = a.getBoundingClientRect().top; if (y > h * .92) break; if (y > h * .1) s.add(a.getAttribute('href').slice(5)); if (s.size >= 7) break; }
    const k = [...s].join(); if (k === was) return; was = k;
    mg.innerHTML = k ? `<h2>Cited here</h2>${[...s].map(n => REF[n] ? `<p><span>${n}</span>${refT(REF[n])}</p>` : '').join('')}` : '';
  }
  addEventListener('scroll', () => { due = due || setTimeout(margin, 90); }, { passive: true }); addEventListener('resize', margin); margin();

  /* a source, where it is cited */
  const pop = $('#pop'); let hide; const openPop = a => { const r = REF[a.getAttribute('href').slice(5)]; if (!r) return; clearTimeout(hide); pop.innerHTML = refT(r); pop.classList.add('on'); const b = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, b.left + b.width / 2 - w / 2)) + 'px'; pop.style.top = (b.top - h - 12 > 70 ? b.top - h - 12 : b.bottom + 12) + 'px'; }, shut = () => { clearTimeout(hide); hide = setTimeout(() => pop.classList.remove('on'), 180); };
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const a = e.target.closest('.cite'); if (a) openPop(a); else if (e.target.closest('#pop')) clearTimeout(hide); else shut(); }); document.addEventListener('focusin', e => { const a = e.target.closest('.cite'); if (a) openPop(a); });
  document.addEventListener('click', e => { const a = e.target.closest('.cite'); if (a && matchMedia('(hover:none)').matches) { e.preventDefault(); openPop(a); } else if (!e.target.closest('#pop')) shut(); }); addEventListener('scroll', () => pop.classList.remove('on'), { passive: true });

  /* the origins vein */
  if (!T.length) return;
  const face = $('#face'), rock = ROCK.make($('#rock'), true), ov = $('#gold'), g = ov.getContext('2d'), grip = $('#grip'), ev = $('#ev'), gems = {}, seed = [...D.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 977, 7); let W, H, x0, x1, P = [], line, fat, sel = 0, lx = 0, tx2 = 0, drag = false, need = 1, seen = true, last = 0;
  const a = T[0].y, b = T[T.length - 1].y, span = Math.max(4, b - a), X = y => x0 + (y - a) / span * (x1 - x0), Y = x => H * .47 + (ROCK.noise(x * .0055, seed) - .5) * H * .42 + (ROCK.noise(x * .026, seed + 5) - .5) * H * .13 + (ROCK.noise(x * .1, seed + 9) - .5) * 5, spr = (k, l) => { const id = k + '|' + l + '|' + isLight(); return gems[id] || (gems[id] = ROCK.gem(k, l, isLight())); };
  function lay() {
    W = face.clientWidth; H = face.clientHeight; const pad = Math.max(34, parseFloat(getComputedStyle($('.wrap')).paddingLeft) + 14); x0 = pad; x1 = W - pad; const q = Math.min(2, devicePixelRatio || 1); ov.width = W * q; ov.height = H * q; ov._q = q; const by = {}; T.forEach(t => (by[t.y] = by[t.y] || []).push(t)); P = T.map(t => { const l = by[t.y], k = l.indexOf(t), x = X(t.y) + (k - (l.length - 1) / 2) * 17; return { x, y: Y(x) }; }); for (let i = 1; i < P.length; i++) if (P[i].x < P[i - 1].x + 9) { P[i].x = P[i - 1].x + 9; P[i].y = Y(P[i].x); }
    line = new Path2D(); fat = new Path2D(); let on = false; for (let x = x0 - 40; x <= x1 + 40; x += 6) { const y = Y(x); x === x0 - 40 ? line.moveTo(x, y) : line.lineTo(x, y); const f = ROCK.noise(x * .03, seed + 3) > .6; if (f) { on ? fat.lineTo(x, y) : fat.moveTo(x, y); } on = f; }
    const st = span > 90 ? 20 : span > 40 ? 10 : span > 16 ? 5 : 2, m = W < 700 ? st * 2 : st; let h = ''; for (let y = Math.ceil(a / m) * m; y <= b; y += m) h += `<span style="left:${X(y)}px">${y}</span>`; $('#yrs').innerHTML = h; lx = tx2 = P[sel].x; need = 1;
  }
  function show(i, move) { sel = Math.max(0, Math.min(T.length - 1, i)); const t = T[sel]; ev.innerHTML = `<div class="wn"><b>${t.y}</b><span>${KIND[t.kind] || ''}</span></div><div><p>${tx(t.event)}${one(t.ref)}</p><small>${[t.who && `<strong>${tx(t.who)}</strong>`, t.work && tx(t.work)].filter(Boolean).join(', ')}</small></div>`; $('#pv').disabled = sel === 0; $('#nx').disabled = sel === T.length - 1; grip.setAttribute('aria-valuenow', t.y); grip.setAttribute('aria-valuetext', `${t.y}: ${t.event}`); if (move) tx2 = P[sel].x; need = 1; }
  const near = x => { let m = 1e9, k = 0; P.forEach((p, i) => { const r = Math.abs(p.x - x); if (r < m) { m = r; k = i; } }); return k; };
  face.addEventListener('pointerdown', e => { if (e.button) return; drag = true; face.setPointerCapture(e.pointerId); mv(e); grip.focus({ preventScroll: true }); }); const mv = e => { const x = e.clientX - face.getBoundingClientRect().left; tx2 = Math.max(x0, Math.min(x1, x)); const k = near(tx2); if (k !== sel) show(k); need = 1; }; face.addEventListener('pointermove', e => { if (drag) mv(e); }); const up = () => { if (!drag) return; drag = false; tx2 = P[sel].x; need = 1; }; face.addEventListener('pointerup', up); face.addEventListener('pointercancel', up);
  $('#pv').onclick = () => show(sel - 1, 1); $('#nx').onclick = () => show(sel + 1, 1); grip.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -999, End: 999 }[e.key]; if (k) { e.preventDefault(); show(sel + k, 1); } });
  function draw() {
    const l = isLight(), ly = Y(lx); if (rock) rock.draw({ x: lx, y: ly, scroll: seed * 7, light: l, r: 230, pow: 1 }); const q = ov._q; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; const R = 330, rg = g.createRadialGradient(lx, ly, 0, lx, ly, R); rg.addColorStop(0, 'rgba(255,205,112,1)'); rg.addColorStop(.45, 'rgba(236,164,62,.8)'); rg.addColorStop(1, 'rgba(200,130,40,0)');
    [[line, 6, l ? 'rgba(60,32,8,.5)' : 'rgba(0,0,0,.6)'], [fat, 10, l ? 'rgba(60,32,8,.5)' : 'rgba(0,0,0,.6)'], [line, 2.2, l ? '#a4701f' : '#75511f'], [fat, 5, l ? '#a4701f' : '#75511f'], [line, 2.4, rg], [fat, 5, rg]].forEach(s => { g.strokeStyle = s[2]; g.lineWidth = s[1]; g.stroke(s[0]); });
    P.forEach((p, i) => { const s = i === sel ? 50 : i ? 30 : 40, k = (seed + i) % 9, br = i === sel ? 1 : Math.max(0, 1 - Math.hypot(p.x - lx, p.y - ly) / R); g.drawImage(spr(k, 0), p.x - s / 2, p.y - s / 2, s, s); if (br > .02) { g.globalAlpha = Math.min(1, br * 1.3); g.drawImage(spr(k, 1), p.x - s / 2, p.y - s / 2, s, s); g.globalAlpha = 1; } }); grip.style.transform = `translate(${lx}px,${ly}px)`;
  }
  function tick(n) { requestAnimationFrame(tick); const dt = Math.min(60, n - last); last = n; if (Math.abs(tx2 - lx) > .3) { lx += (tx2 - lx) * (1 - Math.exp(-dt * (drag ? .03 : .01))); need = 1; } if (!need || !seen || document.hidden) return; need = 0; draw(); if (rock) rock.pace(dt); }
  new IntersectionObserver(e => { seen = e[0].isIntersecting; need = 1; }).observe(face); addEventListener('resize', lay); addEventListener('themed', () => { need = 1; }); lay(); show(0, 1); requestAnimationFrame(tick);
  window.VEIN = { draw, show, step() { lx = tx2; draw(); }, P: () => P };
  if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); t && t.scrollIntoView(); }
})();
