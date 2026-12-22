{
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const shuffle = a => { a=[...a]; for (let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
const KEYWORDS = 'public|private|protected|static|final|class|interface|record|extends|implements|return|new|void|throws|int|long|double|boolean|var|package|import|if|else|for|while|switch|case|try|catch|throw|def|from|in|not|and|or|None|True|False|const|let|function|async|await|export|require|SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|JOIN|ON|GROUP|BY|ORDER|LIMIT|PRIMARY|KEY|REFERENCES|NOT|NULL|AS|AND|OR|HAVING|COUNT|SUM|AVG|INTEGER|TEXT|REAL|DEFAULT|LEFT|DISTINCT|DESC|ASC';
const paint = code => code.replace(new RegExp(`(//[^\\n]*|(?<=^|\\n|\\s)#[^\\n]*|(?<=^|\\n|\\s)--\\s[^\\n]*)|("[^"\\n]*")|(@\\w+)|\\b(${KEYWORDS})\\b|([&<>])`,'g'),
  (m,c,s,a,k) => c?`<span class="c">${esc(c)}</span>`:s?`<span class="s">${esc(s)}</span>`:a?`<span class="a">${a}</span>`:k?`<span class="k">${k}</span>`:esc(m));

/* ---------- saving: Spring backend when it is there, browser storage always ---------- */
const FRESH = { xp:0, coins:0, stars:{}, boss:{}, miss:[], labs:{}, course:{}, os:'', track:'', themes:['auto','meadow'], theme:'auto', look:0, lang:'', streak:0, day:'', sound:true };
let S = { ...FRESH }, server = false, timer;
const KEY = 'beanstalk-quest';
const saveServer = () => { if (server) fetch('api/save', { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ xp:S.xp, state:JSON.stringify(S) }) }).catch(()=>{}); };
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} clearTimeout(timer); timer = setTimeout(saveServer, 300); hud(); }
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
  if (!THEMES[S.theme]) S.theme = 'meadow';
  setLang(S.lang || ((navigator.language||'').startsWith('fr') ? 'fr' : 'en'));
  setTrack(S.track || 'spring');
}
const localDay = (off=0) => { const d=new Date(); d.setDate(d.getDate()+off); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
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
  const a=THEMES[S.theme].c, colors=[a,'#fff',a,'#9a9a9e','#dcdcde'];
  for (let i=0;i<n;i++) { const b=document.createElement('i'); b.className='bit'; b.style.cssText=`left:50%;top:42%;background:${colors[i%5]}`; document.body.append(b);
    const x=(Math.random()-.5)*innerWidth*.9, y=-Math.random()*300;
    b.animate([{transform:'none'},{transform:`translate(${x*.7}px,${y}px) rotate(300deg)`,offset:.35,easing:'ease-in'},{transform:`translate(${x}px,${innerHeight*.7}px) rotate(900deg)`}],{duration:1500+Math.random()*900,easing:'ease-out'}).onfinish=()=>b.remove(); }
}
let toastT; function toast(m) { const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),2600); }

/* ---------- progress rules ---------- */

const worldOpen = w => w===0 || !!S.boss[WORLDS[w-1].id];
const key = (w,l) => `${WORLDS[w].id}-${l}`;
const levelOpen = (w,l) => worldOpen(w) && (l===0 || S.stars[key(w,l-1)]>0 || !!S.boss[WORLDS[w].id]);
function nextStop() {
  for (let w=0;w<WORLDS.length;w++) { if (S.boss[WORLDS[w].id]) continue;
    for (let l=0;l<WORLDS[w].levels.length;l++) if (!S.stars[key(w,l)]) return { w, l };
    return { w, l:'boss' }; }
  return null;
}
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
  [['#course','Course'],['#climb','Climb'],['#cards','Cards'],['#missions','Missions'],['#themes','Themes']].forEach(([h,x]) => $(`#nav a[href="${h}"]`).innerHTML = `${ico(NAV_ICONS[h])}<span>${t(x)}</span>`); movePill();
  $('#nav a[href="#missions"]').hidden = !LABS.length;
  $('#track').innerHTML = `${ico(TRACK.icon)}<span>${esc(TRACK.name)}</span>${ico('chevron','car')}`; $('#track').setAttribute('aria-label', t('Track: {0}. Change track', TRACK.name));
  $('#nav').setAttribute('aria-label',t('Main')); $('#play').setAttribute('aria-label',t('Level'));
  $('#snd').onclick = () => { S.sound=!S.sound; save(); };
}

