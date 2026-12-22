/*
 * Animated diagrams that show an idea working. Each scene loops, shows numbered captions in sync,
 * plays only while visible and stays still for people who prefer less motion.
 * A scene is built from a few shapes (boxes, lanes, moving tokens) and a timeline of keyframes.
 */
const SCENE_SPECS = new Map();
let sceneSeq = 0;

const sx = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T = ([x, y]) => `translate(${x}px,${y}px)`;

/* timeline helpers: every value is a fraction of one loop */
const kfTravel = (pts, a, b, stay=b) => {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0]-pts[i][0], p[1]-pts[i][1])), all = len.reduce((x, y) => x+y, 0) || 1;
  const kf = [{ offset:0, opacity:0, transform:T(pts[0]) }];
  if (a > 0) kf.push({ offset:a, opacity:0, transform:T(pts[0]) });
  const a2 = Math.min(a+.025, b), b2 = Math.max(a2, b-.025); let run = 0;
  kf.push({ offset:a2, opacity:1, transform:T(pts[0]) });
  len.forEach((l, i) => { run += l; kf.push({ offset:a2+(b2-a2)*run/all, opacity:1, transform:T(pts[i+1]) }); });
  if (stay > b) { kf.push({ offset:stay, opacity:1, transform:T(pts.at(-1)) }); if (stay < 1) kf.push({ offset:Math.min(1, stay+.02), opacity:0, transform:T(pts.at(-1)) }, { offset:1, opacity:0, transform:T(pts.at(-1)) }); else kf[kf.length-1].offset = 1; return kf; }
  kf.push({ offset:b, opacity:0, transform:T(pts.at(-1)) });
  if (b < 1) kf.push({ offset:1, opacity:0, transform:T(pts.at(-1)) });
  return kf;
};
const kfShow = (a, b, on=1) => { const k = [{ offset:0, opacity:0 }]; if (a > 0) k.push({ offset:a, opacity:0 }); k.push({ offset:Math.min(a+.03, b), opacity:on }, { offset:Math.max(a+.03, b-.03), opacity:on }, { offset:b, opacity:0 }); if (b < 1) k.push({ offset:1, opacity:0 }); return k; };
const kfFlash = (a, b) => kfShow(a, b);

/* shapes */
function box(x, y, w, h, label, sub, cls='') {
  return `<g class="bx ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>${sub ? `<text x="${x+w/2}" y="${y+h/2-4}" class="b">${sx(label)}</text><text x="${x+w/2}" y="${y+h/2+16}" class="s">${sx(sub)}</text>` : `<text x="${x+w/2}" y="${y+h/2+5}" class="b">${sx(label)}</text>`}</g>`;
}
const glow = (id, x, y, w, h) => `<rect id="${id}" class="glow" x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" rx="15"/>`;
const lane = (pts, arrow=true) => `<polyline class="lane" points="${pts.map(p=>p.join(',')).join(' ')}"/>${arrow ? (() => { const [a, b] = pts.slice(-2), ang = Math.atan2(b[1]-a[1], b[0]-a[0]); const p = (d, s) => [b[0]-Math.cos(ang+s)*d, b[1]-Math.sin(ang+s)*d].map(v=>v.toFixed(1)).join(','); return `<polyline class="lane head" points="${p(9,.5)} ${b.join(',')} ${p(9,-.5)}"/>`; })() : ''}`;
function token(id, label, cls='') {
  const w = Math.max(44, String(label).length*9.8+26);
  return `<g id="${id}" class="tk ${cls}" style="opacity:0"><rect x="${-w/2}" y="-15" width="${w}" height="30" rx="15"/><text y="5">${sx(label)}</text></g>`;
}
const note = (id, x, y, label, cls='') => `<text id="${id}" class="nt ${cls}" x="${x}" y="${y}" style="opacity:0">${sx(label)}</text>`;

