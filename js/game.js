{
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const shuffle = a => { a=[...a]; for (let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
const KEYWORDS = 'public|private|protected|static|final|class|interface|record|extends|implements|return|new|void|throws|int|long|double|boolean|var|package|import|if|else|for|while|switch|case|try|catch|throw|def|from|in|not|and|or|None|True|False|const|let|function|async|await|export|require|SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|JOIN|ON|GROUP|BY|ORDER|LIMIT|PRIMARY|KEY|REFERENCES|NOT|NULL|AS|AND|OR|HAVING|COUNT|SUM|AVG|INTEGER|TEXT|REAL|DEFAULT|LEFT|DISTINCT|DESC|ASC';
const paint = code => code.replace(new RegExp(`(//[^\\n]*|(?<=^|\\n|\\s)#[^\\n]*|(?<=^|\\n|\\s)--\\s[^\\n]*)|("[^"\\n]*")|(@\\w+)|\\b(${KEYWORDS})\\b|([&<>])`,'g'),
  (m,c,s,a,k) => c?`<span class="c">${esc(c)}</span>`:s?`<span class="s">${esc(s)}</span>`:a?`<span class="a">${a}</span>`:k?`<span class="k">${k}</span>`:esc(m));

/* ---------- saving: Spring backend when it is there, browser storage always ---------- */
const FRESH = { xp:0, coins:0, stars:{}, boss:{}, miss:[], labs:{}, course:{}, os:'', track:'', themes:['auto','meadow'], theme:'auto', look:0, lang:'', streak:0, day:'', sound:true, welcomed:0, hist:{}, badges:{}, bestCombo:0, reviews:0, skipRead:false };
let S = { ...FRESH }, server = false, timer;
const KEY = 'beanstalk-quest';
const saveServer = () => { if (server) fetch('api/save', { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ xp:S.xp, state:JSON.stringify(S) }) }).catch(()=>{}); };
function save() { checkBadges(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} clearTimeout(timer); timer = setTimeout(saveServer, 300); hud(); }
async function load() {
  let mine = null, theirs = null;
  try { mine = JSON.parse(localStorage.getItem(KEY)); } catch {}
  try {
    const r = await fetch('api/save'), j = (r.headers.get('content-type')||'').includes('json') ? await r.json() : null;
    // Our API answers 200 with a save, or a 404 problem document that has a status field.
    if (j && (r.ok ? 'state' in j : j.status === 404 && 'detail' in j)) { server = true; if (r.ok) theirs = JSON.parse(j.state); }
  } catch {}
  const best = [mine, theirs].filter(Boolean).sort((a,b) => (b.xp||0)-(a.xp||0))[0];
  S = { ...FRESH, ...best };
  if ((S.look|0) < 2) { if (!S.themes.includes('meadow')) S.themes.push('meadow'); S.theme='meadow'; }
  if ((S.look|0) < 3) { if (!S.themes.includes('auto')) S.themes.unshift('auto'); if (S.theme==='meadow') S.theme='auto'; }
  S.look = 3;
  if (S.xp || Object.keys(S.course).length) S.welcomed = 1;
  if (!THEMES[S.theme]) S.theme = 'meadow';
  setLang(S.lang || ((navigator.language||'').startsWith('fr') ? 'fr' : 'en'));
  setTrack(S.track || 'spring');
}
const localDay = (off=0) => { const d=new Date(); d.setDate(d.getDate()+off); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
function gain(n) {
  const before = rank(); S.xp += n; S.hist ||= {}; const d = localDay(); S.hist[d] = (S.hist[d]|0) + n;
  const keep = Object.keys(S.hist).slice(-21); S.hist = Object.fromEntries(keep.map(k=>[k,S.hist[k]]));
  if (rank() > before) queue.push({ level: rank() });
}
function playedToday() { const t=localDay(); if (S.day!==t) { S.streak = S.day===localDay(-1) ? S.streak+1 : 1; S.day=t; } }

/* ---------- sound ---------- */
let ac;
function beep(notes, type='sine', gap=.09) {
  if (!S.sound) return;
  try {
    ac ||= new (window.AudioContext||window.webkitAudioContext)();
    if (ac.state==='suspended') ac.resume();
    notes.forEach((f,i) => { const o=ac.createOscillator(), g=ac.createGain(), t=ac.currentTime+i*gap; o.type=type; o.frequency.value=f; g.gain.setValueAtTime(.13,t); g.gain.exponentialRampToValueAtTime(.001,t+.2); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+.22); });
  } catch {}
}
const sfx = { ok:c=>beep([523,659,784].map(f=>f*(1+Math.min(c,8)*.06))), no:()=>beep([220,165],'triangle',.12), tap:()=>beep([440]), win:()=>beep([523,659,784,1047,784,1047,1319]), hit:()=>beep([180,320,640],'triangle',.05) };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function confetti(n=70) {
  if (calm) return;
  const a=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#8ddf6b', colors=[a,'#fff',a,'#9a9a9e','#dcdcde'];
  for (let i=0;i<n;i++) { const b=document.createElement('i'); b.className='bit'; b.style.cssText=`left:50%;top:42%;background:${colors[i%5]}`; document.body.append(b);
    const x=(Math.random()-.5)*innerWidth*.9, y=-Math.random()*300;
    b.animate([{transform:'none'},{transform:`translate(${x*.7}px,${y}px) rotate(300deg)`,offset:.35,easing:'ease-in'},{transform:`translate(${x}px,${innerHeight*.7}px) rotate(900deg)`}],{duration:1500+Math.random()*900,easing:'ease-out'}).onfinish=()=>b.remove(); }
}
let toastT; function toast(m) { const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),2600); }

/* ---------- progress rules ---------- */

const key = (w,l) => `${WORLDS[w].id}-${l}`;
const rank = () => 1 + Math.floor(Math.sqrt(S.xp/60));

let shown = {};
function hud() {
  const grew = k => { const up = k in shown && S[k]>shown[k]; shown[k]=S[k]; return up ? 'up' : ''; };
  const th = S.theme==='auto' ? TRACK.palette : { ...THEMES[S.theme], tint:null }, root=document.documentElement.style;
  root.setProperty('--acc',th.c); root.setProperty('--acc-ink',th.ink); root.setProperty('--tint', th.tint || '#0b0b0c');
  if (hud.tint !== th.tint) { hud.tint = th.tint; tintSky(th.tint); }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', th.tint ? hexMix('#0b0b0c', th.tint, .12) : '#0b0b0c'); root.setProperty('--empty',JSON.stringify(t('First step goes here')));
  $('#stats').innerHTML = `<span class="rank">${t('Level {0}',rank())}</span><span class="${grew('streak')}" title="${t('Days in a row')}">${ICON.day}${S.streak}</span><span class="${grew('coins')}" title="${t('Coins')}">${ICON.coin}${S.coins}</span><button id="lang" lang="${LANG==='fr'?'en':'fr'}" aria-label="${LANG==='fr'?'Switch to English':'Passer en français'}">${LANG==='fr'?'EN':'FR'}</button><button id="snd" aria-label="${t(S.sound?'Sound on':'Sound off')}">${ICON.sound(S.sound)}</button>`;
  $('#lang').onclick = () => { S.lang = LANG==='fr'?'en':'fr'; setLang(S.lang); const y=scrollY; save(); route(); scrollTo(0,y); };
  [['#home','Home'],['#path','Path'],['#cards','Cards'],['#missions','Missions'],['#profile','Profile']].forEach(([h,x]) => $(`#nav a[href="${h}"]`).innerHTML = `${ico(NAV_ICONS[h])}<span>${t(x)}</span>`); movePill();
  $('#nav a[href="#missions"]').hidden = !LABS.length;
  $('#track').innerHTML = `${ico(TRACK.icon)}<span>${esc(TRACK.name)}</span>${ico('chevron','car')}`; $('#track').setAttribute('aria-label', t('Track: {0}. Change track', TRACK.name));
  $('#nav').setAttribute('aria-label',t('Main')); $('#play').setAttribute('aria-label',t('Level'));
  $('#snd').onclick = () => { S.sound=!S.sound; save(); };
}

