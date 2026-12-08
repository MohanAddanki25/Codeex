const el=(tag,text,onclick)=>Object.assign(document.createElement(tag),{textContent:text,onclick});
const programs=()=>store.get('programs',[]);
function openCode(l,src){code[l]=src;store.set('code',code);setLang(l);show('Online Compiler')}
const PAGES={
 'Dashboard':p=>p.append(el('p',`Saved programs: ${programs().length}`),el('p',`Completed runs: ${store.get('runs',0)}`),el('button','Open compiler',()=>show('Online Compiler'))),
 'Online Compiler':null,
 'My Programs':p=>{const all=programs();if(!all.length)p.append(el('p','No saved programs yet. Use Save in the top bar.'));
   all.forEach((x,i)=>{const d=el('div','');d.append(el('button',`${x.name} (${x.lang})`,()=>openCode(x.lang,x.src)),el('button','Delete',()=>{all.splice(i,1);store.set('programs',all);show('My Programs')}));p.append(d)})},
 'Code Examples':p=>{for(const [l,set] of Object.entries(EXAMPLES)){p.append(el('h3',FILES[l]));for(const [n,s] of Object.entries(set))p.append(el('button',n,()=>openCode(l,s)))}},
 'Documentation':p=>['Press Ctrl+Enter (Cmd+Enter on Mac) to run.','Type all input in the Input tab before running.','Java programs need a public class named Main.','Limits: 5 s CPU, 10 s total, 256 MB memory.'].forEach(t=>p.append(el('p',t))),
 'Settings':p=>{const field=(name,type,key)=>{const l=el('p',name+' '),i=el('input','');i.type=type;i[type==='checkbox'?'checked':'value']=settings[key];
   i.onchange=()=>{settings[key]=type==='checkbox'?i.checked:Math.min(28,Math.max(10,+i.value||14));applySettings()};l.append(i);p.append(l)};
   field('Font size','number','size');field('Word wrap','checkbox','wrap');field('Light theme','checkbox','light')}};
function show(name){const home=name==='Online Compiler';$('compiler').hidden=!home;$('page').hidden=home;$('side').classList.remove('open');
  for(const b of $('side').children)b.classList.toggle('on',b.textContent===name);
  if(!home){$('page').replaceChildren(el('h2',name));PAGES[name]($('page'))}}
Object.keys(PAGES).forEach(n=>$('side').append(el('button',n,()=>editor?show(n):toast('Editor is still loading.'))));
$('menu').onclick=()=>$('side').classList.toggle('open');
$('theme').onclick=()=>{settings.light=!settings.light;applySettings()};
$('stdin').value=store.get('stdin','');$('stdin').oninput=e=>store.set('stdin',e.target.value);
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$('copyOut').onclick=()=>copy($('out').textContent);
$('clearOut').onclick=()=>{$('out').textContent=$('err').textContent=$('meta').textContent=''};
applySettings();tab('stdin');show('Online Compiler');
loadEditor(()=>{
  const replace=text=>editor.executeEdits('app',[{range:editor.getModel().getFullModelRange(),text}]);
  $('run').onclick=run;
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}});
  $('lang').onchange=e=>{setLang(e.target.value);show('Online Compiler')};
  $('reset').onclick=()=>{replace(starter(lang));toast('Reset. Ctrl+Z undoes it.')};
  $('clear').onclick=()=>replace('');
  $('copy').onclick=()=>copy(editor.getValue());
  $('save').onclick=()=>{store.set('programs',[{name:`${FILES[lang]}, ${new Date().toLocaleString()}`,lang,src:editor.getValue()},...programs()]);toast('Saved to My Programs')};
  $('download').onclick=()=>{const a=el('a','');a.href=URL.createObjectURL(new Blob([editor.getValue()]));a.download=FILES[lang];a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
  $('upload').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    const l={java:'java',py:'python',c:'c'}[f.name.split('.').pop()];
    if(!l||f.size>65536)return toast('Choose a .java, .py or .c file under 64 KB.');openCode(l,await f.text())};
  $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('compiler').requestFullscreen?.();
});
