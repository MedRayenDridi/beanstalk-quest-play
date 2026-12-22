/*
 * The app each course builds: a short demo of the finished program, and its features with the chapter
 * that adds each one. Demo outputs come from running the finished projects in examples/.
 */
const PROJECTS = {
  spring: {
    name: 'Tasks API', file: 'examples/tasks-api', prompt: '$',
    pitch: L('A real web API for a to-do list. It saves tasks in a database, answers in JSON, and explains its errors.', 'Une vraie API web de liste de tâches. Elle enregistre les tâches dans une base, répond en JSON et explique ses erreurs.'),
    demo: [
      { say: L('Start the server', 'Démarrer le serveur'), cmd: './mvnw spring-boot:run', out: 'Started TasksApplication in 2.1 seconds' },
      { say: L('Add a task', 'Ajouter une tâche'), cmd: `curl -X POST localhost:8080/tasks -H "Content-Type: application/json" -d '{"title":"Learn Spring"}'`, out: '{"title":"Learn Spring","done":false,"id":1}' },
      { say: L('Finish it', 'La terminer'), cmd: 'curl -X PUT localhost:8080/tasks/1/done', out: '{"title":"Learn Spring","done":true,"id":1}' },
      { say: L('A clear error', 'Une erreur claire'), cmd: 'curl -i localhost:8080/tasks/99', out: 'HTTP/1.1 404 Not Found' },
    ],
    features: [
      [2, L('Answers web requests', 'Répond aux requêtes web')],
      [4, L('Sends tasks as JSON', 'Envoie les tâches en JSON')],
      [5, L('Adds tasks with POST, and checks them', 'Ajoute des tâches avec POST, et les vérifie')],
      [7, L('Saves them in a database', 'Les enregistre dans une base de données')],
      [8, L('Clear 404 and 400 errors', 'Erreurs 404 et 400 claires')],
      [9, L('Finishes and deletes tasks', 'Termine et supprime des tâches')],
      [10, L('Automatic tests', 'Tests automatiques')],
      [11, L('Ships as one file', 'Livrée en un seul fichier')],
    ],
  },
  java: {
    name: 'Pocket', file: 'examples/java-pocket', prompt: '>',
    pitch: L('An expense tracker for your terminal. Type what you spent, see totals by category and by month. Everything is saved in a file.', 'Un suivi de dépenses pour ton terminal. Tape ce que tu as dépensé, vois les totaux par catégorie et par mois. Tout est enregistré dans un fichier.'),
    demo: [
      { say: L('Save expenses', 'Enregistrer des dépenses'), cmd: 'add 4.50 food Coffee', out: 'Saved 4.50 in food' },
      { say: L('Save expenses', 'Enregistrer des dépenses'), cmd: 'add 12.90 transport Train ticket', out: 'Saved 12.90 in transport' },
      { say: L('See every expense', 'Voir chaque dépense'), cmd: 'list', out: '2026-12-22  food           4.50  Coffee\n2026-12-22  transport     12.90  Train ticket' },
      { say: L('Totals by category', 'Totaux par catégorie'), cmd: 'total', out: 'food           4.50\ntransport     12.90\ntotal         17.40' },
      { say: L('Help when you mistype', 'De l\'aide si tu te trompes'), cmd: 'totl', out: 'Unknown command. Type help.' },
    ],
    features: [
      [1, L('Exact money amounts', 'Montants exacts')],
      [2, L('Reads your commands', 'Lit tes commandes')],
      [4, L('Each expense is a record', 'Chaque dépense est un record')],
      [5, L('Lists every expense', 'Liste chaque dépense')],
      [6, L('Totals by category', 'Totaux par catégorie')],
      [7, L('Friendly errors, no crashes', 'Erreurs aimables, sans plantage')],
      [8, L('Saved in a CSV file', 'Enregistré dans un fichier CSV')],
      [9, L('Totals for this month', 'Totaux du mois')],
      [10, L('Runs from one jar', 'Se lance depuis un seul jar')],
    ],
  },
  python: {
    name: 'Tidy', file: 'examples/python-tidy', prompt: '$',
    pitch: L('Tidies a messy folder like Downloads: each file goes into Images, Documents, Audio… It shows a preview first and can undo everything.', 'Range un dossier en désordre comme Downloads : chaque fichier va dans Images, Documents, Audio… Il montre d\'abord un aperçu et peut tout annuler.'),
    demo: [
      { say: L('Preview first', 'D\'abord un aperçu'), cmd: 'python3 tidy.py ~/Downloads', out: 'holiday.jpg                              -> Images/  (2 MB)\ninvoice.pdf                              -> Documents/  (148 KB)\nnotes.txt                                -> Documents/  (1 KB)\nphotos.zip                               -> Archives/  (879 KB)\nreport.docx                              -> Documents/  (47 KB)\nsong.mp3                                 -> Audio/  (5 MB)\n\nArchives     1 file(s)\nAudio        1 file(s)\nDocuments    3 file(s)\nImages       1 file(s)\n6 file(s), 8 MB in total\n\nThis was a preview. Add --apply to move the files.' },
      { say: L('Move the files', 'Déplacer les fichiers'), cmd: 'python3 tidy.py ~/Downloads --apply', out: 'Moved 6 file(s). Run with --undo to put them back.' },
      { say: L('The result', 'Le résultat'), cmd: 'ls ~/Downloads', out: 'Archives  Audio  Documents  Images' },
      { say: L('Changed your mind?', 'Tu as changé d\'avis ?'), cmd: 'python3 tidy.py ~/Downloads --undo', out: 'Put back 6 file(s).' },
    ],
    features: [
      [2, L('Looks at every file in a folder', 'Regarde chaque fichier d\'un dossier')],
      [3, L('Readable sizes like 2 MB', 'Tailles lisibles comme 2 MB')],
      [4, L('Sorts files by type', 'Trie les fichiers par type')],
      [5, L('Shows a preview before moving', 'Montre un aperçu avant de déplacer')],
      [6, L('Moves files without overwriting', 'Déplace sans rien écraser')],
      [7, L('Options like --apply', 'Des options comme --apply')],
      [8, L('Friendly errors', 'Erreurs aimables')],
      [9, L('Undo everything', 'Tout annuler')],
      [10, L('Automatic tests', 'Tests automatiques')],
    ],
  },
};

