const $ = id => document.getElementById(id);

const store = {
  get: (k, d) => {
    try { return JSON.parse(localStorage.getItem('codex.' + k)) ?? d; }
    catch { return d; }
  },
  set: (k, v) => {
    try { localStorage.setItem('codex.' + k, JSON.stringify(v)); }
    catch { toast('Browser storage is unavailable.'); }
  }
};

function el(tag, text, onclick, cls) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = text;
  if (onclick) node.onclick = onclick;
  if (cls) node.className = cls;
  return node;
}

function toast(msg) {
  $('toast').textContent = msg;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { $('toast').textContent = ''; }, 3000);
}

function tab(name) {
  for (const b of document.querySelectorAll('[data-tab]')) {
    b.classList.toggle('on', b.dataset.tab === name);
  }
  for (const id of ['stdin', 'out', 'err', 'tests', 'ai']) {
    $(id).hidden = id !== name;
  }
}

const copy = t => navigator.clipboard.writeText(t).then(
  () => toast('Copied to clipboard'),
  () => toast('Copy was blocked by browser.')
);

function confirmModal(msg) {
  return new Promise(resolve => {
    $('modal-msg').textContent = msg;
    $('modal').hidden = false;
    const cleanup = res => {
      $('modal').hidden = true;
      $('modal-ok').onclick = null;
      $('modal-cancel').onclick = null;
      resolve(res);
    };
    $('modal-ok').onclick = () => cleanup(true);
    $('modal-cancel').onclick = () => cleanup(false);
  });
}