/* ---------- the map ---------- */
// Tracks have 6 to 8 areas; spread them over the same sky, from valley to space.
const sk = i => WORLDS.length<2 ? 0 : Math.round(i*7/(WORLDS.length-1));
const missHere = () => S.miss.filter(id => WORLDS.some(w => id.startsWith(w.id+'-')));
/* ---------- one learning path: chapters and levels in one line ---------- */
// Each section is [chapter index or null for a bonus area, 'w,l w,l wb', illustration when it has no levels].
const PATHS = {
  spring: [[0,'','web'],[1,'0,0 0,1 0,2 0b'],[2,'2,0'],[3,'2,1'],[4,'','web'],[5,'2,2 2b'],[6,'1,0 1,1 1,2 1b'],[7,'3,0 3,1 3,2 3b'],[8,'5,0 5,1 5,2 5b'],[9,'','data'],[null,'4,0 4,1 4,2 4b'],[10,'7,0 7,1'],[11,'7,2 7b'],[null,'6,0 6,1 6,2 6b']],
  java: [[0,'0,0 0,1 0,2 0b'],[1,'1,0 1,1 1,2 1b'],[2,'2,0 2,1 2,2 2b'],[3,'3,0 3,1'],[4,'3,2 3b'],[5,'4,0 4,1'],[6,'4,2 4b'],[7,'5,0 5,1'],[8,'5,2 5b'],[9,'','collections'],[10,'','ship']],
  python: [[0,'0,0 0,1 0,2 0b'],[1,'1,0 1,1 1,2 1b'],[2,'2,0 2,1 2,2 2b'],[3,'3,0 3,1'],[4,'4,0 4,1'],[5,'4,2 4b'],[6,'5,0'],[7,'3,2 3b'],[8,'5,1'],[9,'5,2 5b'],[10,'','shield']],
};
const WORLD_ART = { spring:['layers','beans','web','data','config','shield','security','ship'], java:['start','values','flow','objects','collections','files'], python:['start','values','flow','objects','collections','files'] };
function sections() {
  return (PATHS[TRACK.id] || []).map(([ch, items, art]) => {
    const nodes = []; if (ch!==null) nodes.push({ t:'ch', i:ch });
    items.split(' ').filter(Boolean).forEach(x => { const [w,l] = x.split(','); nodes.push(l===undefined ? { t:'boss', w:parseInt(w) } : { t:'lv', w:+w, l:+l }); });
    const first = nodes.find(n=>n.t!=='ch');
    return { ch, nodes, art: art || WORLD_ART[TRACK.id]?.[first.w] || 'layers', w: first ? first.w : null };
  });
}
const flat = () => sections().flatMap((s,si) => s.nodes.map(n => ({ ...n, si })));
const isDone = n => n.t==='ch' ? !!S.course[COURSE[n.i].id] : n.t==='lv' ? S.stars[key(n.w,n.l)]>0 : !!S.boss[WORLDS[n.w].id];
function isOpen(n, all=flat()) {
  if (n.t==='ch') return true;
  const k = all.findIndex(x => x.t===n.t && x.i===n.i && x.w===n.w && x.l===n.l), before = all.slice(0,k).filter(x=>x.t!=='ch');
  const prev = before[before.length-1];
  if (!prev || isDone(prev)) return true;
  if (n.t==='lv') return !!S.boss[WORLDS[n.w].id];
  const prevBoss = before.filter(x=>x.t==='boss').pop();
  return !prevBoss || isDone(prevBoss);
}
const nextNode = () => { const all = flat(); return all.find(n => !isDone(n) && !(n.t==='ch' && S.skipRead)) || all.find(n => !isDone(n)) || null; };
const nodeName = n => n.t==='ch' ? say(COURSE[n.i].title) : n.t==='lv' ? WORLDS[n.w].levels[n.l].name : WORLDS[n.w].boss;
const nodeKind = n => n.t==='ch' ? t('Chapter {0}', n.i+1) : n.t==='lv' ? t('Level · {0}', WORLDS[n.w].name) : t('Challenge');
function openNode(n, from) {
  if (n.t==='ch') { hero(from); location.hash = 'course-'+(n.i+1); }
  else n.t==='lv' ? play('level',n.w,n.l) : play('boss',n.w);
}
let heroPending=false;
function hero(el) { heroPending=!!el; $$('[style*=view-transition-name]').forEach(e=>e.style.viewTransitionName=''); if (el) el.style.viewTransitionName='hero'; }
const secTitle = s => s.ch!==null ? say(COURSE[s.ch].title) : WORLDS[s.w].name;
const secGoal = s => s.ch!==null ? say(COURSE[s.ch].goal) : WORLDS[s.w].sub;

/* ---------- the app you build ---------- */
const project = () => PROJECTS[TRACK.id];
function featState() {
  const P = project(); let next = -1;
  const f = P.features.map(([ch, name], k) => { const done = !!S.course[COURSE[ch]?.id]; if (!done && next<0) next = k; return { ch, name:pick(name), done }; });
  if (next>=0) f[next].next = true;
  return f;
}
function showcase(cls='') {
  const P = project(), f = featState(), got = f.filter(x=>x.done).length;
  return `<section class="showcase ${cls}"><div class="sc-text"><span class="eyebrow">${t(got===f.length?'You built it':'What you will build')}</span><h2>${esc(P.name)}</h2><p>${esc(pick(P.pitch))}</p>
    <ul class="feats">${f.map(x=>`<li class="${x.done?'done':x.next?'nxt':''}"><a href="#course-${x.ch+1}">${x.done?ICON.done:x.next?ico('arrow'):'<i></i>'}<span>${esc(x.name)}</span><small>${t('Chapter {0}',x.ch+1)}</small></a></li>`).join('')}</ul>
    <div class="meter"><i style="width:${got/f.length*100}%"></i></div><small class="count">${t('{0} of {1} features built',got,f.length)}</small></div>
    ${terminal()}</section>`;
}
const terminal = () => { const P = project(); return `<div class="term" data-p="${TRACK.id}" aria-label="${t('Demo of the finished app')}"><div class="term-bar"><i></i><i></i><i></i><span>${esc(P.file)}</span></div><div class="term-body" role="log"></div><div class="term-steps">${[...new Set(P.demo.map(d=>pick(d.say)))].map((x,i)=>`<button aria-pressed="${!i}">${esc(x)}</button>`).join('')}</div></div>`; };
function showFinal() {
  const el = document.createElement('div'); el.id='final'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true');
  el.innerHTML = `<div class="final-card">${showcase()}<button class="x" aria-label="${t('Close')}">${ICON.close}</button></div>`;
  document.body.append(el); document.body.style.overflow='hidden'; $$('.term',el).forEach(playDemo); alive(el);
  const close = () => { el.classList.add('out'); document.body.style.overflow=''; setTimeout(()=>el.remove(), calm?0:260); removeEventListener('keydown', esc_); };
  const esc_ = e => { if (e.key==='Escape') close(); };
  addEventListener('keydown', esc_); $('.x',el).onclick = close; el.onclick = e => { if (e.target===el || e.target.closest('.feats a')) close(); }; $('.x',el).focus();
}

function path() {
  const secs = sections(), all = flat(), nx = nextNode(), here = nx ? nx.si : secs.length-1;
  const band = (s, si) => {
    const g = sk(Math.round(si*(WORLDS.length-1)/Math.max(secs.length-1,1))), got = s.nodes.filter(isDone).length;
    const row = n => {
      const d = isDone(n), o = isOpen(n, all), now = nx && n.t===nx.t && n.i===nx.i && n.w===nx.w && n.l===nx.l;
      const st = n.t==='lv' && d ? S.stars[key(n.w,n.l)] : 0;
      const pin = n.t==='boss' ? emblem(n.w) : n.t==='ch' ? (d ? ICON.done : ico('book')) : d ? ICON.done : o ? ICON.play : ICON.lock;
      const note = n.t==='ch' ? t(d?'Read':'Read and try it yourself') : n.t==='boss' ? t(d?'Challenge beaten':o&&!now?'Challenge. Beat it to skip ahead':'Challenge') : t('Practice');
      return `<button class="stop ${n.t} ${d?'done':o?'':'lock'} ${now?'now':''}" data-n='${JSON.stringify({t:n.t,i:n.i,w:n.w,l:n.l})}' aria-label="${esc(nodeName(n))}, ${d?t('done'):t(o?'open':'locked')}"><span class="pin">${pin}</span><span><b>${txt(nodeName(n))}</b><small>${note}</small></span>${st?`<span class="trio">${[1,2,3].map(i=>ICON.star(i<=st)).join('')}</span>`:'<span></span>'}</button>`;
    };
    return `<section class="area sec" id="sec-${si}" style="background:linear-gradient(${SKY[g+1]},${mix(SKY[g],SKY[g+1],35)});--p:${SKY[g]}">${g>5?starfield():''}${si===secs.length-1?'<i class="comet"></i>':''}${mountains(g)}<div class="mist"></div>
      <div class="in"><div class="intro-col">${illus(s.art, got===s.nodes.length?'won':'')}<span class="eyebrow">${s.ch!==null?t('Chapter {0}',s.ch+1):t('Bonus area')}</span><h2>${txt(secTitle(s))}</h2><p class="sub">${txt(secGoal(s))}</p><div class="meter"><i style="width:${got/s.nodes.length*100}%"></i></div><div class="count">${t('{0} of {1} done',got,s.nodes.length)}</div></div>
      <div class="route draw">${s.nodes.map(row).reverse().join('')}</div></div></section>`;
  };
  $('#view').innerHTML = `<h1 class="sr">${t('Your path')}</h1><section class="peak-top" style="background:linear-gradient(${SKY[9]||SKY[8]},${SKY[8]})">${starfield()}<div class="in1">${showcase('draw')}</div></section>${secs.map(band).reverse().join('')}
    <div class="next">${nx ? `<div><b>${txt(nodeName(nx))}</b><span>${esc(nodeKind(nx))}</span></div>` : `<div><b>${t('Summit reached')}</b><span>${t(missHere().length?'A few weak spots left':'Replay anything you like')}</span></div>`}
      ${missHere().length?`<button class="btn alt" id="fix">${t('Review {0}',Math.min(missHere().length,8))}</button>`:''}${nx?`<button class="btn" id="go">${t(S.xp||Object.keys(S.course).length?'Continue':'Start')}${ico('arrow')}</button>`:''}</div>`;
  $$('.stop').forEach(b => b.onclick = () => {
    const n = JSON.parse(b.dataset.n);
    if (b.classList.contains('lock')) { sfx.no(); return toast(t(n.t==='boss'?'Beat the challenge below first':'Finish the step below first')); }
    openNode(n, $('b', b));
  });
  if ($('#go')) $('#go').onclick = () => openNode(nx, $(`.stop.now b`));
  if ($('#fix')) $('#fix').onclick = () => play('review',0);
  scrollTo(0, $('#sec-'+here).offsetTop-60);
}

