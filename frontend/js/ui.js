const $ = id => document.getElementById(id);
const store = {get:(k,d)=>{try{return JSON.parse(localStorage.getItem('codex.'+k))??d}catch{return d}},
  set:(k,v)=>{try{localStorage.setItem('codex.'+k,JSON.stringify(v))}catch{toast('Browser storage is unavailable.')}}};
function toast(m){$('toast').textContent=m;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').textContent='',3000)}
function tab(name){for(const b of document.querySelectorAll('[data-tab]')){b.classList.toggle('on',b.dataset.tab===name);$(b.dataset.tab).hidden=b.dataset.tab!==name}}
const copy = t => navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>toast('Copy was blocked.'));
