/* A lit rock face: layered strata with ledges, cracks and pebble beds, drawn by one fragment shader. */
const ROCK = (() => {
  const coarse = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  const FS = `#version 300 es
  precision highp float; out vec4 o;
  uniform vec2 uRes,uLamp; uniform float uPx,uScroll,uLight,uSurf,uR,uPow,uEnd,uSide; uniform vec3 uBg;
  float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
  float h2(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*19.19); }
  float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
  float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<${coarse ? 3 : 5};i++){ s+=a*n2(p); p=mat2(1.62,1.21,-1.21,1.62)*p+vec2(17.1,9.2); a*=.5; } return s; }
  /* depth measured along the layering: folded, tilted and broken by faults */
  float strat(vec2 p){ float fx=p.x*.93+p.y*.36, k=floor(fx/1150.); return p.y+p.x*.055+(fbm(p*vec2(.0010,.0017))-.5)*230.+(n2(p*vec2(.007,.012)+7.)-.5)*26.+(h1(k+3.)-.5)*150.; }
  float layer(float d,out float f){ float u=d/46.+1.5*n1(d/104.); f=fract(u); return floor(u); }
  float height(vec2 p){ float d=strat(p), f, L=layer(d,f), hard=h1(L+9.), kind=h1(L+70.);
    float h=hard*8.*smoothstep(0.,.10,f)*smoothstep(1.,.82,f);
    h+=fbm(p*vec2(.03,.05))*9.+n2(p*.33)*1.5+n2(p*.9)*.7;
    if(kind<.34) h+=sin(d*1.05+n2(p*.03)*5.)*.9;
    if(kind>.84){ vec2 q=p*vec2(.055,.08), i=floor(q), g=fract(q); float m=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=vec2(x,y); vec2 r=c+vec2(h2(i+c),h2(i+c+31.7))-g; m=min(m,dot(r,r)); } h+=(1.-smoothstep(.0,.42,m))*7.; }
    if(hard>.38&&kind<=.84){ float w=90.+190.*h1(L+31.), jx=p.x+(n2(p*vec2(.05,.06))-.5)*13.+(n2(p*.21)-.5)*4.+f*(h1(L+12.)-.5)*26., k=floor(jx/w), a0=(k+.2+.6*h1(k+L*7.3))*w, jd=abs(jx-a0); h-=smoothstep(2.6,.3,jd)*(3.+6.*h1(k*3.1+L))*step(.25,h1(k+L*1.9)); }
    float fx=p.x*.93+p.y*.36+ (n2(p*.02)-.5)*16.; float fd=abs(fract(fx/1150.+.5)-.5)*1150.; h-=smoothstep(7.,0.,fd)*10.;
    return h; }
  vec3 stone(float L,float d){ float t=h1(L*1.7+2.), deep=smoothstep(900.,7000.,d); vec3 c;
    if(t<.24) c=vec3(.150,.165,.215); else if(t<.44) c=vec3(.270,.185,.130); else if(t<.62) c=vec3(.400,.290,.190); else if(t<.78) c=vec3(.330,.310,.290); else if(t<.90) c=vec3(.330,.145,.095); else c=vec3(.155,.120,.200);
    return mix(c,c*vec3(.72,.70,.95),deep*.7)*(.82+.36*h1(L+4.)); }
  void main(){
    vec2 s=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uPx, p=vec2(s.x,s.y+uScroll), lamp=uLamp;
    if(uSide>.5){ p=vec2(s.y*1.,s.x+uScroll+900.); }
    float surf=uSurf+(fbm(vec2(p.x*.0021,3.))-.5)*150.+(n2(vec2(p.x*.02,8.))-.5)*12.+(n2(vec2(p.x*.09,2.))-.5)*4.;
    vec3 sky=uBg; float up=surf-p.y;
    if(uSide<.5&&up>0.){ float g=exp(-up/240.); sky=mix(uBg,uLight>.5?vec3(.97,.93,.90):vec3(.135,.085,.095),g*.85); sky+=(h2(gl_FragCoord.xy)+h2(gl_FragCoord.yx+71.3)-1.)*.010; o=vec4(sky,1.); if(up>1.4) return; }
    const float e=1.1; float h0=height(p), hx=height(p+vec2(e,0.)), hy=height(p+vec2(0.,e)); vec3 N=normalize(vec3(h0-hx,h0-hy,e*1.15)); if(uSide>.5) N=N.yxz;
    float d=strat(p), f, L=layer(d,f); vec3 a=stone(L,p.y); a*=.80+.40*fbm(p*vec2(.05,.11)); a*=mix(.62,1.,smoothstep(.0,.07,f));
    float soil=uSide>.5?0.:exp(-max(0.,-up)/34.); a=mix(a,vec3(.085,.062,.050),soil*.85);
    vec3 l=vec3(lamp-s,105.); float r=length(l.xy); l=normalize(l); float dif=max(dot(N,l),0.), att=1./(1.+pow(r/uR,2.4));
    vec3 hv=normalize(l+vec3(0.,0.,1.)); float sp=pow(max(dot(N,hv),0.),26.);
    float mica=step(.985,h2(floor(p/1.7)))*pow(max(dot(N,hv),0.),5.);
    vec3 sun=normalize(vec3(-.45,-.62,.62)); float sd=max(dot(N,sun),0.);
    vec3 nite=a*(vec3(.085,.085,.115)+.16*sd*vec3(.55,.60,.85))+vec3(1.,.80,.58)*(a*dif*3.1+sp*.12+mica*.9)*att*uPow;
    vec3 pale=mix(a,vec3(1.),.13); pale=pow(pale,vec3(.42))*vec3(1.07,1.03,.985); vec3 day=pale*(.50+.62*sd)+vec3(1.,.90,.74)*(a*dif*.65+mica*.4)*att*uPow;
    vec3 col=mix(nite,day,uLight);
    float ao=smoothstep(-5.,7.,h0-6.); col*=mix(.66,1.,ao);
    col=mix(col,uBg,smoothstep(uEnd-520.,uEnd-40.,p.y)*(1.-uSide));
    if(uSide<.5&&up>-1.) col=mix(col,sky,clamp(up*.5+.5,0.,1.));
    col+=(h2(gl_FragCoord.xy)-.5)*.012; o=vec4(pow(max(col,0.),vec3(mix(.86,1.,uLight))),1.); }`;
  const VS = '#version 300 es\nin vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }';
  function make(cv, side) {
    let gl; try { gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) {} if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; };
    const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return null; const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = {}; ['uRes', 'uLamp', 'uPx', 'uScroll', 'uLight', 'uSurf', 'uR', 'uPow', 'uEnd', 'uSide', 'uBg'].forEach(k => u[k] = gl.getUniformLocation(pr, k)); let q = 1, slow = 0;
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight, px = Math.min(Math.min(devicePixelRatio || 1, coarse ? 1 : 1.5), Math.sqrt((coarse ? 4.2e5 : 2.1e6) / Math.max(1, w * h))) * q; const W = Math.max(2, Math.round(w * px)), H = Math.max(2, Math.round(h * px)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } return W / Math.max(1, w); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.style.visibility = 'hidden'; });
    return { draw(s) { const px = size(); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform2f(u.uLamp, s.x, s.y); gl.uniform1f(u.uPx, px); gl.uniform1f(u.uScroll, s.scroll || 0); gl.uniform1f(u.uLight, s.light ? 1 : 0); gl.uniform1f(u.uSurf, s.surf || 0); gl.uniform1f(u.uR, s.r || 210); gl.uniform1f(u.uPow, s.pow === undefined ? 1 : s.pow); gl.uniform1f(u.uEnd, s.end || 1e6); gl.uniform1f(u.uSide, side ? 1 : 0); const b = s.light ? [.910, .898, .925] : [.043, .035, .063]; gl.uniform3f(u.uBg, ...b); gl.drawArrays(gl.TRIANGLES, 0, 3); },
      pace(ms) { if (ms > 30 && ms < 250) slow++; else slow = Math.max(0, slow - .4); if (slow > 14 && q > .45) { q *= .8; slow = 0; } } };
  }
  /* gold: faceted nuggets, pre-drawn once */
  const seeded = n => { let s = n * 7919 % 2147483647 || 7; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  function gem(seed, bright, light) {
    const S = 72, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = seeded(seed + 3), n = 7 + (R() * 3 | 0), P = []; for (let i = 0; i < n; i++) { const a = (i + R() * .55) / n * Math.PI * 2, r = S * (.27 + R() * .15); P.push([S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r * .88]); }
    const m = [S / 2 + (R() - .5) * 13, S / 2 + (R() - .6) * 13]; if (!light) { g.shadowColor = bright ? 'rgba(255,190,90,.55)' : 'rgba(0,0,0,.8)'; g.shadowBlur = bright ? 9 : 5; } else { g.shadowColor = 'rgba(50,25,0,.55)'; g.shadowBlur = 5; g.shadowOffsetY = 1.5; } g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = '#5a3a10'; g.fill(); g.shadowColor = 'transparent';
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], an = Math.atan2((a[1] + b[1]) / 2 - m[1], (a[0] + b[0]) / 2 - m[0]), l = Math.max(0, Math.cos(an + 2.2)) * .75 + .25 * R(), k = bright ? .42 + l * .72 : light ? .26 + l * .5 : .13 + l * .3; g.beginPath(); g.moveTo(...m); g.lineTo(...a); g.lineTo(...b); g.closePath(); g.fillStyle = `rgb(${Math.min(255, 262 * k + (k > .9 ? 25 : 0)) | 0},${Math.min(250, 192 * k + (k > .85 ? 45 : 0)) | 0},${Math.min(225, 84 * k + (k > .8 ? 105 : 0)) | 0})`; g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = .8; g.stroke(); }
    return c;
  }
  const noise = (x, s) => { const h = n => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }, i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return h(i) + (h(i + 1) - h(i)) * k; };
  return { make, gem, noise, coarse };
})();
/* theme shared with the main page */
const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.4" fill="currentColor"/><path d="M12 2v2.6M12 19.4V22M2 12h2.6M19.4 12H22M4.9 4.9l1.9 1.9M17.2 17.2l1.9 1.9M19.1 4.9l-1.9 1.9M6.8 17.2l-1.9 1.9"/></svg>', MOON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 14.6A8.8 8.8 0 0 1 9.4 3.6a8.8 8.8 0 1 0 11 11z"/></svg>';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], isLight = () => document.documentElement.dataset.theme === 'light';
function theme(t, save) { document.documentElement.dataset.theme = t; $('#theme').innerHTML = t === 'dark' ? SUN : MOON; if (save) try { localStorage.setItem('pu-theme2', t === 'light' ? 'paper' : 'ink'); } catch (e) {} dispatchEvent(new Event('themed')); }
theme(document.documentElement.dataset.theme); $('#theme').onclick = () => theme(isLight() ? 'dark' : 'light', true);
/* subscripts, superscripts and stress in plain-text fields, set properly */
const ty = s => s.replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>').replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>').replace(/\^(\([^()\s]{1,3}\))/g, '<sup>$1</sup>').replace(/([\p{L}\p{No}⁰-⁹)\]|⟩])_([0-9]+|[a-zα-ω]{1,4}(?![\p{L}_])|[A-ZΑ-Ω](?![a-z])|[+−⊥∥-](?![0-9]))/gu, '$1<sub>$2</sub>').replace(/([\p{L}0-9)\]|⟩])\^([−+-]?[0-9]+(?:\/[0-9]+)?|[\p{L}†*](?!\p{L})|[+−-](?![0-9\p{L}]))/gu, '$1<sup>$2</sup>').replace(/(^|[\s(—])\*([^*\s][^*\n]{0,90}?)\*(?=[\s.,;:)—]|$)/g, '$1<em>$2</em>');
