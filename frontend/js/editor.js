const FILES = {
  java: 'Main.java',
  python: 'main.py',
  c: 'main.c',
  cpp: 'main.cpp',
  javascript: 'main.js'
};

const LANG_LABELS = {
  java: 'Java (JDK 17)',
  python: 'Python 3.14',
  c: 'C (GCC 14)',
  cpp: 'C++ (GCC 14)',
  javascript: 'JavaScript (Node 22)'
};

let editor;
let lang = store.get('lang', 'java');
const settings = store.get('settings', { size: 14, wrap: false, light: false });
const starter = l => EXAMPLES[l]['Hello World'];

let workspaceFiles = store.get('files', [
  { id: 'f1', name: 'Main.java', lang: 'java', content: starter('java') }
]);
let activeFileId = store.get('activeFileId', workspaceFiles[0]?.id || 'f1');

function getActiveFile() {
  return workspaceFiles.find(f => f.id === activeFileId) || workspaceFiles[0];
}

function saveWorkspace() {
  store.set('files', workspaceFiles);
  store.set('activeFileId', activeFileId);
}

function applySettings() {
  document.body.classList.toggle('light', settings.light);
  editor?.updateOptions({
    fontSize: settings.size,
    wordWrap: settings.wrap ? 'on' : 'off'
  });
  window.monaco?.editor.setTheme(settings.light ? 'vs' : 'vs-dark');
  $('sb-font').textContent = `${settings.size}px`;
  store.set('settings', settings);
}

function setLang(l) {
  lang = l;
  store.set('lang', l);
  $('lang').value = l;
  $('sb-lang').textContent = LANG_LABELS[l] || l;
  const f = getActiveFile();
  if (f) {
    f.lang = l;
    $('file').textContent = f.name;
    saveWorkspace();
  }
  if (editor && window.monaco) {
    monaco.editor.setModelLanguage(editor.getModel(), l === 'cpp' ? 'cpp' : l);
  }
}

function openFile(id) {
  const f = workspaceFiles.find(x => x.id === id);
  if (!f) return;
  activeFileId = f.id;
  lang = f.lang;
  $('lang').value = f.lang;
  $('file').textContent = f.name;
  $('sb-lang').textContent = LANG_LABELS[f.lang] || f.lang;
  if (editor && window.monaco) {
    monaco.editor.setModelLanguage(editor.getModel(), f.lang === 'cpp' ? 'cpp' : f.lang);
    editor.setValue(f.content);
  }
  saveWorkspace();
  renderTabs();
  renderSidebar();
}

function loadEditor(ready) {
  const base = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs';
  const s = document.createElement('script');
  s.src = base + '/loader.js';
  s.onerror = () => {
    $('editor').textContent = 'The editor could not load. Check your connection and reload.';
  };
  s.onload = () => {
    require.config({ paths: { vs: base } });
    require(['vs/editor/editor.main'], () => {
      $('editor').textContent = '';
      editor = monaco.editor.create($('editor'), {
        automaticLayout: true,
        autoIndent: 'full',
        autoClosingBrackets: 'always',
        folding: true,
        lineNumbers: 'on',
        minimap: { enabled: false },
        scrollBeyondLastLine: false
      });

      editor.onDidChangeModelContent(() => {
        const f = getActiveFile();
        if (f) {
          f.content = editor.getValue();
          saveWorkspace();
        }
        monaco.editor.setModelMarkers(editor.getModel(), 'run', []);
      });

      editor.onDidChangeCursorPosition(e => {
        $('sb-pos').textContent = `Ln ${e.position.lineNumber}, Col ${e.position.column}`;
      });

      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, run);
      applySettings();
      openFile(activeFileId);
      ready();
    });
  };
  document.head.append(s);
}

function markError(text) {
  if (!editor || !window.monaco) return;
  const m = lang === 'python'
    ? [...text.matchAll(/line (\d+)/g)].pop()
    : text.match(/(?:Main\.java|main\.c|main\.cpp|main\.js):(\d+)/);
  const n = m && Math.min(+m[1], editor.getModel().getLineCount());
  if (n) {
    monaco.editor.setModelMarkers(editor.getModel(), 'run', [{
      startLineNumber: n,
      endLineNumber: n,
      startColumn: 1,
      endColumn: 999,
      message: text,
      severity: 8
    }]);
  }
}