/* ---------- home ---------- */
const GOAL = 50;
const dayXp = off => (S.hist||{})[localDay(off)]|0;
function ring(frac, inner, size=120) {
  const r = size/2-8, c = 2*Math.PI*r;
  return `<div class="ring" style="--s:${size}px"><svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}"/><circle class="on" cx="${size/2}" cy="${size/2}" r="${r}" stroke-dasharray="${c}" style="--off:${c*(1-Math.min(frac,1))};--c:${c}"/></svg><div>${inner}</div></div>`;
}
function week() {
  const names = LANG==='fr' ? ['D','L','M','M','J','V','S'] : ['S','M','T','W','T','F','S'];
  return `<div class="week">${[-6,-5,-4,-3,-2,-1,0].map(o => { const d=new Date(); d.setDate(d.getDate()+o); const x=dayXp(o); return `<span class="${x?'did':''} ${o?'':'today'}" title="${x} XP"><i>${x?ICON.done:''}</i><small>${names[d.getDay()]}</small></span>`; }).join('')}</div>`;
}
function greeting() { const h = new Date().getHours(); return t(h<5?'Up late? Good.':h<12?'Good morning':h<18?'Good afternoon':'Good evening'); }
const minutes = n => n.t==='ch' ? Math.max(5, Math.round(COURSE[n.i].blocks.length*.9)) : n.t==='lv' ? Math.max(2, Math.round(WORLDS[n.w].levels[n.l].steps.length*.35)) : 4;
function mountainFor() {
  const secs = sections(), nx = nextNode(), here = nx ? nx.si : secs.length-1;
  const stops = secs.map(s => ({ name: esc(secTitle(s)), done: s.nodes.every(isDone) }));
  return mountainScene({ stops, here, done: nx ? here/Math.max(secs.length-1,1) : 1, app: esc(project().name), label: t('Your mountain: {0} of {1} sections done', stops.filter(x=>x.done).length, stops.length) });
}
function upNext() {
  const all = flat(), nx = nextNode(); if (!nx) return '';
  const k = all.findIndex(n => n.t===nx.t && n.i===nx.i && n.w===nx.w && n.l===nx.l);
  const list = [nx, ...all.slice(k+1).filter(n => !isDone(n) && !(n.t==='ch' && S.skipRead))].slice(0,3);
  return `<section class="draw upnext"><h2 class="h">${t('Up next')}</h2><ol>${list.map((n,i) => `<li><button class="un ${i?'':'now'}" data-n='${JSON.stringify({t:n.t,i:n.i,w:n.w,l:n.l})}' ${i&&!isOpen(n,all)?'data-lock="1"':''}>
    <span class="un-i">${n.t==='boss'?ico('target'):n.t==='ch'?ico('book'):ico('puzzle')}</span><span class="un-t"><b>${txt(nodeName(n))}</b><small>${esc(nodeKind(n))}</small></span><span class="un-m">${t('{0} min',minutes(n))}</span>${i?'':`<span class="un-go">${ico('arrow')}</span>`}</button></li>`).join('')}</ol></section>`;
}
function home() {
  const nx = nextNode(), today = dayXp(0), miss = missHere().length;
  const got = Object.entries(S.badges||{}).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([id])=>BADGES.find(b=>b.id===id)).filter(Boolean);
  const [d,n] = trackProgress(TRACK);
  $('#view').innerHTML = `<div class="page home">
    <div class="home-top">
      <div class="hero-text draw">
        <h1>${greeting()}</h1><p class="lead">${t(S.xp?'Pick up where you left off.':'Your first lesson takes about ten minutes.')}</p>
        <section class="hero-card tilt">${nx?`<span class="eyebrow">${esc(nodeKind(nx))} · ${t('{0} min',minutes(nx))}</span><h2 class="hc-title">${txt(nodeName(nx))}</h2><p>${txt(nx.t==='ch'?say(COURSE[nx.i].goal):nx.t==='boss'?WORLDS[nx.w].taunt:WORLDS[nx.w].sub)}</p>
          <button class="btn big glowy" id="go">${ico(nx.t==='ch'?'book':'play','lead')}${t(S.xp||Object.keys(S.course).length?'Continue':'Start')}</button>`
          :`<span class="eyebrow">${esc(TRACK.name)}</span><h2>${t('You finished this track')}</h2><p>${t('Try another track, or replay anything on your path.')}</p><a class="btn big" href="#path">${t('Open the path')}</a>`}
          <div class="meter"><i style="width:${d/n*100}%"></i></div><small class="count">${t('{0} of {1} steps on this track',d,n)}</small></section>
        <button class="see" id="see">${ico('play')}<span>${t('See the app you will build: {0}',project().name)}</span></button>
      </div>
      <div class="hero-art">${mountainFor()}</div>
    </div>
    ${upNext()}
    <div class="tiles-row">
      <section class="tile draw">${ring(today/GOAL, `<b data-count="${today}">${today}</b><small>/ ${GOAL} XP</small>`)}<div><h3>${t('Daily goal')}</h3><p>${t(today>=GOAL?'Done for today. Anything more is a bonus.':'One level is about 40 XP.')}</p></div></section>
      <section class="tile draw"><div class="streak">${ICON.day}<b data-count="${S.streak}">${S.streak}</b></div><div><h3>${t(S.streak===1?'{0} day in a row':'{0} days in a row',S.streak)}</h3>${week()}</div></section>
      ${miss?`<section class="tile draw rev"><div class="streak">${ico('checks')}<b>${miss}</b></div><div><h3>${t('Review')}</h3><p>${t('{0} questions you missed. A quick review fixes them.',miss)}</p><button class="btn alt" id="fix">${t('Review {0}',Math.min(miss,8))}</button></div></section>`:''}
    </div>
    <section class="draw"><h2 class="h">${t('Tracks')}</h2>${trackRow()}</section>
    <section class="draw"><h2 class="h">${t('Badges')} <a href="#profile">${t('See all {0}',BADGES.length)}</a></h2>${got.length?`<div class="badges mini">${got.map(badgeHTML).join('')}</div>`:`<p class="muted">${t('Finish your first level to earn a badge.')}</p>`}</section>
  </div>`;
  if ($('#go')) $('#go').onclick = () => openNode(nx, $('.hc-title'));
  $('#see').onclick = showFinal;
  if ($('#fix')) $('#fix').onclick = () => play('review',0);
  $$('.un').forEach(b => b.onclick = () => { if (b.dataset.lock) { sfx.no(); return toast(t('Finish the step before it first')); } openNode(JSON.parse(b.dataset.n), $('b',b)); });
  wireMountain($('.hero-art'), k => { const nx2 = nextNode(); if (nx2 && k===nx2.si) return openNode(nx2, $('.hc-title')); location.hash='path'; setTimeout(()=>{ const el=$('#sec-'+k); if (el) scrollTo({top:el.offsetTop-60,behavior:calm?'auto':'smooth'}); }, 60); });
  if (!S.toured) setTimeout(tour, calm?50:900);
}

