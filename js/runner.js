/*
 * Run Python examples in the page. Python itself (Pyodide) loads once, in a background worker,
 * and works on a pretend home folder, so the user's real files are never touched.
 */
const PYODIDE = window.PYODIDE_URL || 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';
const PY_SETUP = `
import pathlib, shutil, sys, shlex
home = pathlib.Path.home()
for name in ["Downloads", "tidy-test"]:
    folder = home / name
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    for file, size in [("holiday.jpg", 2345678), ("invoice.pdf", 151552), ("song.mp3", 5242880), ("notes.txt", 1200),
                       ("report.docx", 48000), ("photos.zip", 900000), ("script.py", 800), (".DS_Store", 6148)]:
        with open(folder / file, "wb") as f:
            f.truncate(size)
sys.argv = ["tidy.py"] + shlex.split(ARGS)
`;
const WORKER = `
let ready;
try { importScripts('${PYODIDE}pyodide.js'); ready = loadPyodide({ indexURL: '${PYODIDE}' }); }
catch (e) { ready = Promise.reject(e); }
ready.then(() => postMessage({ t: 'ready' }), e => postMessage({ t: 'fail', s: String(e) }));
onmessage = async ({ data }) => {
  let py;
  try { py = await ready; } catch (e) { return; }
  const lines = data.stdin.split('\\n');
  py.setStdout({ batched: s => postMessage({ t: 'out', s }) });
  py.setStderr({ batched: s => postMessage({ t: 'err', s }) });
  py.setStdin({ stdin: () => { const l = lines.shift(); if (l !== undefined) postMessage({ t: 'out', s: l }); return l; } });
  try {
    const ns = py.globals.get('dict')();
    ns.set('ARGS', data.args);
    py.runPython(data.setup, { globals: ns });
    ns.set('__name__', '__main__');
    py.runPython(data.code, { globals: ns });
  } catch (e) {
    const msg = String(e.message || e);
    if (!/SystemExit: (0|None)?\\s*$/.test(msg.trim())) {
      const at = msg.split('\\n'), i = at.findIndex(l => l.includes('File "<exec>"'));
      postMessage({ t: 'err', s: (i >= 0 ? ['Traceback (most recent call last):', ...at.slice(i)] : at).join('\\n').replace(/^SystemExit: \\d+$/m, '').trim() });
    }
  }
  postMessage({ t: 'done' });
};`;
let pyWorker = null, pyState = 'idle';
function startPython(onStatus) {
  if (pyWorker) return pyWorker;
  pyWorker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
  pyState = 'loading'; onStatus?.('loading');
  return pyWorker;
}
const canRun = (code, file) => /\.py$/.test(file || '') && !/^test_/.test(file || '');
function runnerHTML(code) {
  const args = /argparse/.test(code), stdin = /input\(/.test(code), x = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  return `<div class="runner" hidden data-code="${x(code)}">
    <textarea spellcheck="false" autocapitalize="off" aria-label="${t('Your code')}">${x(code)}</textarea>
    <div class="rbar">${args ? `<label>${t('Arguments')} <input class="rargs" value="~/Downloads" spellcheck="false"></label>` : ''}${stdin ? `<label>${t('Typed answer')} <input class="rin" value="y"></label>` : ''}
      <button class="btn rgo">${ico('play','lead')}${t('Run')}</button><button class="btn alt rreset">${t('Reset')}</button></div>
    <pre class="rout" aria-live="polite"></pre><p class="rnote">${t('Runs in your browser on a pretend Downloads folder: holiday.jpg, invoice.pdf, song.mp3 and a few more. Your real files are never touched.')}</p></div>`;
}
function wireRunner(fig) {
  const r = fig.querySelector('.runner'), out = r.querySelector('.rout'), go = r.querySelector('.rgo'), ta = r.querySelector('textarea');
  fig.querySelector('.try').onclick = () => { r.hidden = !r.hidden; fig.querySelector('.try').setAttribute('aria-expanded', !r.hidden); if (!r.hidden) { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 4, 520) + 'px'; ta.focus({ preventScroll:true }); startPython(); } };
  ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); } if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) go.click(); });
  r.querySelector('.rreset').onclick = () => { ta.value = r.dataset.code; out.textContent = ''; };
  go.onclick = () => {
    const w = startPython(); out.textContent = ''; out.className = 'rout busy'; go.disabled = true;
    const print = (s, cls) => { const span = document.createElement('span'); if (cls) span.className = cls; span.textContent = s + '\n'; out.append(span); };
    if (pyState === 'loading') print(t('Loading Python, only the first time…'), 'dim');
    let stop = 0; stop = setTimeout(() => { w.terminate(); pyWorker = null; pyState = 'idle'; print(t('Stopped after 15 seconds. Is there a loop that never ends?'), 'err'); done(); }, pyState === 'ready' ? 15000 : 60000);
    const done = () => { clearTimeout(stop); go.disabled = false; out.classList.remove('busy'); if (!out.textContent.trim()) print(t('(no output)'), 'dim'); };
    w.onerror = () => { pyState = 'failed'; print(t('Python could not load here. Open the web version at medrayendridi.github.io/beanstalk-quest-play to run code.'), 'err'); done(); };
    if (pyState === 'failed') { w.onerror(); return; }
    w.onmessage = ({ data }) => {
      if (data.t === 'ready') { pyState = 'ready'; out.querySelector('.dim')?.remove(); }
      else if (data.t === 'fail') { pyState = 'failed'; print(t('Python could not load here. Open the web version at medrayendridi.github.io/beanstalk-quest-play to run code.'), 'err'); done(); }
      else if (data.t === 'out') print(data.s);
      else if (data.t === 'err') print(data.s, 'err');
      else if (data.t === 'done') done();
    };
    w.postMessage({ code: ta.value, args: r.querySelector('.rargs')?.value || '', stdin: r.querySelector('.rin')?.value || '', setup: PY_SETUP });
  };
}