/* builders: each returns { svg, anim:[[id, keyframes]], h } */
const B = {
  /* A sends something to B, B works, the answer comes back */
  call({ left, right, go, back, lsub, rsub }) {
    const L = [28, 62, 168, 96], R = [404, 62, 168, 96];
    const top = [[200, 92], [400, 92]], bot = [[400, 128], [200, 128]];
    return { h:220, svg: glow('gl', ...L)+glow('gr', ...R)+box(...L, left, lsub)+box(...R, right, rsub)+lane(top)+lane(bot)+token('t1', go)+token('t2', back, 'alt')+note('n1', 300, 190, ''),
      anim: [['t1', kfTravel(top, .03, .33)], ['gr', kfFlash(.33, .5)], ['t2', kfTravel(bot, .52, .82)], ['gl', kfFlash(.82, .97)]] };
  },
  /* a token hops from station to station and changes on the way; can come back along the bottom */
  pipe({ stations, hops, back }) {
    const n = stations.length, gap = 24, w = Math.min(150, (560-gap*(n-1))/n), y = 72, h = 80, up = 34, down = 190;
    const xs = stations.map((_, i) => 20+i*(w+gap)), cx = i => xs[i]+w/2;
    let svg = '', anim = [['g0', kfFlash(0, .07)]];
    const span = back ? .62 : .9, each = span/(n-1);
    stations.forEach((s, i) => { svg += glow('g'+i, xs[i], y, w, h) + box(xs[i], y, w, h, ...(Array.isArray(s) ? s : [s])); });
    for (let i = 0; i < n-1; i++) {
      svg += lane([[xs[i]+w+3, y+h/2], [xs[i+1]-3, y+h/2]]) + token('h'+i, hops[i] ?? hops.at(-1));
      const a = .03+i*each;
      anim.push(['h'+i, kfTravel([[cx(i), y+4], [cx(i), up], [cx(i+1), up], [cx(i+1), y+4]], a, a+each*.82)], ['g'+(i+1), kfFlash(a+each*.78, a+each+.05)]);
    }
    if (back) { svg += lane([[cx(n-1), y+h+4], [cx(n-1), down], [cx(0), down], [cx(0), y+h+4]]) + token('bk', back, 'alt'); anim.push(['bk', kfTravel([[cx(n-1), y+h], [cx(n-1), down], [cx(0), down], [cx(0), y+h]], .68, .95)], ['g0', kfFlash(.93, 1)]); }
    return { h: back ? 214 : 170, svg, anim };
  },
  /* labelled boxes fill with values, then one value changes */
  boxes({ vars, change }) {
    let svg = '', anim = [];
    vars.forEach(([name, val], i) => {
      const x = 40+i*190;
      svg += `<g class="bx"><rect x="${x}" y="96" width="140" height="70" rx="12"/></g><text class="s" x="${x+70}" y="194">${sx(name)}</text>` + token('v'+i, val) + glow('g'+i, x, 96, 140, 70);
      const a = .05+i*.17; anim.push(['v'+i, kfTravel([[x+70, 30], [x+70, 131]], a, a+.12, i===0 && change ? .67 : 1)], ['g'+i, kfFlash(a+.1, a+.2)]);
    });
    if (change) { svg += token('nv', change, 'alt') + note('n1', 110, 70, '= ' + change); anim.push(['nv', kfTravel([[110, 30], [110, 131]], .68, .8, 1)], ['g0', kfFlash(.76, .86)]); }
    return { h:212, svg, anim };
  },
  /* items slide into numbered slots; the size updates */
  list({ items, name }) {
    let svg = `<text class="s st" x="24" y="20">${sx(name)}</text>`, anim = [];
    for (let i = 0; i < 4; i++) svg += `<g class="bx slot"><rect x="${30+i*136}" y="76" width="120" height="64" rx="12"/></g><text class="s" x="${90+i*136}" y="164">[${i}]</text>`;
    items.forEach((it, i) => { const a = .06+i*.24; svg += token('i'+i, it); anim.push(['i'+i, kfTravel([[560, 34], [90+i*136, 34], [90+i*136, 108]], a, a+.17, 1)]); });
    for (let i = 0; i <= items.length; i++) { svg += note('c'+i, 580, 196, `size() = ${i}`, 'end'); anim.push(['c'+i, kfShow(i ? .06+(i-1)*.24+.18 : 0, i===items.length ? 1 : .06+i*.24+.18)]); }
    return { h:212, svg, anim };
  },
  /* keys point at values; merge adds to one of them */
  map({ rows, add, row, after }) {
    let svg = '', anim = [];
    rows.forEach(([k, v], i) => { const y = 54+i*64; svg += box(40, y, 150, 48, k) + lane([[196, y+24], [330, y+24]]) + `<g class="bx"><rect x="336" y="${y}" width="150" height="48" rx="12"/></g>` + note('v'+i, 411, y+30, v) + glow('g'+i, 336, y, 150, 48);
      anim.push(['v'+i, i===row ? kfShow(0, .62) : [{ offset:0, opacity:1 }, { offset:1, opacity:1 }]]); });
    const y = 54+row*64;
    svg += token('ad', add, 'alt') + note('nv', 411, y+30, after, 'acc');
    anim.push(['ad', kfTravel([[560, 20], [560, y+24], [490, y+24]], .1, .55)], ['g'+row, kfFlash(.55, .7)], ['nv', kfShow(.62, 1)]);
    return { h:212, svg, anim };
  },
  /* a token goes round and round, then leaves through break */
  loop({ steps, input, exit, out }) {
    const cx = 220, cy = 108, r = 72, ring = Array.from({ length:33 }, (_, i) => { const a = -Math.PI/2 + i/32*Math.PI*2; return [cx+Math.cos(a)*r, cy+Math.sin(a)*r].map(v=>+v.toFixed(1)); });
    let svg = `<circle class="lane" cx="${cx}" cy="${cy}" r="${r}"/>`, anim = [];
    steps.forEach((s, i) => { const a = -Math.PI/2 + i/steps.length*Math.PI*2, x = cx+Math.cos(a)*(r+44), y = cy+Math.sin(a)*(r+30); svg += `<text class="s" x="${x}" y="${y+5}">${sx(s)}</text>`; });
    svg += token('a', input[0]) + token('b', input[1]) + lane([[cx+r+4, cy], [440, cy]]) + box(446, cy-34, 126, 68, out) + glow('gx', 446, cy-34, 126, 68) + token('q', exit, 'alt');
    anim.push(['a', kfTravel(ring, .03, .36)], ['b', kfTravel(ring, .38, .7)], ['q', kfTravel([ring[0], ring[8], [cx+r, cy], [510, cy]], .73, .92)], ['gx', kfFlash(.9, 1)]);
    return { h:216, svg, anim };
  },
  /* an exception climbs down the call stack until a catch takes it */
  stack({ frames, thrown, message }) {
    let svg = '', anim = [];
    frames.forEach(([f, s], i) => { const y = 24+i*58; svg += glow('g'+i, 150, y, 300, 46) + box(150, y, 300, 46, f, null, i===frames.length-1 ? 'catch' : '') + `<text class="s st" x="466" y="${y+29}">${sx(s)}</text>`; });
    const n = frames.length, mid = i => [140, 47+i*58];
    svg += token('ex', thrown, 'alt') + note('ms', 300, 206, message, 'acc');
    anim.push(['g0', kfFlash(.04, .16)], ['ex', kfTravel([mid(0), ...frames.map((_, i) => mid(i))], .14, .6)], ['g'+(n-1), kfFlash(.58, .95)], ['ms', kfShow(.64, .97)]);
    for (let i = 1; i < n-1; i++) anim.push(['g'+i, kfFlash(.14+(.46*i/(n-1)), .2+(.46*i/(n-1)))]);
    return { h:224, svg, anim };
  },
  /* several items reach a filter: some pass into the result, others fall out */
  filter({ items, gate, result }) {
    let svg = lane([[30, 100], [250, 100]], false) + `<g class="bx gate"><rect x="252" y="58" width="96" height="84" rx="12"/></g><text class="b" x="300" y="98">${sx(gate[0])}</text><text class="s" x="300" y="118">${sx(gate[1])}</text>` + lane([[350, 100], [440, 100]]) + box(446, 58, 126, 84, result) + glow('gr', 446, 58, 126, 84);
    const anim = [];
    items.forEach(([label, ok], i) => { const a = .03+i*.17; svg += token('f'+i, label, ok ? '' : 'out');
      anim.push(['f'+i, ok ? kfTravel([[40, 100], [300, 100], [509, 100]], a, a+.24) : kfTravel([[40, 100], [292, 100], [300, 190]], a, a+.22)]);
      if (ok) anim.push(['gr', kfFlash(a+.2, a+.28)]); });
    return { h:212, svg, anim };
  },
  /* good data passes the gate, bad data is sent back */
  gate({ gate, inside, good, bad, ok, no }) {
    let svg = `<g class="bx gate"><rect x="262" y="40" width="76" height="132" rx="12"/></g><text class="b" x="300" y="110">${sx(gate)}</text>` + box(420, 64, 152, 84, inside) + glow('gi', 420, 64, 152, 84) + glow('gg', 262, 40, 76, 132)
      + lane([[30, 86], [258, 86]], false) + lane([[342, 86], [416, 86]]) + token('g1', good) + token('r1', ok, 'alt') + token('b1', bad, 'out') + token('r2', no, 'out');
    const anim = [['g1', kfTravel([[90, 86], [300, 86], [496, 86]], .03, .3)], ['gi', kfFlash(.29, .4)], ['r1', kfTravel([[496, 140], [300, 140], [90, 140]], .36, .52)],
      ['b1', kfTravel([[90, 86], [252, 86]], .56, .74)], ['gg', kfFlash(.72, .84)], ['r2', kfTravel([[252, 140], [90, 140]], .76, .96)]];
    return { h:212, svg, anim };
  },
  /* files fly into one package, which then runs */
  pack({ files, name, run }) {
    let svg = box(240, 112, 140, 76, name) + glow('gp', 240, 112, 140, 76) + lane([[384, 150], [446, 150]]) + box(450, 112, 128, 76, run) + glow('gx', 450, 112, 128, 76);
    const anim = [];
    files.forEach((f, i) => { const x = 60+i*125; svg += token('p'+i, f); anim.push(['p'+i, kfTravel([[x, 40], [x, 40], [310, 150]], .05+i*.12, .2+i*.12+.14)]); });
    anim.push(['gp', kfFlash(.15+files.length*.12+.05, .75)], ['gx', kfFlash(.78, .98)]);
    return { h:212, svg, anim };
  },
};