/* ---------- guided tour ---------- */
function tour(force) {
  if ($('#spot') || $('#welcome') || $('#cele') || G || location.hash.replace('#','')!=='home' && location.hash) return;
  const vis = sel => { const e = $(sel); return e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden' ? e : null; };
  const steps = [
    ['#go', 'Start here', 'Continue always opens the next step: a chapter to read, a level to practise, or a challenge.'],
    ['.mtn', 'Your mountain', 'Each stop is a part of your path. The marker shows where you are. The app you build waits at the top.'],
    ['.upnext', 'What comes after', 'The next few steps and about how long each one takes.'],
    ['#nav a[href="#path"]', 'The whole path', 'Every chapter, level and challenge in order. Open anything you have unlocked.'],
    ['#track', 'Switch tracks', 'Learn another language any time. Your progress is kept for each one.'],
    ['#nav a[href="#profile"]', 'Your progress', 'Badges, your week, themes and settings.'],
  ].filter(([sel]) => vis(sel));
  if (!steps.length) return;
  let k = 0; const spot = document.createElement('div'), tip = document.createElement('div');
  spot.id='spot'; tip.id='tip'; tip.setAttribute('role','dialog'); tip.setAttribute('aria-live','polite'); document.body.append(spot, tip);
  const end = () => { S.toured=1; save(); setTimeout(celebrate, 400); spot.classList.add('out'); tip.classList.add('out'); setTimeout(()=>{ spot.remove(); tip.remove(); }, calm?0:250); removeEventListener('resize', place); removeEventListener('keydown', key); };
  const place = () => {
    const el = vis(steps[k][0]); if (!el) return;
    const r = el.getBoundingClientRect(), pad = 8;
    Object.assign(spot.style, { left:r.left-pad+'px', top:r.top-pad+'px', width:r.width+pad*2+'px', height:r.height+pad*2+'px' });
    const tw = Math.min(340, innerWidth-24), below = r.bottom + 16 + 190 < innerHeight;
    tip.style.width = tw+'px'; tip.style.left = Math.max(12, Math.min(innerWidth-tw-12, r.left + r.width/2 - tw/2))+'px';
    tip.style.top = below ? r.bottom+16+'px' : ''; tip.style.bottom = below ? '' : innerHeight-r.top+16+'px'; tip.dataset.side = below ? 'below' : 'above';
  };
  const draw = () => {
    const [sel,h,p] = steps[k], el = vis(sel);
    el.scrollIntoView({ block: el.getBoundingClientRect().height > innerHeight*.6 ? 'start' : 'center', behavior:'instant' });
    tip.innerHTML = `<small>${k+1} / ${steps.length}</small><h3>${t(h)}</h3><p>${t(p)}</p><div><button class="link skip">${t('Skip the tour')}</button><button class="btn nexttip">${t(k===steps.length-1?'Got it':'Next')}</button></div>`;
    tip.classList.remove('pop'); void tip.offsetWidth; tip.classList.add('pop');
    $('.skip',tip).onclick = end; $('.nexttip',tip).onclick = () => { if (++k>=steps.length) end(); else draw(); }; $('.nexttip',tip).focus({preventScroll:true});
    place();
  };
  const key = e => { if (e.key==='Escape') end(); };
  addEventListener('resize', place); addEventListener('keydown', key); addEventListener('hashchange', end, { once:true }); spot.onclick = end;
  draw();
}

/* ---------- badges and level-up ---------- */
function counts() {
  const st = Object.values(S.stars), c = { levels: st.filter(x=>x>0).length, perfect: st.filter(x=>x>=3).length, chapters: Object.keys(S.course).length, bosses: Object.keys(S.boss).length, courses:0, summits:0, tracks:0 };
  TRACKS.forEach(tr => { const lv = trackLevels(tr);
    if (tr.course.every(ch=>S.course[ch.id])) c.courses++;
    if (lv.every(w=>S.boss[w.id])) c.summits++;
    if (lv.some(w=>Object.keys(S.stars).some(k=>k.startsWith(w.id+'-')))) c.tracks++; });
  return c;
}
const queue = [];
function checkBadges() {
  S.badges ||= {}; const c = counts();
  BADGES.forEach(b => { if (!S.badges[b.id] && b.test(S,c)) { S.badges[b.id] = Date.now(); queue.push({ badge:b }); } });
}
const badgeHTML = b => { const on = S.badges?.[b.id]; return `<div class="badge ${on?'on':''}" title="${esc(pick(b.desc))}"><span class="medal">${ico(b.icon)}</span><b>${esc(pick(b.name))}</b><small>${esc(pick(b.desc))}</small></div>`; };
function celebrate() {
  if (G || $('#cele') || $('#welcome') || $('#spot') || !queue.length) return;
  const q = queue.shift(), lvl = q.level;
  const el = document.createElement('div'); el.id='cele'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true');
  el.innerHTML = `<div class="cele-card"><div class="rays"></div>${lvl?`<div class="lvl"><small>${t('Level')}</small><b>${lvl}</b></div>`:`<span class="medal big">${ico(q.badge.icon)}</span>`}
    <span class="eyebrow">${t(lvl?'Level up':'New badge')}</span><h2>${lvl?t('You reached level {0}',lvl):esc(pick(q.badge.name))}</h2><p>${lvl?t('Next level at {0} XP.',60*lvl*lvl):esc(pick(q.badge.desc))}</p><button class="btn">${t('Nice')}</button></div>`;
  document.body.append(el); sfx.win(); confetti(60); vibe(true);
  const close = () => { el.classList.add('out'); setTimeout(()=>{ el.remove(); celebrate(); if (!queue.length && !S.toured) setTimeout(tour, 300); }, calm?0:260); };
  $('.btn',el).onclick = close; el.onclick = e => { if (e.target===el) close(); }; $('.btn',el).focus();
}
const vibe = ok => { if (S.sound) navigator.vibrate?.(ok?18:[40,50,40]); };

/* ---------- profile ---------- */
function profile() {
  const r = rank(), lo = 60*(r-1)**2, hi = 60*r*r, c = counts(), earned = Object.keys(S.badges||{}).length;
  const days = [-6,-5,-4,-3,-2,-1,0].map(o=>dayXp(o)), top = Math.max(GOAL, ...days);
  const names = LANG==='fr' ? ['D','L','M','M','J','V','S'] : ['S','M','T','W','T','F','S'];
  $('#view').innerHTML = `<div class="page profile">
    <section class="me draw">${ring((S.xp-lo)/(hi-lo), `<small>${t('Level')}</small><b>${r}</b>`, 150)}<div><h1>${t('Your progress')}</h1><p>${t('{0} XP. {1} more to reach level {2}.', S.xp, hi-S.xp, r+1)}</p>
      <div class="nums"><span><b data-count="${S.streak}">${S.streak}</b>${t('day streak')}</span><span><b data-count="${c.levels}">${c.levels}</b>${t('levels')}</span><span><b data-count="${c.chapters}">${c.chapters}</b>${t('chapters')}</span><span><b data-count="${S.coins}">${S.coins}</b>${t('coins')}</span></div></div></section>
    <section class="draw"><h2 class="h">${t('This week')}</h2><div class="bars">${days.map((x,i)=>{ const d=new Date(); d.setDate(d.getDate()+i-6); return `<div><i style="--h:${x/top}" class="${x>=GOAL?'met':''}"><em>${x}</em></i><small>${names[d.getDay()]}</small></div>`; }).join('')}<span class="goal-line" style="--g:${GOAL/top}"></span></div></section>
    <section class="draw"><h2 class="h">${t('Badges')} <span class="muted">${earned} / ${BADGES.length}</span></h2><div class="badges">${BADGES.map(badgeHTML).join('')}</div></section>
    <section class="draw"><h2 class="h">${t('Themes')}</h2><p class="muted">${t('Spend your {0} coins on a new accent color.',S.coins)}</p><div id="themes-box"></div></section>
    <section class="draw settings"><h2 class="h">${t('Settings')}</h2>
      <button class="set" id="s-snd">${ico(S.sound?'chat':'cross')}<span><b>${t('Sound and vibration')}</b><small>${t(S.sound?'On':'Off')}</small></span></button>
      <button class="set" id="s-lang">${ico('globe')}<span><b>${t('Language')}</b><small>${LANG==='fr'?'Français':'English'}</small></span></button>
      <button class="set" id="s-read">${ico('book')}<span><b>${t('Continue skips reading')}</b><small>${t(S.skipRead?'On: Continue goes to practice':'Off: Continue includes chapters')}</small></span></button>
      <button class="set" id="s-tour">${ico('target')}<span><b>${t('Show the tour again')}</b><small>${t('A quick guide to the home page')}</small></span></button>
      <button class="set" id="s-wel">${ico('rocket')}<span><b>${t('Show the welcome again')}</b><small>${t('Choose language, track and level')}</small></span></button></section>
  </div>`;
  themesInto($('#themes-box'));
  $('#s-snd').onclick = () => { S.sound=!S.sound; save(); refresh(); };
  $('#s-lang').onclick = () => { S.lang = LANG==='fr'?'en':'fr'; setLang(S.lang); save(); refresh(); };
  $('#s-read').onclick = () => { S.skipRead=!S.skipRead; save(); refresh(); };
  $('#s-wel').onclick = () => welcome();
  $('#s-tour').onclick = () => { S.toured=0; save(); location.hash='home'; };
}
const refresh = () => { const y=scrollY; route(true); scrollTo(0,y); };

/* ---------- welcome ---------- */
function welcome() {
  let step = 0; const el = document.createElement('div'); el.id='welcome'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); document.body.append(el); document.body.style.overflow='hidden';
  const dots = () => `<div class="dots">${[0,1,2].map(i=>`<i class="${i===step?'on':i<step?'past':''}"></i>`).join('')}</div>`;
  const draw = () => {
    const pages = [
      () => `${illus('climb','big')}<h1>Beanstalk</h1><p>${t('Learn to code by building real tools. Short lessons, then practice that feels like a game.')}</p><div class="choices two">${[['en','English','Hello'],['fr','Français','Bonjour']].map(([c,n,h])=>`<button class="choice ${LANG===c?'on':''}" data-lang="${c}"><b>${h}</b><small>${n}</small></button>`).join('')}</div>`,
      () => `<h1>${t('What do you want to learn?')}</h1><p>${t('You can switch any time. Your progress is kept for each track.')}</p><div class="choices">${TRACKS.map(tr=>`<button class="choice trk2 ${tr===TRACK?'on':''}" data-t="${tr.id}" style="--c:${tr.palette.c}">${ico(tr.icon)}<b>${esc(tr.name)}</b><small>${esc(pick(tr.tagline))}</small></button>`).join('')}</div>`,
      () => `<h1>${t('How much {0} do you know?',TRACK.name)}</h1><p>${t('This only decides where you start.')}</p><div class="choices">${[['new','idea','I am new to this','Start with chapter 1. Everything is explained.'],['some','book','I know the basics','Continue goes straight to practice. Chapters stay open.'],['pro','target','I know it well','Try the first challenge and skip ahead.']].map(([k,i,a,b])=>`<button class="choice" data-lv="${k}">${ico(i)}<b>${t(a)}</b><small>${t(b)}</small></button>`).join('')}</div>`,
    ];
    el.innerHTML = `<div class="wel-card s${step}">${dots()}<div class="wel-body">${pages[step]()}</div>${step?`<button class="link back">${t('Back')}</button>`:''}</div>`;
    $('.back',el)?.addEventListener('click', () => { step--; draw(); });
    $$('[data-lang]',el).forEach(b => b.onclick = () => { S.lang=b.dataset.lang; setLang(S.lang); hud(); sfx.tap(); step=1; draw(); });
    $$('[data-t]',el).forEach(b => { b.onmouseenter = b.onfocus = () => { setTrack(b.dataset.t); hud(); };
      b.onclick = () => { S.track=b.dataset.t; setTrack(S.track); hud(); sfx.tap(); step=2; draw(); }; });
    if (step===1) el.querySelector('.choices').onmouseleave = () => { setTrack(S.track||'spring'); hud(); };
    $$('[data-lv]',el).forEach(b => b.onclick = () => {
      const k = b.dataset.lv; S.welcomed=1; S.skipRead = k!=='new'; save(); sfx.ok(2);
      el.classList.add('out'); document.body.style.overflow='';
      setTimeout(() => { el.remove(); if (k==='new') location.hash='course-1'; else { history.replaceState(null,'','#home'); route(true); if (k==='pro') play('boss',0); } }, calm?0:300);
    });
    ($('.choice.on',el)||$('.choice',el))?.focus();
  };
  draw();
}

