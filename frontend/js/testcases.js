let testCases = store.get('testcases', [
  { id: 1, input: '', expected: 'Hello, World!', actual: '', status: 'Pending' }
]);

function saveTestCases() {
  store.set('testcases', testCases);
}

function renderTestCases() {
  const list = $('tc-list');
  list.textContent = '';
  let passed = 0;

  testCases.forEach((tc, idx) => {
    if (tc.status === 'Passed') passed++;
    const card = el('div', null, null, 'tc-card');
    const head = el('div', null, null, 'tc-head');
    head.append(el('strong', `Case #${idx + 1}`));

    const cls = tc.status === 'Passed' ? 'tc-pass' : tc.status === 'Failed' ? 'tc-fail' : 'tc-err';
    head.append(el('span', tc.status, null, `tc-status ${cls}`));
    head.append(el('span', '', null, 'grow'));
    head.append(el('button', 'Run', () => runSingleTestCase(tc.id)));
    head.append(el('button', 'Delete', () => {
      testCases = testCases.filter(x => x.id !== tc.id);
      saveTestCases();
      renderTestCases();
    }));

    const grid = el('div', null, null, 'tc-grid');
    const inArea = document.createElement('textarea');
    inArea.placeholder = 'Input (stdin)';
    inArea.value = tc.input;
    inArea.oninput = e => { tc.input = e.target.value; saveTestCases(); };

    const expArea = document.createElement('textarea');
    expArea.placeholder = 'Expected Output';
    expArea.value = tc.expected;
    expArea.oninput = e => { tc.expected = e.target.value; saveTestCases(); };

    grid.append(inArea, expArea);
    card.append(head, grid);
    if (tc.actual) {
      card.append(el('pre', `Actual:\n${tc.actual}`, null, 'file-label'));
    }
    list.append(card);
  });

  $('tc-summary').textContent = testCases.length
    ? `${passed}/${testCases.length} Passed`
    : 'No test cases';
}

async function runSingleTestCase(id) {
  const tc = testCases.find(x => x.id === id);
  if (!tc || !editor) return;
  const source = editor.getValue();
  if (!source.trim()) return toast('The editor is empty.');

  tc.status = 'Running…';
  renderTestCases();
  try {
    const d = await executeCode(lang, source, tc.input);
    const out = (d.stdout || '').trim();
    const exp = (tc.expected || '').trim();
    tc.actual = out;
    if (d.status_id === 5) tc.status = 'Time Limit Exceeded';
    else if (d.status_id !== 3) tc.status = d.status || 'Runtime Error';
    else tc.status = out === exp ? 'Passed' : 'Failed';
  } catch (e) {
    tc.status = 'Error';
    tc.actual = e.message || 'Execution failed';
  }
  saveTestCases();
  renderTestCases();
}

async function runAllTestCases() {
  for (const tc of testCases) {
    await runSingleTestCase(tc.id);
  }
}

$('tc-add').onclick = () => {
  testCases.push({ id: Date.now(), input: '', expected: '', actual: '', status: 'Pending' });
  saveTestCases();
  renderTestCases();
};
$('tc-run-all').onclick = runAllTestCases;
renderTestCases();