/* the scenes: builder + data + three captions */
const SCENES = {
  request:   ['call', { left:'Browser', right:'Spring Boot', lsub:'client', rsub:'server', go:'GET /tasks', back:'200 · [ ... ]' }, [['The client sends a request','Le client envoie une requête'],['The server runs your method','Le serveur exécute ta méthode'],['The response comes back','La réponse revient']]],
  hello:     ['call', { left:'Browser', right:'HelloController', go:'GET /hello', back:'"Hello!"' }, [['A GET arrives at /hello','Un GET arrive sur /hello'],['Spring calls hello()','Spring appelle hello()'],['Its return value is the answer','Sa valeur de retour est la réponse']]],
  params:    ['call', { left:'Browser', right:'helloName()', go:'/hello/Rayen?times=2', back:'Hello Rayen! ×2' }, [['The address carries values','L\'adresse transporte des valeurs'],['Spring puts them in your parameters','Spring les place dans tes paramètres'],['Your method uses them','Ta méthode les utilise']]],
  json:      ['pipe', { stations:[['Task', 'Java object'], ['Jackson', 'converts'], ['JSON', 'text']], hops:['new Task(1, …)', '{ "id": 1, … }'] }, [['Your method returns an object','Ta méthode renvoie un objet'],['Spring converts it for you','Spring le convertit pour toi'],['The client gets JSON','Le client reçoit du JSON']]],
  body:      ['pipe', { stations:[['Client', 'sends JSON'], ['@RequestBody', 'reads it'], ['NewTask', 'Java object']], hops:['{"title":"Read"}', 'title = "Read"'] }, [['JSON travels in the body','Le JSON voyage dans le corps'],['@RequestBody unpacks it','@RequestBody le déballe'],['You get a ready object','Tu obtiens un objet prêt']]],
  inject:    ['pipe', { stations:[['Spring', 'starts'], ['TaskService', '@Service bean'], ['TaskController', 'constructor']], hops:['creates', 'passes it in'] }, [['Spring starts and scans','Spring démarre et explore'],['It creates each bean once','Il crée chaque bean une fois'],['It hands them to constructors','Il les donne aux constructeurs']]],
  layers:    ['pipe', { stations:['Controller', 'Service', 'Repository', 'Database'], hops:['save(task)', 'save(task)', 'INSERT'], back:'task · id 1' }, [['Each layer passes the work down','Chaque couche transmet le travail'],['The repository talks to the database','Le repository parle à la base'],['The saved row comes back with an id','La ligne enregistrée revient avec un id']]],
  validate:  ['gate', { gate:'@Valid', inside:'add()', good:'{"title":"Read"}', ok:'201 Created', bad:'{"title":""}', no:'400' }, [['Good data passes the check','Les bonnes données passent'],['Your method runs and answers','Ta méthode s\'exécute et répond'],['Bad data is sent back with 400','Les mauvaises repartent avec 400']]],
  springjar: ['pack', { files:['your code', 'libraries', 'Tomcat'], name:'app.jar', run:'java -jar' }, [['Your code, libraries and server…','Ton code, les bibliothèques et le serveur…'],['…go into one jar','…vont dans un seul jar'],['Any computer with Java runs it','Tout ordinateur avec Java le lance']]],
  springtest:['call', { left:'Test', right:'Your app', lsub:'MockMvc', go:'POST /tasks', back:'201 ✓' }, [['The test sends a pretend request','Le test envoie une fausse requête'],['Your real code answers','Ton vrai code répond'],['The test checks the answer','Le test vérifie la réponse']]],
  compile:   ['pipe', { stations:[['Main.java', 'you write'], ['javac', 'translates'], ['Main.class', 'bytecode'], ['java Main', 'runs it']], hops:['source', 'bytecode', 'Hello!'] }, [['You write code in a .java file','Tu écris du code dans un fichier .java'],['javac checks and translates it','javac le vérifie et le traduit'],['java runs the result','java lance le résultat']]],
  variables: ['boxes', { vars:[['long cents', '1250'], ['String category', '"food"'], ['boolean done', 'true']], change:'1300' }, [['Each box has a type and a name','Chaque boîte a un type et un nom'],['You put a value inside','Tu mets une valeur dedans'],['You can replace it later','Tu peux la remplacer plus tard']]],
  loop:      ['loop', { steps:['read', 'answer', 'again'], input:['help', 'add 12 food'], exit:'quit', out:'break → Bye!' }, [['Read a command','Lire une commande'],['Answer it and go round again','Y répondre et refaire un tour'],['quit leaves the loop with break','quit sort de la boucle avec break']]],
  method:    ['call', { left:'main', right:'add(words)', go:'["add","12","food"]', back:'Saved 12.00' }, [['main calls the method by name','main appelle la méthode par son nom'],['The method does the work','La méthode fait le travail'],['The result comes back','Le résultat revient']]],
  record:    ['pipe', { stations:[['4 values', 'date, category…'], ['new Expense(…)', 'record'], ['expense', 'one object']], hops:['2026-12-22, food, 1250', 'e.cents() = 1250'] }, [['Four values belong together','Quatre valeurs vont ensemble'],['new builds one object from them','new en construit un objet'],['Read them back with e.cents()…','Relis-les avec e.cents()…']]],
  list:      ['list', { name:'List<Expense> expenses', items:['lunch', 'taxi', 'coffee'] }, [['add() puts an item at the end','add() met un élément à la fin'],['Each position has a number from 0','Chaque position a un numéro depuis 0'],['The list grows as you add','La liste grandit quand tu ajoutes']]],
  map:       ['map', { rows:[['food', '12.50'], ['transport', '30.00']], row:0, add:'+ 8.00 food', after:'20.50' }, [['Each key points to one value','Chaque clé pointe vers une valeur'],['merge finds the key…','merge trouve la clé…'],['…and adds to its total','…et ajoute à son total']]],
  exception: ['stack', { frames:[['Money.parse("abc")', 'throws'], ['add(book, words)', 'skipped'], ['main: try / catch', 'catches']], thrown:'NumberFormatException', message:'Problem: For input string: "abc"' }, [['A method throws an exception','Une méthode lance une exception'],['Java skips code until a catch','Java saute le code jusqu\'à un catch'],['The catch handles it, no crash','Le catch la gère, pas de plantage']]],
  file:      ['call', { left:'Pocket', right:'expenses.csv', lsub:'in memory', rsub:'on disk', go:'save()  2026-12-22,food,1250', back:'load()  lines → expenses' }, [['save() writes one line per expense','save() écrit une ligne par dépense'],['The file stays on disk','Le fichier reste sur le disque'],['load() reads them back at start','load() les relit au démarrage']]],
  stream:    ['filter', { items:[['Dec · food', 1], ['Nov · taxi', 0], ['Dec · coffee', 1], ['Oct · gift', 0], ['Dec · rent', 1]], gate:['filter', 'this month'], result:'toList()' }, [['stream() sends each expense','stream() envoie chaque dépense'],['filter keeps this month only','filter garde seulement ce mois'],['toList() collects the rest','toList() rassemble le reste']]],
  pyrun:     ['pipe', { stations:[['tidy.py', 'you write'], ['python3', 'reads it line by line'], ['terminal', 'output']], hops:['print("Hello")', 'Hello, Tidy!'] }, [['You write a .py file','Tu écris un fichier .py'],['Python reads and runs it at once','Python le lit et l\'exécute aussitôt'],['The output shows in the terminal','Le résultat s\'affiche dans le terminal']]],
  pyvars:    ['boxes', { vars:[['name', '"holiday.jpg"'], ['size', '2345678'], ['hidden', 'False']], change:'"notes.txt"' }, [['A name points to a value','Un nom désigne une valeur'],['Python knows the type from the value','Python connaît le type d\'après la valeur'],['= can point it somewhere else','= peut le faire pointer ailleurs']]],
  pyloop:    ['list', { name:'for path in folder.iterdir():', items:['holiday.jpg', 'invoice.pdf', 'song.mp3'] }, [['iterdir() gives each file in turn','iterdir() donne chaque fichier à tour de rôle'],['The indented block runs for each one','Le bloc décalé s\'exécute pour chacun'],['After the loop, count is complete','Après la boucle, count est complet']]],
  pyfunc:    ['call', { left:'your code', right:'category_for(path)', go:'Path("photo.JPG")', back:'"Images"' }, [['You call the function with a value','Tu appelles la fonction avec une valeur'],['def runs its block','def exécute son bloc'],['return sends the answer back','return renvoie la réponse']]],
  pydict:    ['map', { rows:[['"Images"', '3'], ['"Documents"', '2']], row:0, add:'+1 Images', after:'4' }, [['Each key points to one value','Chaque clé pointe vers une valeur'],['counts.get("Images", 0) reads it…','counts.get("Images", 0) la lit…'],['…and + 1 stores the new count','…et + 1 enregistre le nouveau compte']]],
  pyplan:    ['pipe', { stations:[['Downloads', 'your files'], ['plan()', 'decides'], ['show()', 'preview'], ['--apply', 'moves']], hops:['iterdir()', '(source, target)', 'only if you say so'] }, [['plan() looks and decides','plan() regarde et décide'],['show() prints what would happen','show() affiche ce qui se passerait'],['Nothing moves until --apply','Rien ne bouge avant --apply']]],
  pymove:    ['pipe', { stations:[['Downloads/', 'photo.jpg'], ['free_name()', 'taken? add (1)'], ['Images/', 'photo (1).jpg']], hops:['shutil.move', 'photo (1).jpg'] }, [['Each file leaves its folder','Chaque fichier quitte son dossier'],['A free name is found if needed','Un nom libre est trouvé si besoin'],['It lands safely, nothing overwritten','Il arrive sans rien écraser']]],
  pyargs:    ['pipe', { stations:[['terminal', 'tidy.py ~/Downloads --apply'], ['argparse', 'reads and checks'], ['args', '.folder  .apply']], hops:['words', 'args.apply = True'] }, [['You type options after the command','Tu tapes des options après la commande'],['argparse checks them','argparse les vérifie'],['Your code reads args.folder and args.apply','Ton code lit args.folder et args.apply']]],
  pyexcept:  ['stack', { frames:[['shutil.move(locked.pdf)', 'raises'], ['try: … in apply()', 'jumps'], ['except OSError as error', 'catches']], thrown:'PermissionError', message:'Skipped locked.pdf: Permission denied' }, [['A move fails and raises an error','Un déplacement échoue et lève une erreur'],['Python jumps out of try','Python sort du try'],['except handles it, the loop goes on','except la gère, la boucle continue']]],
  pyundo:    ['call', { left:'Tidy', right:'.tidy-undo.json', go:'json.dumps(moves)', back:'reversed(moves)' }, [['After tidying, moves are saved as JSON','Après le rangement, les déplacements sont enregistrés en JSON'],['The file waits in the folder','Le fichier attend dans le dossier'],['--undo reads it and plays it backwards','--undo le relit et le rejoue à l\'envers']]],
  pytest:    ['call', { left:'pytest', right:'tidy.py', lsub:'test_tidy.py', go:'category_for("a.JPG")', back:'"Images" ✓' }, [['pytest finds the test_ functions','pytest trouve les fonctions test_'],['They call your real code','Elles appellent ton vrai code'],['assert checks each answer','assert vérifie chaque réponse']]],
  javajar:   ['pack', { files:['Main.class', 'Expense.class', 'Money.class'], name:'pocket.jar', run:'java -jar' }, [['Your compiled classes…','Tes classes compilées…'],['…are packed into one jar','…sont rassemblées dans un jar'],['Anyone with Java runs it','Toute personne avec Java le lance']]],
};