/* ---------- the map ---------- */
// Tracks have 6 to 8 areas; spread them over the same sky, from valley to space.
const sk = i => WORLDS.length<2 ? 0 : Math.round(i*7/(WORLDS.length-1));
const missHere = () => S.miss.filter(id => WORLDS.some(w => id.startsWith(w.id+'-')));
function climb() {
  const stop = nextStop();
  const area = (w,wi) => {
    const won = S.boss[w.id], total = w.levels.length+1, got = w.levels.filter((_,l)=>S.stars[key(wi,l)]).length+(won?1:0);
    const row = l => {
      const boss = l==='boss', st = boss ? won : S.stars[key(wi,l)], open = boss ? worldOpen(wi) : levelOpen(wi,l), now = stop && stop.w===wi && stop.l===l;
      const name = boss ? w.boss : w.levels[l].name;
      const note = boss ? `<small>${t(st?'Challenge beaten':open&&!now?'Challenge. Beat it to skip ahead':'Challenge')}</small>` : '';
      const stars = st&&!boss ? `<span class="trio">${[1,2,3].map(i=>ICON.star(i<=st)).join('')}</span>` : '<span></span>';
      return `<button class="stop ${st?'done':open?'':'lock'} ${now?'now':''}" data-w="${wi}" data-l="${l}" aria-label="${esc(name)}, ${st?(boss?t('beaten'):t('{0} of 3 stars',st)):t(open?'open':'locked')}"><span class="pin">${boss?emblem(wi):st?ICON.done:open?ICON.play:ICON.lock}</span><span><b>${esc(name)}</b>${note}</span>${stars}</button>`;
    };
    return `<section class="area" id="area-${wi}" style="background:linear-gradient(${SKY[sk(wi)+1]},${mix(SKY[sk(wi)],SKY[sk(wi)+1],35)});--p:${SKY[sk(wi)]}">${sk(wi)>5?starfield():''}${wi===WORLDS.length-1?'<i class="comet"></i>':''}${mountains(sk(wi))}<div class="mist"></div>
      <div class="in"><div>${ringed(AREA_ICONS[wi],got/total)}<h2>${esc(w.name)}</h2><p class="sub">${esc(w.sub)}</p><div class="count">${t('{0} of {1} complete',got,total)}</div></div>
      <div class="route draw">${row('boss')}${w.levels.map((_,l)=>row(l)).reverse().join('')}</div></div></section>`;
  };
  $('#view').innerHTML = `<h1 style="position:absolute;clip-path:inset(50%)">${t('The climb')}</h1>${WORLDS.map(area).reverse().join('')}
    <div class="next">${stop ? `<div><b>${esc(stop.l==='boss'?WORLDS[stop.w].boss:WORLDS[stop.w].levels[stop.l].name)}</b><span>${stop.l==='boss'?t('Challenge'):esc(WORLDS[stop.w].name)}</span></div>`
      : `<div><b>${t('Summit reached')}</b><span>${t(missHere().length?'A few weak spots left':'Replay any level you like')}</span></div>`}
      ${missHere().length?`<button class="btn alt" id="fix" title="${t('Practice questions you missed')}">${t('Review {0}',Math.min(missHere().length,8))}</button>`:''}${stop?`<button class="btn" id="go">${t(S.xp?'Continue':'Start')}${ico('arrow')}</button>`:''}</div>`;
  $$('.stop').forEach(b => b.onclick = () => {
    const boss = b.dataset.l==='boss';
    if (b.classList.contains('lock')) { sfx.no(); return toast(t(boss?'Beat the challenge below first':'Finish the level below first')); }
    boss ? play('boss',+b.dataset.w) : play('level',+b.dataset.w,+b.dataset.l);
  });
  if ($('#go')) $('#go').onclick = () => stop.l==='boss' ? play('boss',stop.w) : play('level',stop.w,stop.l);
  if ($('#fix')) $('#fix').onclick = () => play('review',0);
  scrollTo(0, $('#area-'+(stop?stop.w:WORLDS.length-1)).offsetTop-60);
  alive();
}

