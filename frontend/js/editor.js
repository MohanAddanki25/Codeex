const FILES={java:'Main.java',python:'main.py',c:'main.c'};
const code=store.get('code',{});
let editor, lang=store.get('lang','java');
const settings=store.get('settings',{size:14,wrap:false,light:false});
const starter=l=>EXAMPLES[l]['Hello World'];
function applySettings(){document.body.classList.toggle('light',settings.light);
  editor?.updateOptions({fontSize:settings.size,wordWrap:settings.wrap?'on':'off'});
  window.monaco?.editor.setTheme(settings.light?'vs':'vs-dark');store.set('settings',settings)}
function setLang(l){lang=l;store.set('lang',l);$('lang').value=l;$('file').textContent=FILES[l];
  monaco.editor.setModelLanguage(editor.getModel(),l);editor.setValue(code[l]??starter(l))}
function loadEditor(ready){
  const base='https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs';
  const s=document.createElement('script');s.src=base+'/loader.js';
  s.onerror=()=>$('editor').textContent='The editor could not load. Check your connection and reload.';
  s.onload=()=>{require.config({paths:{vs:base}});require(['vs/editor/editor.main'],()=>{
    $('editor').textContent='';
    editor=monaco.editor.create($('editor'),{automaticLayout:true,autoIndent:'full',autoClosingBrackets:'always',minimap:{enabled:false}});
    const snippets={java:['sout','System.out.println($0);'],python:['for','for ${1:i} in range(${2:n}):\n\t$0'],c:['printf','printf("$1\\n");']};
    for(const [l,[label,text]] of Object.entries(snippets))monaco.languages.registerCompletionItemProvider(l,{provideCompletionItems:(m,p)=>{
      const w=m.getWordUntilPosition(p);return{suggestions:[{label,insertText:text,kind:27,insertTextRules:4,range:new monaco.Range(p.lineNumber,w.startColumn,p.lineNumber,w.endColumn)}]}}});
    editor.onDidChangeModelContent(()=>{code[lang]=editor.getValue();store.set('code',code);monaco.editor.setModelMarkers(editor.getModel(),'run',[])});
    editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,run);
    setLang(lang);applySettings();ready()})};
  document.head.append(s)}
function markError(text){
  const m=lang==='python'?[...text.matchAll(/line (\d+)/g)].pop():text.match(/(?:Main\.java|main\.c):(\d+)/);
  const n=m&&Math.min(+m[1],editor.getModel().getLineCount());
  if(n)monaco.editor.setModelMarkers(editor.getModel(),'run',[{startLineNumber:n,endLineNumber:n,startColumn:1,endColumn:999,message:text,severity:8}])}
