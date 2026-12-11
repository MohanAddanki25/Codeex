let pendingAICode = null;

function extractCodeBlock(text) {
  const m = text.match(/```[\w+-]*\n([\s\S]*?)```/);
  return m ? m[1].trim() : null;
}

async function runAI(action) {
  if (!editor) return;
  const source = editor.getValue();
  if (!source.trim()) return toast('Write some code first.');

  const out = $('ai-out');
  out.textContent = 'Thinking…';
  $('ai-apply-bar').hidden = true;
  pendingAICode = null;

  try {
    const r = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        language: lang,
        source,
        error: $('err').textContent || '',
        target_language: $('ai-target').value
      })
    });
    const d = await r.json();
    if (!r.ok) {
      out.textContent = typeof d.detail === 'string' ? d.detail : 'AI request failed.';
      return;
    }
    out.textContent = d.response;
    const code = extractCodeBlock(d.response);
    if (code && ['fix', 'optimize', 'convert'].includes(action)) {
      pendingAICode = code;
      $('ai-apply-bar').hidden = false;
    }
  } catch {
    out.textContent = 'Could not reach the AI service.';
  }
}

document.querySelectorAll('[data-ai]').forEach(b => {
  b.onclick = () => runAI(b.dataset.ai);
});

$('ai-apply').onclick = () => {
  if (!pendingAICode || !editor) return;
  editor.executeEdits('ai', [{
    range: editor.getModel().getFullModelRange(),
    text: pendingAICode
  }]);
  $('ai-apply-bar').hidden = true;
  pendingAICode = null;
  toast('Applied AI suggestion.');
};

$('ai-dismiss').onclick = () => {
  $('ai-apply-bar').hidden = true;
  pendingAICode = null;
};