/* ---------- cards, missions, themes ---------- */
function cards() {
  $('#view').innerHTML = `<div class="page"><h1>${t('Cheat sheet')}</h1><p>${t('Beat a challenge to unlock its section. Keep this page open while you code.')}</p>${WORLDS.map((w,i) => { const open=S.boss[w.id];
    return `<section class="group draw ${open?'':'shut'}"><div><h2>${ico(AREA_ICONS[i])}${esc(w.name)}</h2>${open?'':`<small>${esc(t('Unlock by beating {0}',w.boss))}</small>`}</div><dl>${CARDS.filter(c=>c[0]===i).map(([,title,d])=>`<div><dt>${esc(title)}</dt><dd>${open?esc(d):t('Locked')}</dd></div>`).join('')}</dl></section>`; }).join('')}</div>`;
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
    if (!S.labs[m.id]) { S.labs[m.id]=1; S.xp+=60; S.coins+=30; playedToday(); }
    save(); sfx.win(); confetti(); const y=scrollY; missions(); scrollTo(0,y); toast(t('It works. That was your own code!'));
  });
}
function themes() {
  $('#view').innerHTML = `<div class="page"><h1>${t('Themes')}</h1><p>${t('You are level {0} with {1} XP. Spend your {2} coins on a new accent color.',rank(),S.xp,S.coins)}</p><div class="swatches">${Object.entries(THEMES).map(([id,th0],i) => { const own=S.themes.includes(id), on=S.theme===id, th = id==='auto' ? { ...th0, c:TRACK.palette.c } : th0;
    return `<button class="swatch ${on?'on':''}" data-id="${id}" aria-pressed="${on}" style="--c:${th.c};background:linear-gradient(${SKY[i+2]},${SKY[i+1]})">${mountains(i+1)}<b>${t(th.name)}</b><span>${on?t('In use'):id==='auto'?t('Changes with the track'):own?t('Use this theme'):t('{0} coins',th.cost)}</span><u></u></button>`; }).join('')}</div></div>`;
  $$('.swatch').forEach(b => b.onclick = () => {
    const id=b.dataset.id, th=THEMES[id];
    if (!S.themes.includes(id)) { if (S.coins<th.cost) { sfx.no(); return toast(t('You need {0} more coins',th.cost-S.coins)); } S.coins-=th.cost; S.themes.push(id); }
    S.theme=id; sfx.ok(0); save(); const y=scrollY; themes(); scrollTo(0,y);
  });
}

