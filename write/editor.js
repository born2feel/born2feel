(() => {
 const $ = id => document.getElementById(id);
 const key = 'journal.draft.v1';
 const fields = ['title','body','langChoice','tag'];
 let draft = {};
 try { draft = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
 for (const field of fields) if (draft[field]) $(field).value = draft[field];
 function save(){
   for (const field of fields) draft[field] = $(field).value;
   try {
     localStorage.setItem(key, JSON.stringify(draft));
     $('state').textContent='Черновик сохранён в этом браузере';
   } catch { $('state').textContent='Браузер не сохранил черновик. Скопируй его до выхода.'; }
 }
 $('editor').oninput=save;
 $('clear').onclick=()=>{
   if (!confirm('Удалить локальный черновик? Опубликованные записи сохранятся.')) return;
   draft={}; $('editor').reset();
   try {localStorage.removeItem(key);} catch {}
   $('state').textContent='';
 };
 function review(on){
   $('editor').hidden=on;
   $('review').hidden=!on;
   window.scrollTo(0,0);
 }
 $('edit').onclick=()=>review(false);
 $('editor').onsubmit=e=>{
   e.preventDefault();
   if (!$('title').value.trim() || !$('body').value.trim()) {
     $('state').textContent='Заполни заголовок и текст.'; return;
   }
   draft.id ||= Date.now().toString(36);
   save();
   const now = new Date();
   const day = [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')];
   const lang=draft.langChoice;
   const dir=lang==='ru'?'ru/journal/':'journal/';
   const filename=dir+draft.id+'/index.html';
   const meta={layout:'note',kind:'note',locale:lang,stamp:now.toISOString(),day:day.reverse().join('.'),title:draft.title.trim(),label:draft.tag.trim()||'NOTES',message:draft.body.trim()};
   $('backup').value='---\n'+Object.entries(meta).map(([k,v])=>k+': '+JSON.stringify(v).replace(/[\u0085\u2028\u2029]/g,' ')).join('\n')+'\n---\n';
   const preview=$('preview');
   preview.querySelector('h1').textContent=meta.title;
   preview.querySelector('time').textContent=meta.day+' / '+meta.label;
   const p=document.createElement('p');p.textContent=meta.message;
   preview.querySelector('div').replaceChildren(p);
   $('file').textContent=filename;
   $('open').href='https://github.com/born2feel/born2feel/new/gh-pages?filename='+encodeURIComponent(filename);
   $('result').href='/'+dir+draft.id+'/';
   $('notice').textContent='';
   review(true);
 };
 $('copyNote').onclick=async()=>{
   try {
     await navigator.clipboard.writeText($('backup').value);
     $('notice').textContent='Скопировано. Теперь открой GitHub.';
   } catch {
     $('backup').closest('details').open=true;
     $('backup').select(); $('notice').textContent='Скопируй выделенный текст вручную.';
   }
 };
})();
