/* Language switch. t() translates the interface; setLang() swaps the lesson texts in place. */
let LANG = 'en';
const t = (s, ...v) => { const out = LANG==='fr' ? FR_UI[s] ?? s : s; return out.replace(/\{(\d)\}/g, (_, i) => v[i]); };
const EN = { worlds:[...WORLDS], labs:[...LABS], cards:[...CARDS] };
/* French puts a non-breaking space before ? ! : ; and inside « ». Code between backticks is left alone. */
const spaced = v => typeof v==='string' ? v.split('`').map((x,i) => i%2 ? x : x.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0')).join('`') : Array.isArray(v) ? v.map(spaced) : v;
const french = o => Object.fromEntries(Object.entries(o).map(([k,v]) => [k, k==='code' ? v : spaced(v)]));
for (const k in FR_UI) FR_UI[k] = spaced(FR_UI[k]);
const FR = {
  worlds: EN.worlds.map((w,i) => { const f = FR_WORLDS[i]; return { ...w, name:f.name, sub:f.sub, boss:f.boss, taunt:spaced(f.taunt), levels:w.levels.map((l,j) => ({ name:f.levels[j].name, steps:l.steps.map((s,k) => ({ ...s, ...french(f.levels[j].steps[k]) })) })) }; }),
  labs: EN.labs.map((l,i) => ({ ...l, ...french(FR_LABS[i]) })),
  cards: EN.cards.map(([w,title],i) => [w, title, spaced(FR_CARDS[i][0])]),
};
function setLang(l) {
  LANG = l==='fr' ? 'fr' : 'en';
  if (typeof TRACK !== 'undefined') applyContent(); else { const src = LANG==='fr' ? FR : EN; WORLDS.splice(0, WORLDS.length, ...src.worlds); LABS.splice(0, LABS.length, ...src.labs); CARDS.splice(0, CARDS.length, ...src.cards); }
  document.documentElement.lang = LANG;
}

/* ---------- tracks ---------- */
/* Spring Boot keeps its original files; every other track is written with L() and resolved here. */
const SPRING = {
  id:'spring', name:'Spring Boot', icon:'leaf',
  palette: { c:'#8ddf6b', ink:'#0d1a07', tint:null },
  tagline: L('Build web APIs with the most used Java framework.', 'Construis des API web avec le framework Java le plus utilisé.'),
  courseTitle: ['Spring Boot from zero', 'Spring Boot à partir de zéro'],
  intro: ['New to Spring? Start here. In 12 short chapters you build one real project, a to-do API, on your own computer. You only need basic Java.', 'Tu débutes avec Spring ? Commence ici. En 12 chapitres courts, tu construis un vrai projet, une API de tâches, sur ton ordinateur. Il te faut seulement les bases de Java.'],
  example: 'examples/tasks-api',
  areaIcons: ['layers','link','globe','data','sliders','alert','shield','rocket'],
  chapterIcons: ['globe','rocket','chat','braces','list','inbox','link','data','alert','checks','flask','box'],
  course: [...COURSE], words: [...WORDS],
};
const TRACKS = [SPRING, ...TRACK_DEFS];
let TRACK = SPRING;
const pick = v => v && typeof v==='object' && !Array.isArray(v) && 'en' in v && 'fr' in v ? (LANG==='fr' ? spaced(v.fr) : v.en)
  : Array.isArray(v) ? v.map(pick) : v && typeof v==='object' ? Object.fromEntries(Object.entries(v).map(([k,x]) => [k, pick(x)])) : v;
const fill = (list, items) => list.splice(0, list.length, ...items);
function applyContent() {
  const spring = TRACK===SPRING, src = LANG==='fr' ? FR : EN;
  fill(WORLDS, spring ? src.worlds : pick(TRACK.worlds));
  fill(LABS, spring ? src.labs : []);
  fill(CARDS, spring ? src.cards : pick(TRACK.cards));
  fill(COURSE, TRACK.course); fill(WORDS, TRACK.words);
  if (typeof AREA_ICONS !== 'undefined') { fill(AREA_ICONS, TRACK.areaIcons); fill(CHAPTER_ICONS, TRACK.chapterIcons); }
}
function setTrack(id) { TRACK = TRACKS.find(x => x.id===id) || SPRING; applyContent(); }
/* every world id and level count of a track, without switching to it */
const trackLevels = tr => (tr===SPRING ? EN.worlds : tr.worlds).map(w => ({ id:w.id, n:w.levels.length }));
