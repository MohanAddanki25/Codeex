let currentSideTab = 'files';

function renderTabs() {
  const bar = $('tabs');
  bar.textContent = '';
  workspaceFiles.forEach(f => {
    const item = el('div', null, () => openFile(f.id), 'tab-item' + (f.id === activeFileId ? ' active' : ''));
    item.append(el('span', f.name));
    if (workspaceFiles.length > 1) {
      const close = el('button', '×', async e => {
        e.stopPropagation();
        if (await confirmModal(`Delete ${f.name}?`)) {
          workspaceFiles = workspaceFiles.filter(x => x.id !== f.id);
          if (activeFileId === f.id) activeFileId = workspaceFiles[0].id;
          saveWorkspace();
          openFile(activeFileId);
        }
      }, 'tab-close');
      item.append(close);
    }
    bar.append(item);
  });
}

function renderSidebar() {
  const body = $('side-body');
  body.textContent = '';

  if (currentSideTab === 'files') {
    workspaceFiles.forEach(f => {
      const row = el('div', null, () => openFile(f.id), 'side-item' + (f.id === activeFileId ? ' active' : ''));
      row.append(el('span', f.name));
      const actions = el('div', null, null, 'actions');
      actions.append(el('button', 'Rename', e => {
        e.stopPropagation();
        const name = prompt('New file name:', f.name);
        if (name && name.trim()) {
          f.name = name.trim();
          saveWorkspace();
          renderTabs();
          renderSidebar();
          if (f.id === activeFileId) $('file').textContent = f.name;
        }
      }));
      row.append(actions);
      body.append(row);
    });
  } else if (currentSideTab === 'examples') {
    for (const [l, items] of Object.entries(EXAMPLES)) {
      body.append(el('strong', LANG_LABELS[l] || l));
      for (const [name, src] of Object.entries(items)) {
        body.append(el('div', name, () => {
          setLang(l);
          editor.setValue(src);
          toast(`Loaded ${name}`);
        }, 'side-item'));
      }
    }
  } else if (currentSideTab === 'history') {
    const history = store.get('history', []);
    if (!history.length) {
      body.append(el('p', 'No runs yet.'));
    } else {
      history.forEach(h => {
        body.append(el('div', `${h.time} · ${h.lang} · ${h.status}`, null, 'side-item'));
      });
    }
  } else if (currentSideTab === 'docs') {
    [
      'Shortcuts: Ctrl+Enter to Run, Ctrl+B to toggle sidebar, Shift+Alt+F to format.',
      'Input: Type all stdin in the Input tab before clicking Run.',
      'Java: Public class must be named Main.',
      'Limits: 5s CPU, 10s wall time, 256 MB memory, 64 KB output.'
    ].forEach(t => body.append(el('p', t)));
  }
}

document.querySelectorAll('[data-side]').forEach(b => {
  b.onclick = () => {
    currentSideTab = b.dataset.side;
    document.querySelectorAll('[data-side]').forEach(x => x.classList.toggle('on', x === b));
    renderSidebar();
  };
});

$('menu').onclick = () => $('side').classList.toggle('collapsed');
$('theme').onclick = () => { settings.light = !settings.light; applySettings(); };
$('fontInc').onclick = () => { settings.size = Math.min(24, settings.size + 1); applySettings(); };
$('fontDec').onclick = () => { settings.size = Math.max(10, settings.size - 1); applySettings(); };
$('format').onclick = () => editor?.getAction('editor.action.formatDocument')?.run();
$('cancel').onclick = () => currentAbort?.abort();
$('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('compiler').requestFullscreen?.();

$('new-file').onclick = () => {
  const ext = { java: 'java', python: 'py', c: 'c', cpp: 'cpp', javascript: 'js' }[lang] || 'txt';
  const id = 'f' + Date.now();
  const f = { id, name: `untitled_${workspaceFiles.length + 1}.${ext}`, lang, content: starter(lang) };
  workspaceFiles.push(f);
  saveWorkspace();
  openFile(id);
};

$('stdin').value = store.get('stdin', '');
$('stdin').oninput = e => store.set('stdin', e.target.value);

document.querySelectorAll('[data-tab]').forEach(b => {
  b.onclick = () => tab(b.dataset.tab);
});

$('copyOut').onclick = () => copy($('out').textContent || $('err').textContent);
$('clearOut').onclick = () => {
  $('out').textContent = '';
  $('err').textContent = '';
  $('meta').textContent = '';
};

// Resizable splitter
let dragging = false;
$('splitter').onmousedown = () => { dragging = true; };
window.onmousemove = e => {
  if (!dragging) return;
  const h = window.innerHeight - e.clientY - 24;
  if (h >= 100 && h <= window.innerHeight - 200) {
    $('console-wrap').style.height = h + 'px';
  }
};
window.onmouseup = () => { dragging = false; };

applySettings();
tab('stdin');
renderTabs();
renderSidebar();

loadEditor(() => {
  const replace = text => editor.executeEdits('app', [{ range: editor.getModel().getFullModelRange(), text }]);
  $('run').onclick = run;
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); $('side').classList.toggle('collapsed'); }
  });
  $('lang').onchange = e => setLang(e.target.value);
  $('reset').onclick = async () => {
    if (await confirmModal('Reset current file to starter template?')) {
      replace(starter(lang));
      toast('Reset. Ctrl+Z undoes it.');
    }
  };
  $('save').onclick = () => { saveWorkspace(); toast('Workspace saved.'); };
  $('clear').onclick = () => replace('');
  $('copy').onclick = () => copy(editor.getValue());
  $('download').onclick = () => {
    const f = getActiveFile();
    const a = el('a', '');
    a.href = URL.createObjectURL(new Blob([editor.getValue()]));
    a.download = f ? f.name : FILES[lang];
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('upload').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const ext = file.name.split('.').pop();
    const l = { java: 'java', py: 'python', c: 'c', cpp: 'cpp', js: 'javascript' }[ext];
    if (!l || file.size > 65536) return toast('Choose a .java, .py, .c, .cpp, or .js file under 64 KB.');
    const id = 'f' + Date.now();
    workspaceFiles.push({ id, name: file.name, lang: l, content: await file.text() });
    saveWorkspace();
    openFile(id);
  };
});