/* A terminal that types each command, shows its answer, and loops. */
function playDemo(box) {
  const P = PROJECTS[box.dataset.p], screen = box.querySelector('.term-body'), steps = box.querySelectorAll('.term-steps button');
  const esc = s => s.replace(/[&<>]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' }[c]));
  const line = s => `<div class="tcmd"><span class="pr">${P.prompt}</span> ${esc(s.cmd)}</div><div class="tout">${esc(s.out)}</div>`;
  const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (quiet) { screen.innerHTML = P.demo.map(line).join(''); return; }
  let run = (box._run = (box._run || 0) + 1);
  const alive = () => run === box._run && box.isConnected;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const go = async from => {
    run = box._run = box._run + 1;
    for (let k = from; alive(); k = (k + 1) % P.demo.length) {
      const s = P.demo[k];
      if (k === 0 || k === from) screen.innerHTML = '';
      steps.forEach(b => b.setAttribute('aria-pressed', b.textContent === pick(s.say)));
      const row = document.createElement('div'); row.className = 'tcmd'; row.innerHTML = `<span class="pr">${P.prompt}</span> <span class="ty"></span><i class="caret"></i>`; screen.append(row); screen.scrollTop = 1e6;
      const ty = row.querySelector('.ty');
      for (let c = 1; c <= s.cmd.length && alive(); c++) { ty.textContent = s.cmd.slice(0, c); await wait(s.cmd.length > 40 ? 18 : 38); }
      await wait(380); if (!alive()) return;
      row.querySelector('.caret').remove();
      const out = document.createElement('div'); out.className = 'tout'; screen.append(out);
      for (const l of s.out.split('\n')) { out.textContent += (out.textContent ? '\n' : '') + l; screen.scrollTop = 1e6; await wait(70); }
      screen.scrollTop = 1e6;
      await wait(2200);
      if (k === P.demo.length - 1) await wait(600);
    }
  };
  steps.forEach(b => b.onclick = () => go(P.demo.findIndex(d => pick(d.say) === b.textContent)));
  go(0);
}
