/* Icons that draw themselves, and everything that moves. All motion stops when the system asks for less. */
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const dot = (x, y, r) => `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0-${2*r} 0`;
const LINES = {
  layers: ['M12 3 3 8l9 5 9-5z','M3 12.5l9 5 9-5','M3 17l9 5 9-5'],
  link: [dot(6,6,3), dot(18,6,3), dot(12,18,3), 'M9 6h6','M7.5 8.6l3 6.800','M16.500 8.6l-3 6.800'].map(p=>p.replace(/\.(\d)00/g,'.$1')),
  globe: [dot(12,12,9),'M3 12h18','M12 3c4 4.500 4 13.500 0 18','M12 3c-4 4.500-4 13.500 0 18'].map(p=>p.replace(/\.(\d)00/g,'.$1')),
  data: ['M4 6c0-4 16-4 16 0s-16 4-16 0','M4 6v12c0 4 16 4 16 0V6','M4 12c0 4 16 4 16 0'],
  sliders: ['M4 7h8.8','M17.2 7H20','M4 17h2.8','M11.2 17H20', dot(15,7,2.2), dot(9,17,2.2)],
  alert: ['M12 3.5 2.5 20h19z','M12 10v4.5','M12 17.2v.1'],
  shield: ['M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z','m8.5 12 2.5 2.500 4.500-5'].map(p=>p.replace(/\.(\d)00/g,'.$1')),
  rocket: ['M12 2.5c4 3 5 8 4 13.500H8C7 10.500 8 5.500 12 2.500z'.replace(/\.(\d)00/g,'.$1'), dot(12,9,1.8),'M8 12l-3 4v3l3-2','M16 12l3 4v3l-3-2','M12 19v2.5'],
  book: ['M12 6c-2-2-6-2-9-1v13c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1z','M12 6v13'],
  peak: ['M2 20 9 6l4.500 8 2-3L22 20z'.replace('.500','.5'),'m6.700 10.600 2.300 1.400 2-1.500'.replace(/\.(\d)00/g,'.$1')],
  cards: ['M4 7h12v14H4z','M8 7V3h12v14h-4','M7 12h6','M7 16h4'],
  terminal: ['M3 5h18v14H3z','m7 10 3 2.500L7 15'.replace('.500','.5'),'M12.5 15H17'],
  drop: ['M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z','M12 17a3 3 0 0 0 3-3'],
  chat: ['M4 5h16v11h-9l-5 4v-4H4z','M8 9h8','M8 12h5'],
  braces: ['M9 4c-3 0-3 2-3 4s0 3-3 4c3 1 3 2 3 4s0 4 3 4','M15 4c3 0 3 2 3 4s0 3 3 4c-3 1-3 2-3 4s0 4-3 4'],
  list: ['M9 6h11','M9 12h11','M9 18h11','M4.5 6h.1','M4.5 12h.1','M4.5 18h.1'],
  inbox: ['m3 13 3-8h12l3 8v6H3z','M3 13h5l1.5 3h5l1.5-3h5'],
  checks: ['m4 6 2 2 3-3.5','m4 16 2 2 3-3.5','M12 7h8','M12 17h8'],
  flask: ['M9 3h6','M10 3v6L4 20h16L14 9V3','M7 15h10'],
  box: ['M12 3 4 7v10l8 4 8-4V7z','m4 7 8 4 8-4','M12 11v10'],
  copy: ['M8 8h12v12H8z','M16 8V4H4v12h4'],
  arrow: ['M5 12h14','m13 6 6 6-6 6'],
  leaf: ['M5 19C5 10 10 5 20 4c0 10-5 15-14 15','M5 19l8-8'],
  coffee: ['M4 9h12v5a6 6 0 0 1-6 6h0a6 6 0 0 1-6-6z','M16 11h1.5a2.5 2.5 0 0 1 0 5H16','M8 2.5c-1 1.5 1 2.5 0 4','M12 2.5c-1 1.5 1 2.5 0 4'],
  snake: ['M12 3c-4 0-5 1.5-5 3.5V9h6','M7 9H5.5C3.5 9 2.5 10.5 2.5 12.5S3.5 16 5.5 16H7','M12 21c4 0 5-1.5 5-3.5V15h-6','M17 15h1.5c2 0 3-1.5 3-3.5S20.5 8 18.5 8H17','M17 8V6.5C17 4.5 16 3 12 3','M7 16v1.5C7 19.5 8 21 12 21','M9.5 5.7v.1','M14.5 18.3v.1'],
  table: ['M3 5h18v14H3z','M3 10h18','M9 10v9'],
  chevron: ['m6 9 6 6 6-6'],
  target: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18','M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9','M12 11.2v1.6'],
  puzzle: ['M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4v-4a2 2 0 1 0 0-4z'],
  bug: ['M9 8a3 3 0 0 1 6 0v1H9z','M7 10h10v4a5 5 0 0 1-10 0z','M12 10v9','M4 12h3','M17 12h3','M4.5 17.5 7.5 15.5','M19.5 17.5l-3-2','M5 7l2.5 2','M19 7l-2.5 2'],
  send: ['M21 3 10 14','M21 3l-7 18-4-7-7-4z'],
  flame: ['M12 2.5c1 4.5 6 6 6 11.5a6 6 0 0 1-12 0c0-3 1.500-4.500 2.500-6.500C9.500 9.500 10.500 10 11 11c.500-3 0-5.500 1-8.500z'.replace(/\.(\d)00/g,'.$1')],
  home: ['M3.5 11 12 4l8.5 7','M6 9.500V20h12V9.500','M10 20v-5.500h4V20'].map(p=>p.replace(/\.(\d)00/g,'.$1')),
  user: [dot(12,8,4),'M4 21c1-4.500 4.500-7 8-7s7 2.500 8 7'].map(p=>p.replace(/\.(\d)00/g,'.$1')),
  play: ['M8 5v14l11-7z'],
  star: ['M12 3.500l2.600 5.300 5.900.900-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800L3.500 9.700l5.900-.900z'.replace(/\.(\d)00/g,'.$1')],
  day: ['M4 6h16v14H4z','M4 10h16','M8 3v4','M16 3v4','M9 15l2 2 4-4'],
  medal: [dot(12,15,5),'M8.500 11 5 3h4l3 6','M15.500 11 19 3h-4l-3 6','M12 13v4'].map(p=>p.replace(/\.(\d)00/g,'.$1')),
  gear: [dot(12,12,3),'M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100'.replace(/\.(\d)00/g,'.$1')],
  idea: ['M9 18h6','M10 21h4','M12 3a6 6 0 0 0-3.500 10.900V16h7v-2.100A6 6 0 0 0 12 3z'.replace(/\.(\d)00/g,'.$1')],
  tick: ['m5 12.5 4.5 4.5L19 7.5'], cross: ['m6 6 12 12','M18 6 6 18'],
};
const ico = (n, cls='') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${LINES[n].map((d,i)=>`<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</svg>`;
const AREA_ICONS = ['layers','link','globe','data','sliders','alert','shield','rocket'];
const CHAPTER_ICONS = ['globe','rocket','chat','braces','list','inbox','link','data','alert','checks','flask','box'];
const NAV_ICONS = { '#home':'home', '#path':'peak', '#cards':'cards', '#missions':'terminal', '#profile':'user' };
/* an icon inside a progress ring */
const ringed = (icon, part) => `<div class="ringed draw" style="--part:${part}"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="fill" pathLength="1" cx="50" cy="50" r="46" transform="rotate(-90 50 50)"/></svg>${ico(icon)}</div>`;

/* things with class "draw" play once when they scroll into view */
const watcher = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); watcher.unobserve(e.target); } }), { threshold:.15 });
function alive(root=document) { if (typeof startScenes==='function') startScenes(root); root.querySelectorAll('.draw:not(.seen)').forEach(e => watcher.observe(e)); root.querySelectorAll('[data-count]').forEach(countUp); drift(); }
function countUp(e) {
  const to = +e.dataset.count, pre = e.dataset.pre || ''; delete e.dataset.count; if (CALM || !to) return void (e.textContent = pre+to);
  const t0 = performance.now(); (function tick(now) { const k = Math.min(1, Math.max(0,(now-t0)/900)); e.textContent = pre+Math.round(to*(1-(1-k)**3)); if (k<1) requestAnimationFrame(tick); })(t0);
}
/* far mountains move slower than near ones */
let queued = false;
function drift() {
  queued = false; if (CALM) return;
  document.querySelectorAll('#view .area').forEach(a => { const r = a.getBoundingClientRect(); if (r.bottom>-100 && r.top<innerHeight+100) a.style.setProperty('--s', ((r.bottom-innerHeight)/innerHeight).toFixed(3)); });
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(drift); } }, { passive:true });
/* a tile flies from where it was tapped into its place in the code */
function fly(from, to, text) {
  if (CALM || !to) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), c = document.createElement('b');
  c.className = 'flying'; c.textContent = text; c.style.cssText = `left:${a.left}px;top:${a.top}px`; document.body.append(c); to.style.opacity = 0;
  c.animate([{ transform:'none' }, { transform:`translate(${(b.left-a.left)*.5}px,${(b.top-a.top)*.5-34}px) scale(1.06)`, offset:.5 }, { transform:`translate(${b.left-a.left}px,${b.top-a.top}px)` }], { duration:300, easing:'cubic-bezier(.3,.7,.3,1)' }).onfinish = () => { c.remove(); to.style.opacity = ''; to.classList.add('land'); };
}
/* rings that open from a right answer */
function burst(el) {
  if (CALM || !el) return; const r = el.getBoundingClientRect();
  for (let k=0;k<2;k++) { const d = document.createElement('i'); d.className = 'burst'; d.style.cssText = `left:${r.right-34}px;top:${r.top+r.height/2}px`; document.body.append(d);
    d.animate([{ transform:'translate(-50%,-50%) scale(.2)', opacity:.9 }, { transform:`translate(-50%,-50%) scale(${3+k*2.5})`, opacity:0 }], { duration:650+k*200, easing:'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => d.remove(); }
}
/* the highlight that slides between menu items */
function movePill() { const n = document.getElementById('nav'), a = n.querySelector('[aria-current]'), p = n.querySelector('.pill'); if (a && p) p.style.cssText = `width:${a.offsetWidth}px;height:${a.offsetHeight}px;transform:translate(${a.offsetLeft}px,${a.offsetTop}px)`; }
const navSize = new ResizeObserver(movePill); navSize.observe(document.getElementById('nav'));