/* ---------- cards, missions, themes ---------- */
function cards() {
  $('#view').innerHTML = `<div class="page"><h1>${t('Cheat sheet')}</h1><p>${t('Beat a challenge to unlock its section. Keep this page open while you code.')}</p>${WORLDS.map((w,i) => { const open=S.boss[w.id];
    return `<section class="group draw ${open?'':'shut'}"><div><h2>${ico(AREA_ICONS[i])}${esc(w.name)}</h2>${open?'':`<small>${esc(t('Unlock by beating {0}',w.boss))}</small>`}</div><dl>${CARDS.filter(c=>c[0]===i).map(([,title,d])=>`<div><dt>${esc(title)}</dt><dd>${open?esc(d):t('Locked')}</dd></div>`).join('')}</dl></section>`; }).join('')}<section class="words draw"><h2>${t('Words you will meet')}</h2><dl>${WORDS.map(([w,d])=>`<div><dt>${esc(w)}</dt><dd>${esc(say(d))}</dd></div>`).join('')}</dl></section></div>`;
}
async function call(method, path, body) {
  const r = await fetch(path, { method, headers: body?{'Content-Type':'application/json'}:{}, body: body?JSON.stringify(body):undefined });
  return { status:r.status, text:await r.text() };
}
function missions() {
  $('#view').innerHTML = `<div class="page"><h1>${t('Missions')}</h1><p>${t('Write real Spring Boot code inside this project. Stop the app, start it again, and the game calls your endpoint to check it.')}</p>
    ${server?'':`<div class="note">${t('Missions need the version installed on your computer, because they check your own running code. You can still read them here.')}</div>`}
    ${LABS.map((m,i)=>`<section class="lab draw"><h2>${ico(S.labs[m.id]?'tick':'terminal')}${esc(m.name)}</h2><p>${txt(m.goal)}</p><div class="row"><button class="btn" data-i="${i}" ${server?'':'disabled'}>${t(S.labs[m.id]?'Check again':'Check my code')}</button><span>${t(S.labs[m.id]?'Completed':'Worth 60 XP and 30 coins')}</span></div>
    <details><summary>${t('Give me a hint')}</summary><p>${txt(m.hint)}</p></details><details><summary>${t('Show the solution')}</summary><pre tabindex="0">${paint(m.code)}</pre></details></section>`).join('')}</div>`;
  $$('.lab .btn').forEach(b => b.onclick = async () => {
    const m = LABS[b.dataset.i]; b.disabled = true; let ok=false;
    try { ok = await m.check(call); } catch {}
    b.disabled = false;
    if (!ok) { sfx.no(); return toast(t('Not there yet. Did you restart the app after saving?')); }
    if (!S.labs[m.id]) { S.labs[m.id]=1; gain(60); S.coins+=30; playedToday(); }
    save(); sfx.win(); confetti(); const y=scrollY; missions(); scrollTo(0,y); toast(t('It works. That was your own code!'));
  });
}
function themesInto(box) {
  box.innerHTML = `<div class="swatches">${Object.entries(THEMES).map(([id,th0],i) => { const own=S.themes.includes(id), on=S.theme===id, th = id==='auto' ? { ...th0, c:TRACK.palette.c } : th0;
    return `<button class="swatch ${on?'on':''}" data-id="${id}" aria-pressed="${on}" style="--c:${th.c};background:linear-gradient(${SKY[i+2]},${SKY[i+1]})">${mountains(i+1)}<b>${t(th.name)}</b><span>${on?t('In use'):id==='auto'?t('Changes with the track'):own?t('Use this theme'):t('{0} coins',th.cost)}</span><u></u></button>`; }).join('')}</div>`;
  $$('.swatch',box).forEach(b => b.onclick = () => {
    const id=b.dataset.id, th=THEMES[id];
    if (!S.themes.includes(id)) { if (S.coins<th.cost) { sfx.no(); return toast(t('You need {0} more coins',th.cost-S.coins)); } S.coins-=th.cost; S.themes.push(id); }
    S.theme=id; sfx.ok(0); save(); themesInto(box);
  });
}

/* ---------- the course ---------- */
const say = p => typeof p==='string' ? p : spaced(p[LANG==='fr'?1:0]);
const osName = () => S.os || (/win/i.test(navigator.platform||navigator.userAgent) ? 'win' : 'mac');
const nextChapter = () => COURSE.findIndex(c => !S.course[c.id]);
function buildStrip(i) {
  const f = featState(), got = f.filter(x=>x.done).length;
  return `<div class="strip draw"><div class="dots2">${f.map(x=>`<i class="${x.done?'on':x.ch===i?'here':''}" title="${esc(x.name)}"></i>`).join('')}</div><span>${t('Building {0}: {1} of {2} features',project().name,got,f.length)}</span><button class="btn alt open-final">${ico('play','lead')}${t('See the finished app')}</button></div>`;
}
function adds(i) {
  const nf = project().features.filter(([ch])=>ch===i);
  return nf.length ? `<aside class="adds draw">${ico('box')}<div><b>${t('This chapter adds to {0}',project().name)}</b><p>${nf.map(([,n])=>esc(pick(n))).join(' · ')}</p></div></aside>` : '';
}
const BLOCKS = {
  p: x => `<p>${txt(say(x))}</p>`,
  h: x => `<h2>${txt(say(x))}</h2>`,
  scene: x => sceneHTML(x, say),
  warn: x => `<aside class="warn draw"><b>${ico('alert')}${t('Common problem')}</b><p>${txt(say(x))}</p></aside>`,
  list: x => `<ul>${x.map(i=>`<li>${txt(say(i))}</li>`).join('')}</ul>`,
  flow: x => `<div class="flow" style="--n:${x.length}">${x.map(([a,b],k)=>`<div style="--k:${k}"><b>${esc(say(a))}</b><span>${esc(say(b))}</span></div>`).join('')}</div>`,
  code: x => `<figure class="read"><figcaption><span>${esc(say(x.file))}</span>${TRACK.id==='python'&&canRun(x.code,say(x.file))?`<button class="try" aria-expanded="false">${ico('play')}${t('Try it here')}</button>`:''}<button class="copy" data-copy="${esc(x.code)}">${ico('copy')}${t('Copy')}</button></figcaption><div><pre tabindex="0">${x.code.split('\n').map(l=>`<span class="ln">${paint(l)||' '}</span>`).join('')}</pre><div class="notes">${x.notes.length>1?`<small>${t('Tap an explanation to see its line.')}</small>`:''}${x.notes.map(([m,d])=>`<button data-m="${esc(m)}">${esc(say(d))}</button>`).join('')}</div></div>${TRACK.id==='python'&&canRun(x.code,say(x.file))?runnerHTML(x.code):''}</figure>`,
  run: x => `<figure class="run"><figcaption><button data-os="mac">Mac</button><button data-os="win">Windows PowerShell</button><button class="copy">${ico('copy')}${t('Copy')}</button></figcaption><pre data-for="mac" tabindex="0">${esc(x.mac)}</pre><pre data-for="win" tabindex="0">${esc(x.win)}</pre><div class="out draw"><b>${t('You should see')}</b><samp>${esc(x.out)}</samp></div></figure>`,
  ask: x => `<section class="quiz"><h2>${t('Check yourself')}</h2><p>${txt(say(x.q))}</p><div class="opts">${shuffle(x.o).map(o=>`<button class="opt" data-ok="${+(o===x.o[0])}">${txt(say(o))}</button>`).join('')}</div><p class="why" role="status" data-w="${esc(say(x.w))}"></p></section>`,
};
function chapter(i) {
  const c = COURSE[i], last = i===COURSE.length-1, mins = minutes({t:'ch',i});
  $('#view').innerHTML = `<div class="readbar" aria-hidden="true"><i></i></div><article class="page lesson"><nav class="crumb"><a href="#path">${ico('chevron')}${t('Your path')}</a><span>${t('Chapter {0} of {1}',i+1,COURSE.length)}</span><span class="rt">${ico('book')}${t('{0} min',mins)}</span></nav><div class="title-row draw">${ico(CHAPTER_ICONS[i])}<h1 class="hero-t">${txt(say(c.title))}</h1></div><p class="goal">${txt(say(c.goal))}</p>
    ${i===0 ? showcase('draw first') : buildStrip(i)}
    ${c.blocks.map(([k,x])=>BLOCKS[k](x)).join('')}
    ${i>1?`<p class="help">${t('Stuck? Compare your code with the finished project in the {0} folder on GitHub.',TRACK.example)}</p>`:''}
    ${adds(i)}<div class="acts end-acts"><button class="btn" id="fin">${t(last?'Finish the course':'Done, back to my path')}${ico('arrow')}</button></div>${i?`<p><a href="#course-${i}">${t('Previous chapter')}</a></p>`:''}</article>`;
  $$('.read').forEach(f => {
    const lines=$$('.ln',f), notes=$$('.notes button',f);
    const show = (b, move) => { notes.forEach(n=>n.classList.toggle('on',n===b)); let first=null; lines.forEach(l=>{ const hit=!first && l.textContent.includes(b.dataset.m); l.classList.toggle('hit',hit); if (hit) first ||= l; });
      if (move && first) { const pre=$('pre',f), a=first.getBoundingClientRect(), p=pre.getBoundingClientRect(); if (a.top<p.top||a.bottom>p.bottom) pre.scrollTop += a.top-p.top-p.height/2; if (p.top<70||a.top>innerHeight) scrollBy({top:a.top-180,behavior:calm?'auto':'smooth'}); } };
    notes.forEach(b => b.onclick = () => show(b,true)); if (notes[0]) show(notes[0]);
  });
  const os = o => $$('.run').forEach(r => { $$('[data-os]',r).forEach(b=>b.setAttribute('aria-pressed',b.dataset.os===o)); $$('pre',r).forEach(p=>p.hidden=p.dataset.for!==o); });
  os(osName()); $$('.run [data-os]').forEach(b => b.onclick = () => { S.os=b.dataset.os; os(S.os); save(); });
  $$('.copy').forEach(b => b.onclick = async () => { const text = b.dataset.copy ?? $('pre:not([hidden])',b.closest('figure')).textContent; try { await navigator.clipboard.writeText(text); toast(t('Copied')); } catch { toast(t('Select the text to copy it')); } });
  $$('.quiz .opt').forEach(b => b.onclick = () => { const q=b.closest('.quiz'), w=$('.why',q), ok=!!+b.dataset.ok; b.classList.add(ok?'good-a':'bad-a'); b.disabled=true; b.insertAdjacentHTML('beforeend',ico(ok?'tick':'cross','mark')); if (ok) burst(b);
    if (ok) { $$('.opt',q).forEach(o=>o.disabled=true); w.innerHTML=txt(w.dataset.w); sfx.ok(0); } else { w.textContent=t('Not that one. Try again.'); sfx.no(); } });
  $$('.read').forEach(f => { if ($('.try',f)) wireRunner(f); });
  $$('.open-final').forEach(b => b.onclick = showFinal);
  readingAids();
  $('#fin').onclick = () => {
    if (!S.course[c.id]) { S.course[c.id]=1; gain(40); S.coins+=10; playedToday(); const nf=project().features.filter(([ch])=>ch===i); toast(nf.length?t('New in {0}: {1}',project().name,pick(nf[0][1])):t('Chapter done. +40 XP')); }
    save(); if (last) { confetti(90); sfx.win(); toast(t('Course finished. You built a complete project!')); } else sfx.ok(1);
    location.hash='path';
  };
}
/* Reading progress, and an outline of the chapter that follows your scroll. */
let readObs = null;
function readingAids() {
  const art = $('.lesson'), bar = $('.readbar i'), heads = $$('.lesson > h2');
  heads.forEach((h,k) => h.id = 'part-'+k);
  if (heads.length >= 2) {
    art.classList.add('has-outline');
    art.insertAdjacentHTML('beforeend', `<nav class="outline" aria-label="${t('In this chapter')}"><b>${t('In this chapter')}</b><ol>${heads.map((h,k)=>`<li><a href="#part-${k}" data-k="${k}">${esc(h.textContent)}</a></li>`).join('')}<li><a href="#fin" data-k="end">${t('Finish')}</a></li></ol></nav>`);
    $$('.outline a').forEach(a => a.onclick = e => { e.preventDefault(); const el = a.dataset.k==='end' ? $('#fin') : heads[a.dataset.k]; scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: calm?'auto':'smooth' }); });
  }
  const onScroll = () => {
    if (!bar.isConnected) return removeEventListener('scroll', onScroll);
    const max = art.offsetTop + art.offsetHeight - innerHeight; bar.style.transform = `scaleX(${Math.max(0, Math.min(1, scrollY / Math.max(max,1)))})`;
    let cur = -1; heads.forEach((h,k) => { if (h.getBoundingClientRect().top < innerHeight*.35) cur = k; });
    const atEnd = $('#fin').getBoundingClientRect().top < innerHeight*.8;
    $$('.outline a').forEach(a => { const on = atEnd ? a.dataset.k==='end' : +a.dataset.k===cur; a.classList.toggle('on', on); a.classList.toggle('past', !atEnd && a.dataset.k!=='end' && +a.dataset.k<cur || atEnd && a.dataset.k!=='end'); });
  };
  addEventListener('scroll', onScroll, { passive:true }); onScroll();
}

