/* Everything visual that is drawn by code: landscapes, challenge emblems, icons and themes. */

/* one accent color at a time; everything else is black, grey or white */
/* sky of each area: dark valley, pale fog halfway up, black space above the summit */
const SKY_BASE = ['#29292b','#39393c','#4a4a4d','#58585b','#49494c','#363639','#252527','#161617','#09090a'];
const SKY = [...SKY_BASE];
/* each track can tint the greys towards its own color */
const hexMix = (a, b, k) => '#' + [1,3,5].map(i => Math.round(parseInt(a.slice(i,i+2),16)*(1-k) + parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
function tintSky(tint) { SKY_BASE.forEach((c, i) => SKY[i] = tint ? hexMix(c, tint, .16 - i*.008) : c); }

const THEMES = {
  auto:    { name:'Track colors', cost:0, c:null },
  meadow:  { name:'Leaf',    cost:0,   c:'#8ddf6b', ink:'#0d1a07' },
  ember:   { name:'Ember',   cost:100,   c:'#ff7a5c', ink:'#2b0c05' },
  glacier: { name:'Glacier', cost:60,  c:'#7fe3f2', ink:'#04262c' },
  orchid:  { name:'Orchid',  cost:150, c:'#f3a0e0', ink:'#33092a' },
  saffron: { name:'Saffron', cost:220, c:'#ffc94d', ink:'#2e2000' },
  snow:    { name:'Snow',    cost:300, c:'#ffffff', ink:'#14122e' },
};

/* repeatable random numbers, so every mountain looks the same each time */
function seeded(n) {
  return () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function ridge(seed, top, rough, W=1200, H=300) {
  const rnd = seeded(seed);
  let pts = [[0, top + (rnd()-.5)*rough], [W/2, top - rnd()*rough*.6], [W, top + (rnd()-.5)*rough]], amp = rough;
  for (let k=0; k<6; k++) {
    const next = [];
    for (let i=0; i<pts.length-1; i++) { const a=pts[i], b=pts[i+1]; next.push(a, [(a[0]+b[0])/2, (a[1]+b[1])/2 + (rnd()-.5)*amp]); }
    next.push(pts.at(-1)); pts = next; amp *= .5;
  }
  return `M0 ${H}${pts.map(p=>`L${p[0].toFixed(1)} ${Math.max(4,Math.min(H,p[1])).toFixed(1)}`).join('')}L${W} ${H}z`;
}
const mix = (a, b, p) => `color-mix(in oklab, ${a} ${p}%, ${b})`;
/* four ridges, each closer in color to the area below */
function mountains(i) {
  const back = SKY[i+1], front = i ? SKY[i] : '#121213';
  const row = (n, top, rough, p) => `<path d="${ridge(i*97+n, top, rough)}" fill="${p===100 ? front : mix(front, back, p)}"/>`;
  return `<svg class="range" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">${row(11,105,150,28)}${row(23,160,120,52)}${row(37,212,80,76)}${row(59,262,40,100)}</svg>`;
}
function starfield() {
  const r = seeded(7);
  return `<svg class="stars-bg" aria-hidden="true">${Array.from({length:110},()=>`<circle cx="${(r()*100).toFixed(1)}%" cy="${(r()*r()*100).toFixed(1)}%" r="${(r()*1.3+.4).toFixed(1)}" fill="#fff" opacity="${(r()*.7+.25).toFixed(2)}"/>`).join('')}</svg>`;
}
/* challenge emblem: a turning wireframe inside a ring of six segments, one lost per hit */
function emblem(i, hp=6, cls='') {
  const n = i+3, t = Math.PI/n;
  const P = (r, k, turn=0) => { const a = k/n*Math.PI*2 - Math.PI/2 + turn; return `${(50+r*Math.cos(a)).toFixed(2)} ${(50+r*Math.sin(a)).toFixed(2)}`; };
  const each = f => Array.from({length:n}, (_,k)=>f(k)).join('');
  const poly = (r, turn) => `<path d="M${Array.from({length:n},(_,k)=>P(r,k,turn)).join('L')}z"/>`;
  const seg = Array.from({length:6},(_,k)=>`<circle class="seg ${k<hp?'':'gone'}" cx="50" cy="50" r="44" pathLength="60" stroke-dasharray="8 52" stroke-dashoffset="${-(k*10+1)}" transform="rotate(-90 50 50)"/>`).join('');
  return `<svg class="emblem ${cls}" viewBox="0 0 100 100" aria-hidden="true"><g class="turn">${poly(33,0)}${poly(19,t)}${each(k=>`<path d="M${P(33,k)}L${P(19,k,t)}L${P(33,k+1)}M${P(19,k,t)}L50 50"/>`)}</g>${seg}</svg>`;
}
const svg = body => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const line = (d, w=2) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICON = {
  star: on => `<svg class="star ${on?'on':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.3-6 3.3 1.3-6.7-5-4.6 6.8-.8z"/></svg>`,
  life: on => `<i class="life ${on?'on':''}"></i>`,
  coin: svg(line('m12 2 8.7 5v10L12 22l-8.700-5V7z') + '<path d="m12 7.5 4 2.3v4.4l-4 2.3-4-2.3V9.800z" fill="currentColor"/>').replace('8.700','8.7').replace('9.800','9.8'),
  day: svg('<path d="M13 2 5 13.5h5.5L10 22l9-12h-6z" fill="currentColor"/>'),
  play: svg('<path d="M8 5v14l11-7z" fill="currentColor"/>'),
  done: svg(line('m5 12.5 4.5 4.5L19 7.5', 2.6)),
  lock: svg('<path d="M8 11V8.5a4 4 0 0 1 8 0V11" stroke="currentColor" stroke-width="2" fill="none"/><rect x="6" y="11" width="12" height="9" rx="2" fill="currentColor"/>'),
  close: svg(line('m6 6 12 12M18 6 6 18', 2.2)),
  sound: on => svg('<path d="M4 9.5v5h3.5l4.5 4v-13l-4.500 4z" fill="currentColor"/>'.replace('4.500','4.5') + line(on ? 'M15.5 9q2.5 3 0 6M18 6.5q5 5.5 0 11' : 'm16 9.5 5 5m0-5-5 5')),
};

/* end of a level: a path climbs to a peak and a flag goes up */
const SUMMIT = `<svg class="summit" viewBox="0 0 240 150" aria-hidden="true"><path class="mt" d="M10 140 80 52l26 30 34-56 90 114z"/><path class="trail" pathLength="1" d="M34 136c30-8 34-30 60-36s26-26 46-38 14-24 0-36"/><path class="pole" pathLength="1" d="M140 26V-6"/><path class="flag" d="M140-6h30l-8 8 8 8h-30z"/></svg>`;