/* ---------- the course ---------- */
const say = p => typeof p==='string' ? p : spaced(p[LANG==='fr'?1:0]);
const osName = () => S.os || (/win/i.test(navigator.platform||navigator.userAgent) ? 'win' : 'mac');
const nextChapter = () => COURSE.findIndex(c => !S.course[c.id]);
function course() {
  const n = nextChapter(), done = COURSE.filter(c=>S.course[c.id]).length;
  $('#view').innerHTML = `<div class="page">${trackRow()}<h1>${esc(say(TRACK.courseTitle))}</h1><p>${txt(say(TRACK.intro))}</p>
    <div class="lead"><a class="btn" href="#course-${n<0?1:n+1}">${n<0?t('Read again from the start'):t(done?'Continue with chapter {0}':'Start chapter {0}',n+1)}${ico('arrow')}</a><div><div class="meter"><i style="width:${done/COURSE.length*100}%"></i></div><div class="count">${t('{0} of {1} chapters done',done,COURSE.length)}</div></div></div>
    <ol class="chapters draw">${COURSE.map((c,i)=>`<li><a href="#course-${i+1}" class="${S.course[c.id]?'done':''} ${i===n?'now':''}"><span class="pin">${S.course[c.id]?ICON.done:ico(CHAPTER_ICONS[i])}</span><span><b>${txt(say(c.title))}</b><span>${txt(say(c.goal))}</span></span></a></li>`).join('')}</ol>
    <section class="words"><h2>${t('Words you will meet')}</h2><dl>${WORDS.map(([w,d])=>`<div><dt>${esc(w)}</dt><dd>${esc(say(d))}</dd></div>`).join('')}</dl></section></div>`;
}
const BLOCKS = {
  p: x => `<p>${txt(say(x))}</p>`,
  h: x => `<h2>${txt(say(x))}</h2>`,
  scene: x => sceneHTML(x, say),
  warn: x => `<aside class="warn draw"><b>${ico('alert')}${t('Common problem')}</b><p>${txt(say(x))}</p></aside>`,
  list: x => `<ul>${x.map(i=>`<li>${txt(say(i))}</li>`).join('')}</ul>`,
  flow: x => `<div class="flow" style="--n:${x.length}">${x.map(([a,b],k)=>`<div style="--k:${k}"><b>${esc(say(a))}</b><span>${esc(say(b))}</span></div>`).join('')}</div>`,
  code: x => `<figure class="read"><figcaption><span>${esc(say(x.file))}</span><button class="copy" data-copy="${esc(x.code)}">${ico('copy')}${t('Copy')}</button></figcaption><div><pre tabindex="0">${x.code.split('\n').map(l=>`<span class="ln">${paint(l)||' '}</span>`).join('')}</pre><div class="notes">${x.notes.length>1?`<small>${t('Tap an explanation to see its line.')}</small>`:''}${x.notes.map(([m,d])=>`<button data-m="${esc(m)}">${esc(say(d))}</button>`).join('')}</div></div></figure>`,
  run: x => `<figure class="run"><figcaption><button data-os="mac">Mac</button><button data-os="win">Windows PowerShell</button><button class="copy">${ico('copy')}${t('Copy')}</button></figcaption><pre data-for="mac" tabindex="0">${esc(x.mac)}</pre><pre data-for="win" tabindex="0">${esc(x.win)}</pre><div class="out draw"><b>${t('You should see')}</b><samp>${esc(x.out)}</samp></div></figure>`,
  ask: x => `<section class="quiz"><h2>${t('Check yourself')}</h2><p>${txt(say(x.q))}</p><div class="opts">${shuffle(x.o).map(o=>`<button class="opt" data-ok="${+(o===x.o[0])}">${txt(say(o))}</button>`).join('')}</div><p class="why" role="status" data-w="${esc(say(x.w))}"></p></section>`,
};
function chapter(i) {
  const c = COURSE[i], last = i===COURSE.length-1;
  $('#view').innerHTML = `<article class="page lesson"><nav class="crumb"><a href="#course">${t('All chapters')}</a><span>${t('Chapter {0} of {1}',i+1,COURSE.length)}</span></nav><div class="title-row draw">${ico(CHAPTER_ICONS[i])}<h1>${txt(say(c.title))}</h1></div><p class="goal">${txt(say(c.goal))}</p>
    ${c.blocks.map(([k,x])=>BLOCKS[k](x)).join('')}
    ${i>1?`<p class="help">${t('Stuck? Compare your code with the finished project in the {0} folder on GitHub.',TRACK.example)}</p>`:''}
    <div class="acts end-acts">${c.play?`<button class="btn alt" id="drill">${t('Practice this in the game')}</button>`:''}<button class="btn" id="fin">${t(last?'Finish the course':'Done, next chapter')}${ico('arrow')}</button></div>${i?`<p><a href="#course-${i}">${t('Previous chapter')}</a></p>`:''}</article>`;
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
  if ($('#drill')) $('#drill').onclick = () => play('level',...c.play);
  $('#fin').onclick = () => {
    if (!S.course[c.id]) { S.course[c.id]=1; S.xp+=40; S.coins+=10; playedToday(); toast(t('Chapter done. +40 XP')); }
    save(); if (last) { confetti(90); sfx.win(); toast(t('Course finished. You built a complete project!')); location.hash='course'; } else { sfx.ok(1); location.hash='course-'+(i+2); }
  };
}
/* ---------- choosing a track ---------- */
function trackProgress(tr) { const lv = trackLevels(tr), total = lv.reduce((a,w)=>a+w.n+1,0); const done = lv.reduce((a,w)=>a+(S.boss[w.id]?1:0)+Array.from({length:w.n},(_,l)=>S.stars[w.id+'-'+l]?1:0).reduce((x,y)=>x+y,0),0); return [done,total]; }
function trackRow() {
  return `<div class="tracks" role="group" aria-label="${t('Choose a track')}">${TRACKS.map(tr => { const [d,n]=trackProgress(tr); return `<button class="trk ${tr===TRACK?'on':''}" data-track="${tr.id}" aria-pressed="${tr===TRACK}">${ico(tr.icon)}<b>${esc(tr.name)}</b><small>${t('{0} of {1}',d,n)}</small></button>`; }).join('')}</div>`;
}
function switchTrack(id) {
  if (id===TRACK.id) return;
  S.track = id; setTrack(id); save(); sfx.ok(0);
  if (!calm && S.theme==='auto') { const f=document.createElement('i'); f.className='swap'; document.body.append(f); f.addEventListener('animationend',()=>f.remove()); }
  route(); scrollTo(0,0); toast(t('Track: {0}', TRACK.name));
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

const VIEWS = { course, climb, cards, missions, themes };
function route() {
  const h = location.hash.slice(1), ch = h.match(/^course-(\d+)$/), n = ch && COURSE[ch[1]-1] ? +ch[1]-1 : -1;
  // A newcomer lands on the course, a returning player on the climb.
  let v = n>=0 ? 'course' : VIEWS[h] ? h : S.xp ? 'climb' : 'course';
  if (v==='missions' && !LABS.length) v = 'course';
  document.body.className = 'v-'+v;
  $$('#nav a').forEach(a => a.hash==='#'+v ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  if (v!=='climb') scrollTo(0,0);
  hud(); n>=0 ? chapter(n) : VIEWS[v]();
  const view=$('#view'); view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  movePill(); alive();
}

/* ---------- playing ---------- */
let G = null;
const allQuestions = w => WORLDS[w].levels.flatMap((lv,l) => lv.steps.map((s,i)=>({ s, id:`${key(w,l)}-${i}` })).filter(q=>q.s.t!=='learn'));
function play(mode, w, l) {
  let queue;
  if (mode==='level') queue = WORLDS[w].levels[l].steps.map((s,i)=>({ s, id:`${key(w,l)}-${i}` }));
  else if (mode==='boss') queue = shuffle(allQuestions(w));
  else { const all = WORLDS.flatMap((_,i)=>allQuestions(i)); queue = shuffle(all.filter(q=>S.miss.includes(q.id))).slice(0,8); if (!queue.length) return; }
  G = { mode, w, l, queue, i:0, hearts:3, combo:0, best:0, wrong:0, xp:0, hp:6, total:queue.length, right:0, busy:false };
  const p=$('#play'); p.hidden=false; p.style.setProperty('--w', SKY[sk(w)]); p.style.setProperty('--w2', SKY[sk(w)+1]); document.body.style.overflow='hidden';
  mode==='boss' ? intro() : step();
}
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
  const { s } = G.queue[G.i]; G.busy=false;
  const learn = s.t==='learn';
  $('#play').innerHTML = `${topBar()}<div class="stage">${G.mode==='boss'?arena(!!s.code):''}<div class="sheet"></div></div><div class="foot"><div><span></span><button class="btn main" ${learn?'':'disabled'}>${t(learn?'Got it':s.t==='req'?'Send request':'Check')}</button></div></div>`;
  $('.x').onclick=quit;
  const box=$('.sheet'), main=$('.main');
  const wide = !!s.code; box.classList.toggle('wide', wide);
  if (learn) {
    box.innerHTML = `<div class="idea"><span class="kind">${ico('idea')}${t('New idea')}</span><h2>${txt(s.h)}</h2><p>${txt(s.p)}</p>${s.scene?sceneHTML(s.scene,say,true):''}</div>${s.code?`<pre tabindex="0">${paint(s.code)}</pre>`:''}`;
    main.onclick = () => { sfx.tap(); G.right++; G.i++; step(); }; main.focus({preventScroll:true}); alive($('#play'));
    return;
  }
  const KIND = { pick:['target','Quiz'], fill:['puzzle','Fill in the code'], order:['layers','Put in order'], match:['link','Match the pairs'], bug:['bug','Find the bug'], req:['send','Build the request'] }[s.t];
  box.innerHTML = `<div><span class="kind">${ico(KIND[0])}${t(KIND[1])}</span><h2>${txt(s.q)}</h2>${wide&&s.t!=='bug'?`<pre>${paint(s.code)}</pre>`:''}</div><div class="side"></div>`;
  const side = wide ? $('.side',box) : box;
  if (!wide) $('.side',box).remove();
  if (s.t==='pick'||s.t==='bug'||s.t==='match') main.hidden = true;
  $('.foot span').textContent = t({ pick:'Choose one', bug:'Tap one line', match:'Tap two that belong together', fill:'Tap a tile to place it', order:'Tap them in order, first to last', req:'Choose a method and a path' }[s.t]);
  KINDS[s.t](s, box, main, side);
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
  },
  bug(s, box, main, side) {
    side.insertAdjacentHTML('beforeend', `<div class="lines">${s.code.map((c,i)=>`<button data-i="${i}" ${c.trim()?'':'disabled'}>${paint(c)||' '}</button>`).join('')}</div>`);
    G.reveal = () => $$('.lines button',box).forEach(b=>{ b.disabled=true; if (+b.dataset.i===s.b) b.classList.add('good-a'); });
    $$('.lines button',box).forEach(b => b.onclick = () => { const ok=+b.dataset.i===s.b; if (!ok) b.classList.add('bad-a'); answer(ok); });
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
  },
  order(s, box, main) {
    let left=shuffle(s.a.map((_,i)=>i)), done=[]; if (left.every((v,i)=>v===i)) left.reverse();
    box.insertAdjacentHTML('beforeend','<div class="done-list"></div><div class="opts"></div>');
    const draw = () => { $('.done-list',box).innerHTML=done.map(i=>`<button class="opt sel" data-i="${i}">${txt(s.a[i])}</button>`).join(''); $('.opts',box).innerHTML=left.map(i=>`<button class="opt" data-i="${i}">${txt(s.a[i])}</button>`).join(''); main.disabled=left.length>0; };
    box.addEventListener('click', e => { const b=e.target.closest('.opt'); if (!b||G.busy) return; const i=+b.dataset.i; sfx.tap();
      if (done.includes(i)) { done=done.filter(x=>x!==i); left.push(i); } else { left=left.filter(x=>x!==i); done.push(i); } draw(); });
    G.reveal = () => { $('.opts',box).innerHTML=''; $('.done-list',box).innerHTML=s.a.map((a,i)=>`<button disabled class="opt ${done[i]===i?'good-a':'bad-a'}">${txt(a)}</button>`).join(''); };
    draw(); main.onclick = () => answer(done.every((v,i)=>v===i));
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
  },
  req(s, box, main, side) {
    const got={};
    const row = (k,list) => `<div class="tiles" data-k="${k}">${shuffle(list).map(v=>`<button class="opt" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`;
    side.insertAdjacentHTML('beforeend', `<div class="wire"><b>${t('Method')}</b>${row('m',s.mo)}<b>${t('Path')}</b>${row('p',s.po)}</div><div class="reply" hidden></div>`);
    $$('.tiles .opt',box).forEach(b=> b.onclick=()=>{ if (G.busy) return; const r=b.parentNode; $$('.opt',r).forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); got[r.dataset.k]=b.dataset.v; sfx.tap(); main.disabled=!(got.m&&got.p); });
    G.reveal = ok => { $$('.opt',box).forEach(b=>{ b.disabled=true; const v=b.dataset.v; if (v===s.m||v===s.p) b.classList.add('good-a'); else if (b.classList.contains('sel')) b.classList.add('bad-a'); });
      const r=$('.reply',box); r.hidden=false; r.classList.toggle('err',!ok); r.textContent = ok?s.res:!got.p?t('No request sent'):got.p===s.p?'405 Method Not Allowed':t('That request does not reach this method'); };
    main.onclick = () => answer(got.m===s.m && got.p===s.p);
  },
};

const CHEERS = ['Right.','Exactly.','Correct.','Solid.','Spot on.'];
function answer(ok, why) {
  if (!G||G.busy) return; G.busy=true; cancelAnimationFrame(G.raf); $('.sheet').classList.add('settled');
  const { s, id } = G.queue[G.i]; G.reveal(ok);
  if (s.t!=='match') $$('.sheet .good-a.opt, .sheet .bad-a.opt').forEach(b => b.insertAdjacentHTML('beforeend', ico(b.classList.contains('good-a')?'tick':'cross','mark')));
  if (ok) {
    burst($('.sheet .good-a')); G.combo++; $('.combo')?.remove(); if (G.combo>=2) $('.lives').insertAdjacentHTML('beforebegin', combo()); G.best=Math.max(G.best,G.combo); G.right++; G.xp += 10 + Math.min(G.combo-1,5)*2; sfx.ok(G.combo);
    if (G.mode==='review') S.miss=S.miss.filter(m=>m!==id);
    if (G.mode==='boss') { G.hp--; sfx.hit(); $('.foe').classList.add('hit'); $$('.foe .seg')[G.hp].classList.add('gone'); }
  } else {
    G.combo=0; G.wrong++; sfx.no(); if (!S.miss.includes(id)) S.miss.push(id);
    if (G.mode!=='review') G.hearts--;
    $('.lives').outerHTML = lives(); $('.combo')?.remove(); $('.sheet').classList.add('shake');
    if (G.mode!=='boss') G.queue.push(G.queue[G.i]);
  }
  if (G.mode==='boss' || !ok) save();
  const f=$('.foot'), dead=G.hearts<=0, won=G.mode==='boss'&&G.hp<=0;
  f.className='foot '+(ok?'ok':'no');
  f.innerHTML = `<div aria-live="polite"><div><b class="head">${ico(ok?'tick':'cross')}${ok?(G.combo>=3?t('{0} in a row!',G.combo):t(CHEERS[Math.random()*5|0])):t('Not quite')}</b><p>${txt(why||s.w||(ok?t('All pairs matched.'):''))}</p></div><button class="btn main">${t('Continue')}${ico('arrow')}</button></div>`;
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
    S.xp+=G.xp; S.coins+=coins; playedToday(); save(); sfx.win(); confetti(mode==='boss'?90:36);
  } else { title=t('Not this time'); line=t('The questions you missed are saved. Practice them with Review on the map.'); }
  $('#play').innerHTML = `${mountains(sk(w))}<div></div><div class="stage"><div class="sheet end">${mode==='boss'?emblem(w,won?0:G.hp):won?SUMMIT:''}
    ${won&&mode==='level'?`<div class="trio" role="img" aria-label="${t('{0} of 3 stars',stars)}">${[1,2,3].map(i=>ICON.star(i<=stars)).join('')}</div>`:''}
    <h2>${esc(title)}</h2><p>${esc(line)}</p>${won?`<div class="gain"><span><b data-pre="+" data-count="${G.xp}">+${G.xp}</b>XP</span><span><b data-pre="+" data-count="${coins}">+${coins}</b>${t('coins')}</span><span><b data-count="${G.best}">${G.best}</b>${t('best streak')}</span></div>`:''}
    <div class="acts"><button class="btn main">${t(won?'Keep climbing':'Try again')}</button>${won?'':`<button class="btn alt back">${t('Back to the map')}</button>`}</div></div></div><div></div>`;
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
load().then(() => { hud(); route(); });
}
