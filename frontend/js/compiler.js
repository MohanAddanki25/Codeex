let running=false;
async function run(){
  if(running||!editor)return;
  const source=editor.getValue();
  const fail=m=>{$('err').textContent=m;$('meta').textContent='Not completed';tab('err')};
  if(!source.trim())return fail('The editor is empty. Write some code first.');
  running=true;$('run').disabled=true;$('run').textContent='Running…';
  $('out').textContent=$('err').textContent='';$('meta').textContent='Running…';
  try{
    const r=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({language:lang,source,stdin:$('stdin').value}),signal:AbortSignal.timeout(60000)});
    const d=await r.json();
    if(!r.ok)return fail(typeof d.detail==='string'?d.detail:'The code or input is invalid or too large (limit 64 KB).');
    const errors=[d.compile_output,d.stderr,d.message].filter(Boolean).join('\n');
    const ok=d.status_id===3;
    $('out').textContent=d.stdout||'(no output)';
    $('err').textContent=ok?errors:d.status+'\n'+errors;
    $('meta').textContent=`${d.status}, ${d.time??'–'} s, ${d.memory??'–'} KB`;
    if(!ok)markError(errors);
    tab(ok?'out':'err');store.set('runs',store.get('runs',0)+1);
  }catch{fail(navigator.onLine?'No valid response from the CodeX server. Check that it is running.':'You are offline.')}
  finally{running=false;$('run').disabled=false;$('run').textContent='Run'}
}