/* ---------- choosing a track ---------- */
function trackProgress(tr) { const lv = trackLevels(tr), total = lv.reduce((a,w)=>a+w.n+1,0); const done = lv.reduce((a,w)=>a+(S.boss[w.id]?1:0)+Array.from({length:w.n},(_,l)=>S.stars[w.id+'-'+l]?1:0).reduce((x,y)=>x+y,0),0); return [done,total]; }
function trackRow() {
  return `<div class="tracks" role="group" aria-label="${t('Choose a track')}">${TRACKS.map(tr => { const [d,n]=trackProgress(tr); return `<button class="trk ${tr===TRACK?'on':''}" data-track="${tr.id}" aria-pressed="${tr===TRACK}">${ico(tr.icon)}<b>${esc(tr.name)}</b><small>${t('{0} of {1}',d,n)}</small></button>`; }).join('')}</div>`;
}
function switchTrack(id) {
  if (id===TRACK.id) return;
  S.track = id; setTrack(id); save(); sfx.ok(0);
  const from = ($('#track')||document.body).getBoundingClientRect();
  if (!calm) {
    const w = document.createElement('div'); w.className='wipe'; w.style.setProperty('--wc', TRACK.palette.c); w.style.setProperty('--wi', TRACK.palette.ink); w.style.setProperty('--x', from.left+from.width/2+'px'); w.style.setProperty('--y', from.top+from.height/2+'px');
    w.innerHTML = `<div class="wipe-in">${ico(TRACK.icon)}<b>${esc(TRACK.name)}</b><small>${esc(pick(TRACK.tagline))}</small></div>`;
    document.body.append(w); setTimeout(() => { route(); scrollTo(0,0); }, 420); setTimeout(() => w.classList.add('out'), 900); setTimeout(() => w.remove(), 1500);
  } else { route(); scrollTo(0,0); }
  toast(t('Track: {0}', TRACK.name));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-track]'); if (b) { closeTracks(); switchTrack(b.dataset.track); return; }
  const menu = $('#tracks-menu');
  if (e.target.closest('#track')) {
    if (!menu.hidden) return closeTracks();
    menu.innerHTML = TRACKS.map(tr => { const [d,n]=trackProgress(tr); return `<button role="menuitemradio" aria-checked="${tr===TRACK}" data-track="${tr.id}">${ico(tr.icon)}<span><b>${esc(tr.name)}</b><small>${esc(pick(tr.tagline))}</small></span><em>${t('{0} of {1}',d,n)}</em></button>`; }).join('');
    menu.hidden = false; $('#track').setAttribute('aria-expanded','true'); menu.querySelector('[aria-checked=true]')?.focus();
  } else if (!e.target.closest('#tracks-menu')) closeTracks();
});
addEventListener('keydown', e => { if (e.key==='Escape' && !$('#tracks-menu').hidden) { closeTracks(); $('#track').focus(); } });
function closeTracks() { $('#tracks-menu').hidden = true; $('#track').setAttribute('aria-expanded','false'); }

const VIEWS = { home, path, cards, missions, profile };
const ALIAS = { climb:'path', course:'path', themes:'profile' };
let lastView = '';
function route(quiet) {
  const h = location.hash.slice(1), ch = h.match(/^course-(\d+)$/), n = ch && COURSE[ch[1]-1] ? +ch[1]-1 : -1;
  let v = n>=0 ? 'chapter' : VIEWS[ALIAS[h]||h] ? (ALIAS[h]||h) : 'home';
  if (v==='missions' && !LABS.length) v = 'home';
  const render = () => {
    document.body.className = 'v-'+v;
    $$('#nav a').forEach(a => a.hash==='#'+(v==='chapter'?'path':v) ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
    if (v!=='path') scrollTo(0,0);
    hud(); n>=0 ? chapter(n) : VIEWS[v]();
    if (n>=0 && heroPending) $('.hero-t').style.viewTransitionName='hero'; heroPending=false;
    movePill(); alive(); $$('#view .term').forEach(playDemo);
  };
  const same = quiet || lastView===v+n; lastView = v+n;
  if (!same && !calm && document.startViewTransition && S.welcomed) {
    const vt = document.startViewTransition(render);
    vt.ready.catch(()=>{}); vt.finished.catch(()=>{}).then(() => { $$('.hero-t').forEach(e=>e.style.viewTransitionName=''); celebrate(); });
  } else { render(); if (!same) { const view=$('#view'); view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); } celebrate(); }
}

/* ---------- playing ---------- */
let G = null;
const allQuestions = w => WORLDS[w].levels.flatMap((lv,l) => lv.steps.map((s,i)=>({ s, id:`${key(w,l)}-${i}` })).filter(q=>q.s.t!=='learn'));
function play(mode, w, l) {
  let queue;
  if (mode==='level') queue = WORLDS[w].levels[l].steps.map((s,i)=>({ s, id:`${key(w,l)}-${i}` }));
  else if (mode==='boss') queue = shuffle(allQuestions(w));
  else { const all = WORLDS.flatMap((_,i)=>allQuestions(i)); queue = shuffle(all.filter(q=>S.miss.includes(q.id))).slice(0,8); if (!queue.length) return; }
  G = { mode, w, l, queue, i:0, hinted:false, hearts:3, combo:0, best:0, wrong:0, xp:0, hp:6, total:queue.length, right:0, busy:false };
  const p=$('#play'); p.hidden=false; p.style.setProperty('--w', SKY[sk(w)]); p.style.setProperty('--w2', SKY[sk(w)+1]); document.body.style.overflow='hidden';
  if (!calm) p.animate([{clipPath:`circle(0 at ${tapAt.x}px ${tapAt.y}px)`},{clipPath:`circle(150vmax at ${tapAt.x}px ${tapAt.y}px)`}],{duration:520,easing:'cubic-bezier(.6,0,.2,1)'});
  mode==='boss' ? intro() : step();
}
let tapAt = { x:innerWidth/2, y:innerHeight/2 };
addEventListener('pointerdown', e => tapAt = { x:e.clientX, y:e.clientY }, true);
function quit() { cancelAnimationFrame(G?.raf); G=null; $('#play').hidden=true; document.body.style.overflow=''; route(); }
const combo = () => G.combo>=2 ? `<span class="combo" aria-label="${t('{0} in a row!',G.combo)}">${ico('flame')}${G.combo}</span>` : '';
const lives = () => `<div class="lives" role="img" aria-label="${t('{0} lives left',G.hearts)}">${[0,1,2].map(i=>ICON.life(i<G.hearts)).join('')}</div>`;
const topBar = () => `${mountains(sk(G.w))}<div class="top"><button class="x" aria-label="${t('Leave level')}">${ICON.close}</button>${G.mode==='boss'?'<div style="flex:1"></div>':`<div class="bar prog" role="progressbar" aria-label="${t('Progress')}" aria-valuenow="${G.right}" aria-valuemax="${G.total}"><i style="width:${100*G.right/G.total}%"></i></div>`}${combo()}${lives()}</div>`;
function intro() {
  const W=WORLDS[G.w];
  $('#play').innerHTML = `${topBar()}<div class="stage"><div class="sheet end">${emblem(G.w)}<h2>${esc(W.boss)}</h2><p>${esc(W.taunt)}</p><p>${t('Six correct answers win. Three lives, 45 seconds per question.')}</p></div></div><div class="foot"><div><span>${esc(t('Questions come from {0}',W.name))}</span><button class="btn main">${t('Begin')}</button></div></div>`;
  $('.x').onclick=quit; $('.main').onclick=step; $('.main').focus({preventScroll:true});
}
const arena = wide => `<div class="arena ${wide?'w':''}">${emblem(G.w,G.hp,'foe')}<div><strong>${esc(WORLDS[G.w].boss)}</strong><div class="bar clock"><i></i></div></div></div>`;

