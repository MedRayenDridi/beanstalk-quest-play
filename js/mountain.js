/*
 * "Your mountain": the whole path drawn as a trail up one peak. Each section of the path is a stop,
 * finished stops glow, a marker shows where you are, and the app you build waits at the top.
 * Layers move a little with the pointer to give depth.
 */
function mountainScene({ stops, here, done, app, label }) {
  const W = 600, H = 540, top = 64, base = 448, rnd = seeded(31);
  const half = y => (y - top) / (H - top) * 270;
  // stops from the bottom (first) to the summit (last)
  const pts = stops.map((s, k) => {
    const t = stops.length > 1 ? k / (stops.length - 1) : 1, y = base - t * (base - top - 6);
    const side = k === stops.length - 1 ? 0 : (k % 2 ? 1 : -1);
    return [W / 2 + side * half(y) * (.56 - t * .16), y];
  });
  // a smooth line through the stops (Catmull-Rom turned into curves)
  const all = [[W / 2 - 60, H - 20], ...pts];
  let d = `M${all[0][0]} ${all[0][1]}`;
  for (let i = 0; i < all.length - 1; i++) {
    const p0 = all[i - 1] || all[i], p1 = all[i], p2 = all[i + 1], p3 = all[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  // how far along the trail the climber is: the share of the line up to the current stop
  const frac = Math.min(1, done) || .001;
  // peak outline with a rough edge
  const edge = (from, to, n) => Array.from({ length: n }, (_, i) => { const k = (i + 1) / (n + 1); return [from[0] + (to[0] - from[0]) * k + (rnd() - .5) * 26, from[1] + (to[1] - from[1]) * k + (rnd() - .5) * 18]; });
  const L = [W / 2 - 300, H], P = [W / 2, top - 8], R = [W / 2 + 300, H];
  const peak = [L, ...edge(L, P, 7), P, ...edge(P, R, 7), R].map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
  const snow = `M${W / 2 - 62} ${top + 92} L${W / 2 - 30} ${top + 70} L${W / 2 - 14} ${top + 96} L${W / 2 + 8} ${top + 66} L${W / 2 + 34} ${top + 98} L${W / 2 + 70} ${top + 104} L${W / 2} ${top - 8}z`;
  const stars = Array.from({ length: 60 }, () => `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * rnd() * 300).toFixed(0)}" r="${(rnd() * 1.2 + .3).toFixed(1)}" style="--d:${(rnd() * 4).toFixed(1)}s"/>`).join('');
  const clouds = [[70, 210, 1], [430, 150, -1], [250, 330, 1]].map(([x, y, s], i) => `<g class="cloud" style="--d:${i * -9}s;--s:${s}"><ellipse cx="${x}" cy="${y}" rx="90" ry="16"/><ellipse cx="${x + 30}" cy="${y - 10}" rx="46" ry="16"/></g>`).join('');
  const node = (s, k) => {
    const [x, y] = pts[k], st = s.done ? 'done' : k === here ? 'here' : '';
    return `<g class="mstop ${st}" data-k="${k}" tabindex="0" role="button" aria-label="${s.name}"><title>${s.name}</title><circle class="halo" cx="${x}" cy="${y}" r="18"/><circle class="dot" cx="${x}" cy="${y}" r="${k === stops.length - 1 ? 9 : 7}"/>${s.done ? `<path class="tick" d="M${x - 3.5} ${y}l2.5 2.5 4.5-5"/>` : ''}</g>`;
  };
  const [hx, hy] = pts[Math.max(0, Math.min(here, pts.length - 1))];
  return `<div class="mtn" aria-label="${label}" data-hx="${hx}" data-hy="${hy}" data-all="${frac>=1?1:0}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img">
    <defs><radialGradient id="mglow" cx="50%" cy="20%" r="55%"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></radialGradient>
      <linearGradient id="mfade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>
      <filter id="mblur"><feGaussianBlur stdDeviation="6"/></filter><filter id="mshine"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <rect width="${W}" height="${H}" fill="url(#mglow)"/>
    <g class="lyr" data-z="4"><g class="mstars">${stars}</g></g>
    <g class="lyr" data-z="8"><path class="far" d="${ridge(5, 330, 120, W, H)}"/></g>
    <g class="lyr" data-z="12"><g class="clouds" filter="url(#mblur)">${clouds}</g></g>
    <g class="lyr" data-z="16">
      <path class="peak" d="M${peak}z"/><path class="shade" d="M${W / 2} ${top - 8} L${W / 2 + 300} ${H} L${W / 2 + 40} ${H} L${W / 2 + 18} ${top + 140}z"/><path class="snow" d="${snow}"/>
      <path class="trail-bg" d="${d}"/>
      <path class="trail-glow" pathLength="1" d="${d}" style="--f:${1 - frac}" filter="url(#mshine)"/>
      <path class="trail-on" pathLength="1" d="${d}" style="--f:${1 - frac}"/>
      ${frac > 0 ? `<circle class="spark" r="3.5"><animateMotion dur="3.2s" repeatCount="indefinite" keyPoints="0;${frac.toFixed(3)}" keyTimes="0;1" calcMode="linear" path="${d}"/></circle>` : ''}
      ${stops.map(node).join('')}
      <g class="flag"><path class="pole" d="M${W / 2} ${pts.at(-1)[1] - 8}v-46"/><path class="cloth" d="M${W / 2} ${pts.at(-1)[1] - 54}h46l-9 9 9 9h-46z"/><text x="${W / 2 + 52}" y="${pts.at(-1)[1] - 40}">${app}</text></g>
      <g class="me" style="--x:${hx}px;--y:${hy}px"><circle class="ring" r="15"/><path class="pin" d="M0 -14c-8 0-13 6-13 12 0 9 13 20 13 20s13-11 13-20c0-6-5-12-13-12z"/><circle class="eye" cy="-2" r="4.5"/></g>
    </g>
    <g class="lyr" data-z="26"><path class="near" d="${ridge(9, 505, 40, W, H)}"/></g>
    <rect width="${W}" height="${H}" fill="url(#mfade)" pointer-events="none"/>
  </svg></div>`;
}
function wireMountain(root, onStop) {
  const box = root.querySelector('.mtn'); if (!box) return;
  const layers = [...box.querySelectorAll('.lyr')];
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    box.addEventListener('pointermove', e => {
      const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      layers.forEach(l => l.style.transform = `translate(${(-x * l.dataset.z).toFixed(1)}px,${(-y * l.dataset.z * .6).toFixed(1)}px)`);
    });
    box.addEventListener('pointerleave', () => layers.forEach(l => l.style.transform = ''));
  }
  // light the trail exactly up to where you stand
  const bg = box.querySelector('.trail-bg'), T = bg.getTotalLength(), hx = +box.dataset.hx, hy = +box.dataset.hy;
  let best = 0, bd = 1e9;
  for (let i = 0; i <= 300; i++) { const p = bg.getPointAtLength(T * i / 300), dd = (p.x - hx) ** 2 + (p.y - hy) ** 2; if (dd < bd) { bd = dd; best = i / 300; } }
  if (box.dataset.all === '1') best = 1;
  box.querySelectorAll('.trail-on,.trail-glow').forEach(p => p.style.setProperty('--f', 1 - best));
  const am = box.querySelector('animateMotion'); if (am) am.setAttribute('keyPoints', `0;${best.toFixed(3)}`);
  box.querySelectorAll('.mstop').forEach(g => {
    const go = () => onStop(+g.dataset.k);
    g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}
