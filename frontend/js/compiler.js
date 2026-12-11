let running = false;
let currentAbort = null;

async function executeCode(language, source, stdin, signal) {
  const r = await fetch('/api/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language, source, stdin }),
    signal: signal || AbortSignal.timeout(60000)
  });
  const d = await r.json();
  if (!r.ok) {
    throw new Error(typeof d.detail === 'string' ? d.detail : 'Request failed.');
  }
  return d;
}

async function run() {
  if (running || !editor) return;
  const source = editor.getValue();
  const fail = m => {
    $('err').textContent = m;
    $('meta').textContent = 'Not completed';
    $('sb-status').textContent = 'Error';
    tab('err');
  };
  if (!source.trim()) return fail('The editor is empty. Write some code first.');

  running = true;
  currentAbort = new AbortController();
  $('run').disabled = true;
  $('run').textContent = 'Running…';
  $('cancel').hidden = false;
  $('out').textContent = '';
  $('err').textContent = '';
  $('meta').textContent = 'Running…';
  $('sb-status').textContent = 'Running…';

  try {
    const timer = setTimeout(() => currentAbort?.abort(), 60000);
    const d = await executeCode(lang, source, $('stdin').value, currentAbort.signal);
    clearTimeout(timer);

    const errors = [d.compile_output, d.stderr, d.message].filter(Boolean).join('\n');
    const ok = d.status_id === 3;
    $('out').textContent = d.stdout || '(no output)';
    $('err').textContent = ok ? errors : d.status + (errors ? '\n' + errors : '');
    const timeStr = d.time != null ? `${d.time} s` : '–';
    const memStr = d.memory != null ? `${d.memory} KB` : '–';
    $('meta').textContent = `${d.status}, ${timeStr}, ${memStr}`;
    $('sb-status').textContent = d.status;

    if (!ok) markError(errors);
    tab(ok ? 'out' : 'err');

    const history = store.get('history', []);
    history.unshift({
      time: new Date().toLocaleTimeString(),
      lang,
      status: d.status,
      ok
    });
    store.set('history', history.slice(0, 20));
    if (currentSideTab === 'history') renderSidebar();
  } catch (e) {
    if (e.name === 'AbortError') {
      fail('Execution cancelled.');
    } else if (e.message && e.message !== 'Failed to fetch') {
      fail(e.message);
    } else {
      fail(navigator.onLine
        ? 'No valid response from the CodeX server. Check that it is running.'
        : 'You are offline.');
    }
  } finally {
    running = false;
    currentAbort = null;
    $('run').disabled = false;
    $('run').textContent = '▶ Run';
    $('cancel').hidden = true;
  }
}