function step() {
  cancelAnimationFrame(G.raf);
  if (G.i>=G.queue.length) { if (G.mode!=='boss') return finish(true); G.queue=shuffle(G.queue); G.i=0; }
  const { s } = G.queue[G.i]; G.busy=false; G.hinted=false; G.hint=null;
  const learn = s.t==='learn';
  $('#play').innerHTML = `${topBar()}<div class="stage">${G.mode==='boss'?arena(!!s.code):''}<div class="sheet"></div></div><div class="foot"><div><span></span>${!learn&&G.mode!=='boss'?`<button class="btn alt hint">${ico('idea','lead')}${t('Hint')}</button>`:''}<button class="btn main" ${learn?'':'disabled'}>${t(learn?'Got it':s.t==='req'?'Send request':'Check')}</button></div></div>`;
  $('.x').onclick=quit;
  const box=$('.sheet'), main=$('.main');
  const wide = !!s.code; box.classList.toggle('wide', wide);
  if (learn) {
    box.innerHTML = `<div class="idea"><span class="kind">${ico('idea')}${t('New idea')}</span><h2>${txt(s.h)}</h2><p>${txt(s.p)}</p>${s.scene?sceneHTML(s.scene,say,true):''}</div>${s.code?`<pre tabindex="0">${paint(s.code)}</pre>`:s.scene?'':`<div class="idea-art">${illus(WORLD_ART[TRACK.id]?.[G.w]||'layers','big')}</div>`}`;
    if (!s.code && !s.scene) box.classList.add('wide');
    main.onclick = () => { sfx.tap(); G.right++; G.i++; step(); }; main.focus({preventScroll:true}); alive($('#play'));
    return;
  }
  const KIND = { pick:['target','Quiz'], fill:['puzzle','Fill in the code'], order:['layers','Put in order'], match:['link','Match the pairs'], bug:['bug','Find the bug'], req:['send','Build the request'] }[s.t];
  const HOW = { pick:'Choose one answer.', fill:'Tap the tiles to fill the gaps in order. Tap a filled gap to empty it.', order:'Tap the lines in the order they run. Tap a placed line to take it back.', match:'Tap an item on the left, then its partner on the right.', bug:'Tap the line with the mistake.', req:'Pick a method and a path, then send the request.' }[s.t];
  box.innerHTML = `<div><span class="kind">${ico(KIND[0])}${t(KIND[1])}</span><h2>${txt(s.q)}</h2><p class="how">${ico('idea')}${t(HOW)}</p>${wide&&s.t!=='bug'?`<pre>${paint(s.code)}</pre>`:''}</div><div class="side"></div>`;
  const side = wide ? $('.side',box) : box;
  if (!wide) $('.side',box).remove();
  if (s.t==='pick'||s.t==='bug'||s.t==='match') main.hidden = true;
  $('.foot span').textContent = t({ pick:'Choose one', bug:'Tap one line', match:'Tap two that belong together', fill:'Tap a tile to place it', order:'Tap them in order, first to last', req:'Choose a method and a path' }[s.t]);
  KINDS[s.t](s, box, main, side);
  if ($('.hint')) $('.hint').onclick = () => { if (G.busy||!G.hint) return; G.hint(); G.hinted=true; $('.hint').disabled=true; $('.hint').title=t('Half XP for this question'); sfx.tap(); toast(t('Hint used: half XP for this one')); };
  if (G.mode==='boss') {
    const t0=performance.now(), me=G, bar=$('.clock i');
    const tick = () => { if (G!==me||G.busy) return; const left=1-(performance.now()-t0)/45000; if (left<=0) return answer(false,t('Time ran out.')); bar.style.width=left*100+'%'; G.raf=requestAnimationFrame(tick); };
    tick();
  }
}