/* HTML for one scene; animations start when it scrolls into view */
function sceneHTML(name, say, mini=false) {
  const s = SCENES[name]; if (!s) return '';
  const [kind, data, caps] = s, b = B[kind](data), id = 'sc' + (++sceneSeq), d = 6400;
  SCENE_SPECS.set(id, { anim:b.anim, d, n:caps.length });
  return `<figure class="scene ${mini ? 'mini' : ''}" id="${id}"><svg viewBox="0 0 600 ${b.h}" role="img" aria-label="${sx(caps.map(c => say(c)).join('. '))}">${b.svg}</svg>
    <figcaption>${caps.map((c, i) => `<span class="cap" data-i="${i}"><i>${i+1}</i>${sx(say(c))}</span>`).join('')}<b class="tl"><i></i></b><button class="sc-btn" aria-label="Pause"></button></figcaption></figure>`;
}
const sceneSeen = new IntersectionObserver(es => es.forEach(e => e.target._anims?.forEach(a => e.isIntersecting && !e.target.classList.contains('paused') ? a.play() : a.pause())), { threshold:.25 });
function startScenes(root=document) {
  root.querySelectorAll('.scene:not([data-on])').forEach(f => {
    f.dataset.on = 1; const spec = SCENE_SPECS.get(f.id); if (!spec) return;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { f.classList.add('still'); return; }
    const opt = { duration:spec.d, iterations:Infinity, fill:'both' }, list = [];
    for (const [id, kf] of spec.anim) { const el = f.querySelector('#'+id); if (el) list.push(el.animate(kf, opt)); }
    f.querySelectorAll('.cap').forEach((c, i) => { const a = i/spec.n, b = (i+1)/spec.n; list.push(c.animate([{ offset:0, opacity:i?.42:1 }, ...(i ? [{ offset:a-.001, opacity:.42 }, { offset:a, opacity:1 }] : []), { offset:b-.001, opacity:1 }, { offset:b, opacity:.42 }, { offset:1, opacity:i===0?1:.42 }].filter((k, j, arr) => j===0 || k.offset>=arr[j-1].offset), opt)); });
    list.push(f.querySelector('.tl i').animate([{ transform:'scaleX(0)' }, { transform:'scaleX(1)' }], { ...opt, easing:'linear' }));
    list.forEach(a => a.pause()); f._anims = list; sceneSeen.observe(f);
    f.querySelector('.sc-btn').onclick = () => { const p = f.classList.toggle('paused'); f.querySelector('.sc-btn').setAttribute('aria-label', p ? 'Play' : 'Pause'); list.forEach(a => p ? a.pause() : a.play()); };
  });
}