const KINDS = {
  pick(s, box, main, side) {
    side.insertAdjacentHTML('beforeend', `<div class="opts">${shuffle(s.o).map(o=>`<button class="opt" data-ok="${+(o===s.o[0])}">${txt(o)}</button>`).join('')}</div>`);
    G.reveal = () => $$('.opt',box).forEach(b=>{ b.disabled=true; if (+b.dataset.ok) b.classList.add('good-a'); });
    $$('.opt',box).forEach(b => b.onclick = () => { const ok=!!+b.dataset.ok; if (!ok) b.classList.add('bad-a'); answer(ok); });
    G.hint = () => shuffle($$('.opt[data-ok="0"]',box)).slice(0, Math.max(1,$$('.opt',box).length-2)).forEach(b=>{ b.disabled=true; b.classList.add('gone'); });
  },
  bug(s, box, main, side) {
    side.insertAdjacentHTML('beforeend', `<div class="lines">${s.code.map((c,i)=>`<button data-i="${i}" ${c.trim()?'':'disabled'}>${paint(c)||' '}</button>`).join('')}</div>`);
    G.reveal = () => $$('.lines button',box).forEach(b=>{ b.disabled=true; if (+b.dataset.i===s.b) b.classList.add('good-a'); });
    $$('.lines button',box).forEach(b => b.onclick = () => { const ok=+b.dataset.i===s.b; if (!ok) b.classList.add('bad-a'); answer(ok); });
    G.hint = () => { const wrong = shuffle($$('.lines button:not(:disabled)',box).filter(b=>+b.dataset.i!==s.b)); wrong.slice(0,Math.ceil(wrong.length/2)).forEach(b=>{ b.disabled=true; b.classList.add('gone'); }); };
  },
  fill(s, box, main, side) {
    let n=0; const html = paint(s.code).replace(/§/g, () => `<button class="slot" data-n="${n++}" aria-label="${t('Blank {0}',n)}"></button>`);
    const tiles = shuffle([...s.a, ...s.x]), put = Array(s.a.length).fill(-1);
    $('pre',box).innerHTML = html;
    side.insertAdjacentHTML('beforeend', `<div class="tiles">${tiles.map((t,i)=>`<button class="opt" data-i="${i}">${esc(t)}</button>`).join('')}</div>`);
    const draw = () => { $$('.slot',box).forEach((b,i)=>{ b.textContent = put[i]<0?'':tiles[put[i]]; b.classList.toggle('full',put[i]>=0); });
      $$('.tiles .opt',box).forEach((b,i)=>{ b.disabled=put.includes(i); b.classList.toggle('used',put.includes(i)); }); main.disabled=put.includes(-1); };
    $$('.tiles .opt',box).forEach((b,i)=> b.onclick=()=>{ const k=put.indexOf(-1); if (k<0||G.busy) return; put[k]=i; sfx.tap(); draw(); fly(b,$$('.slot',box)[k],tiles[i]); });
    $$('.slot',box).forEach((b,i)=> b.onclick=()=>{ if (!G.busy) { put[i]=-1; draw(); } });
    G.reveal = () => { $$('.slot',box).forEach((b,i)=>{ const ok=tiles[put[i]]===s.a[i]; b.classList.add('full',ok?'good-a':'bad-a'); b.disabled=true; if (!ok) b.textContent=s.a[i]; }); $$('.tiles .opt',box).forEach(b=>b.disabled=true); };
    main.onclick = () => answer(put.every((p,i)=>tiles[p]===s.a[i]));
    G.hint = () => { put.forEach((p,i)=>{ if (p>=0 && tiles[p]!==s.a[i]) put[i]=-1; }); const k=put.findIndex((p,i)=>p<0); if (k<0) return; const ti=tiles.findIndex((x,i)=>x===s.a[k]&&!put.includes(i)); put[k]=ti; draw(); $$('.slot',box)[k].classList.add('hinted'); };
  },
  order(s, box, main) {
    let left=shuffle(s.a.map((_,i)=>i)), done=[]; if (left.every((v,i)=>v===i)) left.reverse();
    box.insertAdjacentHTML('beforeend','<div class="done-list"></div><div class="opts"></div>');
    const draw = () => { $('.done-list',box).innerHTML=done.map(i=>`<button class="opt sel" data-i="${i}">${txt(s.a[i])}</button>`).join(''); $('.opts',box).innerHTML=left.map(i=>`<button class="opt" data-i="${i}">${txt(s.a[i])}</button>`).join(''); main.disabled=left.length>0; };
    box.addEventListener('click', e => { const b=e.target.closest('.opt'); if (!b||G.busy) return; const i=+b.dataset.i; sfx.tap();
      if (done.includes(i)) { done=done.filter(x=>x!==i); left.push(i); } else { left=left.filter(x=>x!==i); done.push(i); } draw(); });
    G.reveal = () => { $('.opts',box).innerHTML=''; $('.done-list',box).innerHTML=s.a.map((a,i)=>`<button disabled class="opt ${done[i]===i?'good-a':'bad-a'}">${txt(a)}</button>`).join(''); };
    draw(); main.onclick = () => answer(done.every((v,i)=>v===i));
    G.hint = () => { let k=0; while (done[k]===k) k++; left.push(...done.splice(k)); left=left.filter(x=>x!==k); done.push(k); draw(); $$('.done-list .opt',box)[k]?.classList.add('hinted'); };
  },
  match(s, box) {
    let pick=null, ok=0, slips=0;
    const col = (side,k) => `<div class="opts">${shuffle(s.a.map((_,i)=>i)).map(i=>`<button class="opt" data-s="${side}" data-i="${i}">${txt(s.a[i][k])}</button>`).join('')}</div>`;
    box.insertAdjacentHTML('beforeend', `<div class="two">${col('l',0)}${col('r',1)}</div>`);
    G.reveal = () => $$('.opt',box).forEach(b=>b.disabled=true);
    $$('.opt',box).forEach(b => b.onclick = () => {
      if (!pick || pick.dataset.s===b.dataset.s) { pick?.classList.remove('sel'); pick = pick===b?null:b; pick?.classList.add('sel'); sfx.tap(); return; }
      const a=pick; pick=null; a.classList.remove('sel');
      if (a.dataset.i===b.dataset.i) { [a,b].forEach(x=>{ x.disabled=true; x.classList.add('good-a'); }); sfx.tap(); if (++ok===s.a.length) answer(true); }
      else { [a,b].forEach(x=>{ x.classList.add('bad-a','shake'); setTimeout(()=>x.classList.remove('bad-a','shake'),450); }); sfx.no();
        if (++slips>=3) answer(false, t('Three wrong pairs. {0}',s.a.map(p=>`${p[0]}: ${p[1]}`).join('. ')+'.')); }
    });
    G.hint = () => { const a=$$('.opt[data-s=l]:not(:disabled)',box)[0]; if (!a) return; const b=$(`.opt[data-s=r][data-i="${a.dataset.i}"]`,box); pick?.classList.remove('sel'); pick=null; a.click(); b.click(); };
  },
  req(s, box, main, side) {
    const got={};
    const row = (k,list) => `<div class="tiles" data-k="${k}">${shuffle(list).map(v=>`<button class="opt" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`;
    side.insertAdjacentHTML('beforeend', `<div class="wire"><b>${t('Method')}</b>${row('m',s.mo)}<b>${t('Path')}</b>${row('p',s.po)}</div><div class="reply" hidden></div>`);
    $$('.tiles .opt',box).forEach(b=> b.onclick=()=>{ if (G.busy) return; const r=b.parentNode; $$('.opt',r).forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); got[r.dataset.k]=b.dataset.v; sfx.tap(); main.disabled=!(got.m&&got.p); });
    G.reveal = ok => { $$('.opt',box).forEach(b=>{ b.disabled=true; const v=b.dataset.v; if (v===s.m||v===s.p) b.classList.add('good-a'); else if (b.classList.contains('sel')) b.classList.add('bad-a'); });
      const r=$('.reply',box); r.hidden=false; r.classList.toggle('err',!ok); r.textContent = ok?s.res:!got.p?t('No request sent'):got.p===s.p?'405 Method Not Allowed':t('That request does not reach this method'); };
    main.onclick = () => answer(got.m===s.m && got.p===s.p);
    G.hint = () => $(`.tiles[data-k=m] .opt[data-v="${s.m}"]`,box)?.click();
  },
};

// The closest "new idea" card before a question, in the same level.
function ideaFor(id) {
  const m = id.match(/^(.*)-(\d+)-(\d+)$/); if (!m) return null;
  const W = WORLDS.find(w=>w.id===m[1]), steps = W?.levels[+m[2]]?.steps; if (!steps) return null;
  for (let i=+m[3]; i>=0; i--) if (steps[i].t==='learn') return steps[i];
  return steps.find(x=>x.t==='learn') || null;
}
const CHEERS = ['Right.','Exactly.','Correct.','Solid.','Spot on.'];
function answer(ok, why) {
  if (!G||G.busy) return; G.busy=true; cancelAnimationFrame(G.raf); $('.sheet').classList.add('settled');
  const { s, id } = G.queue[G.i]; G.reveal(ok);
  if (s.t!=='match') $$('.sheet .good-a.opt, .sheet .bad-a.opt').forEach(b => b.insertAdjacentHTML('beforeend', ico(b.classList.contains('good-a')?'tick':'cross','mark')));
  if (ok) {
    burst($('.sheet .good-a')); G.combo++; $('.combo')?.remove(); if (G.combo>=2) $('.lives').insertAdjacentHTML('beforebegin', combo()); G.best=Math.max(G.best,G.combo); G.right++; G.xp += (10 + Math.min(G.combo-1,5)*2) >> (G.hinted?1:0); sfx.ok(G.combo); vibe(true); if (G.combo>(S.bestCombo|0)) S.bestCombo=G.combo;
    if (G.mode==='review') S.miss=S.miss.filter(m=>m!==id);
    if (G.mode==='boss') { G.hp--; sfx.hit(); $('.foe').classList.add('hit'); $$('.foe .seg')[G.hp].classList.add('gone'); }
  } else {
    G.combo=0; G.wrong++; sfx.no(); vibe(false); if (!S.miss.includes(id)) S.miss.push(id);
    if (G.mode!=='review') G.hearts--;
    $('.lives').outerHTML = lives(); $('.combo')?.remove(); $('.sheet').classList.add('shake');
    if (G.mode!=='boss') G.queue.push(G.queue[G.i]);
  }
  if (G.mode==='boss' || !ok) save();
  const f=$('.foot'), dead=G.hearts<=0, won=G.mode==='boss'&&G.hp<=0;
  f.className='foot '+(ok?'ok':'no');
  f.innerHTML = `<div aria-live="polite"><div><b class="head">${ico(ok?'tick':'cross')}${ok?(G.combo>=3?t('{0} in a row!',G.combo):t(CHEERS[Math.random()*5|0])):t('Not quite')}</b><p>${txt(why||s.w||(ok?t('All pairs matched.'):''))}</p></div>${!ok&&ideaFor(id)?`<button class="btn alt why-btn">${ico('idea','lead')}${t('Review the idea')}</button>`:''}<button class="btn main">${t('Continue')}${ico('arrow')}</button></div>`;
  if ($('.why-btn')) $('.why-btn').onclick = () => { const x=ideaFor(id); $('.why-btn').remove(); $('.sheet').insertAdjacentHTML('beforeend', `<aside class="explain"><span class="kind">${ico('idea')}${t('The idea behind it')}</span><h3>${txt(x.h)}</h3><p>${txt(x.p)}</p>${x.scene?sceneHTML(x.scene,say,true):''}${x.code?`<pre>${paint(x.code)}</pre>`:''}</aside>`); alive($('#play')); $('.explain').scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'}); };
  $('.prog i')?.style.setProperty('width',100*G.right/G.total+'%');
  $('.main').onclick = () => { if (dead) return finish(false); if (won) return finish(true); G.i++; step(); };
  $('.main').focus({preventScroll:true});
}

function finish(won) {
  const { mode, w, l } = G, W=WORLDS[w], stars = G.wrong===0?3:G.wrong===1?2:1;
  let coins=0, title, line, first=false;
  if (won) {
    if (mode==='level') { const k=key(w,l); first=!S.stars[k]; coins=first?10+stars*5:3; S.stars[k]=Math.max(S.stars[k]||0,stars); title=t('Level complete'); line=t(stars===3?'No mistakes at all.':'Play again without mistakes for three stars.'); }
    else if (mode==='boss') { first=!S.boss[W.id]; coins=first?50:10; S.boss[W.id]=1; title=t('{0} beaten',W.boss); line=!first?t('Still got it.'):w===WORLDS.length-1?t(LABS.length?'You reached the summit. Now try the missions with real code.':'You reached the summit. Now build the project in the course.'):t('Cheat sheet section unlocked. {0} is open.',WORLDS[w+1].name); }
    else { coins=8; title=t('Review complete'); line=missHere().length?t('{0} still to review.',missHere().length):t('Nothing left to review.'); }
    gain(G.xp); S.coins+=coins; if (mode==='review') S.reviews=(S.reviews|0)+1; playedToday(); save(); sfx.win(); confetti(mode==='boss'?90:36);
  } else { title=t('Not this time'); line=t('The questions you missed are saved. Practice them with Review on your home page.'); }
  $('#play').innerHTML = `${mountains(sk(w))}<div></div><div class="stage"><div class="sheet end">${mode==='boss'?emblem(w,won?0:G.hp):won?SUMMIT:''}
    ${won&&mode==='level'?`<div class="trio" role="img" aria-label="${t('{0} of 3 stars',stars)}">${[1,2,3].map(i=>ICON.star(i<=stars)).join('')}</div>`:''}
    <h2>${esc(title)}</h2><p>${esc(line)}</p>${won?`<div class="gain"><span><b data-pre="+" data-count="${G.xp}">+${G.xp}</b>XP</span><span><b data-pre="+" data-count="${coins}">+${coins}</b>${t('coins')}</span><span><b data-count="${G.best}">${G.best}</b>${t('best streak')}</span></div>`:''}
    <div class="acts"><button class="btn main">${t(won?'Keep climbing':'Try again')}</button>${won?'':`<button class="btn alt back">${t('Back to my path')}</button>`}</div></div></div><div></div>`;
  alive($('#play'));
  $('.main').onclick = () => won ? quit() : play(mode,w,l);
  if ($('.back')) $('.back').onclick=quit;
  $('.main').focus({preventScroll:true});
}

addEventListener('keydown', e => {
  if (!G) return;
  if (e.key==='Escape') return quit();
  if (/^[1-9]$/.test(e.key)) $$('#play .opt:not(:disabled), #play .lines button:not(:disabled)')[e.key-1]?.click();
});
addEventListener('hashchange', () => { if (G) quit(); else route(); });
history.scrollRestoration='manual';
/* press ripple on buttons, and a gentle 3D tilt on cards marked .tilt */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn,.choice,.stop,.un,.trk'); if (!b || calm || b.disabled) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height)*2, i = document.createElement('i');
  i.className = 'ripple'; Object.assign(i.style, { width:d+'px', height:d+'px', left:e.clientX-r.left-d/2+'px', top:e.clientY-r.top-d/2+'px' });
  if (getComputedStyle(b).position==='static') b.style.position='relative';
  b.append(i); setTimeout(() => i.remove(), 650);
});
document.addEventListener('pointermove', e => {
  if (calm || e.pointerType!=='mouse') return;
  const c = e.target.closest?.('.tilt'); $$('.tilt.tilting').forEach(x => { if (x!==c) { x.classList.remove('tilting'); x.style.transform=''; } });
  if (!c) return; const r = c.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
  c.classList.add('tilting'); c.style.transform = `perspective(1000px) rotateX(${(-y*5).toFixed(2)}deg) rotateY(${(x*6).toFixed(2)}deg)`;
  c.style.setProperty('--mx', (x+.5)*100+'%'); c.style.setProperty('--my', (y+.5)*100+'%');
});
load().then(() => { hud(); if (!S.welcomed) { hud(); welcome(); } route(); });
}
