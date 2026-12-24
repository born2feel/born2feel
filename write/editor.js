(() => {
  'use strict';
  // Do not even open the local draft database inside another page.
  if (window.top !== window.self || !window.isSecureContext) return;

  const $ = id => document.getElementById(id);
  const element = (tag, value, cls) => {
    const el = document.createElement(tag);
    if (value !== undefined) el.textContent = value;
    if (cls) el.className = cls;
    return el;
  };
  const fields = ['title','body','tag','langChoice','media','mediaName'];
  const drafts = new Map();
  const legacy = 'journal.draft.v1';
  let db, draft, objectUrl, saving = 0, problem = false, busy = false;
  const fresh = () => ({id:crypto.randomUUID(),langChoice:'ru',photos:[]});
  const report = msg => { $('notice').textContent = msg; };
  function resize(){
    for (const id of ['title','body']) {
      $(id).style.height = 'auto';
      $(id).style.height = $(id).scrollHeight+'px';
    }
  }
  function status(){
    $('state').textContent = problem ? 'Не сохранено' : (saving || pending) ? 'Сохранение…' : 'Сохранено';
  }
  function store(value, remove=false){
    if (!db) {problem=true; status(); return;}
    saving++;
    status();
    try {
      const tx = db.transaction('entries','readwrite');
      const table = tx.objectStore('entries');
      if (remove) table.delete(value.id); else table.put(value);
      tx.oncomplete = () => {
        saving--;
        if (!remove && value.migrated) {
          try {localStorage.removeItem(legacy);} catch {}
        }
        status();
      };
      tx.onabort = failed;
    } catch {failed();}
    function failed(){saving--;problem=true;status();report('Не удалось сохранить черновик на устройстве. Скачай запись.');}
  }
  // Defer large photo writes during typing and flush on navigation.
  let pending, writeTimer;
  function flush(){
    clearTimeout(writeTimer);
    if (pending) store(pending);
    pending=null;
  }
  window.addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if (document.hidden) flush();});
  function save(typing=false){
    for (const key of fields) draft[key]=$(key).value;
    draft.updated=Date.now();
    drafts.set(draft.id,draft);
    pending=draft;
    if (typing && draft.photos.length && db) {
      clearTimeout(writeTimer);
      writeTimer=setTimeout(flush,110);
      if (!problem) $('state').textContent='Сохранение…';
    } else flush();
  }
  function mediaPanel(open){
    $('mediaButton').setAttribute('aria-expanded',String(open));
    $('mediaFields').hidden=!open;
  }
  function load(value){
    flush();
    draft=value;
    for (const key of fields) $(key).value=draft[key] || (key==='langChoice'?'ru':'');
    $('state').textContent=problem?'Не сохранено':draft.updated?'Сохранено':'';
    $('drafts').hidden=true;
    $('drafts').replaceChildren();
    $('library').setAttribute('aria-expanded','false');
    mediaPanel(!!draft.media || !!draft.mediaName);
    report('');
    renderPhotos();
    resize();
  }
  function draftList(){
    const list=$('drafts');
    list.replaceChildren();
    const entries=Array.from(drafts.values()).sort((a,b)=>b.updated-a.updated);
    if (!entries.length) list.append(element('p','Нет черновиков'));
    for (const value of entries) {
      const button=element('button',value.title || 'Без заголовка');
      button.append(element('small',new Date(value.updated).toLocaleDateString('ru')));
      if (value.id===draft.id) button.setAttribute('aria-current','true');
      button.onclick=()=>{if (!busy) load(value);};
      list.append(button);
    }
    list.hidden=!list.hidden;
    $('library').setAttribute('aria-expanded',String(!list.hidden));
  }
  async function init(){
    try {
      const all=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('born2feel.journal',1);
        req.onupgradeneeded=()=>req.result.createObjectStore('entries',{keyPath:'id'});
        req.onerror=reject;
        req.onsuccess=()=>{
          db=req.result;
          const read=db.transaction('entries').objectStore('entries').getAll();
          read.onsuccess=()=>resolve(read.result);
          read.onerror=reject;
        };
      });
      for (const item of all) drafts.set(item.id,item);
    } catch {problem=true;}
    try {
      const old=JSON.parse(localStorage.getItem(legacy));
      if ((old?.title || old?.body) && !drafts.has('legacy')) {
        const item={id:'legacy',postId:crypto.randomUUID(),migrated:true,photos:[],updated:Date.now()};
        for (const name of ['title','body','tag','langChoice']) {
          if (typeof old[name]==='string') item[name]=old[name];
        }
        drafts.set(item.id,item);
        store(item);
      }
    } catch {}
    $('editor').hidden=false;
    load([...drafts.values()].sort((a,b)=>b.updated-a.updated)[0] || fresh());
  }
  for (const key of fields) $(key).oninput=()=>{
    if (key==='title'||key==='body') resize();
    save(true);
  };
  window.addEventListener('resize',()=>{if (!$('editor').hidden) resize();});
  $('new').onclick=()=>{if (!busy){load(fresh());$('title').focus();}};
  $('library').onclick=draftList;
  $('clear').onclick=()=>{
    if (busy || !confirm('Удалить этот черновик с устройства?')) return;
    pending=null;
    drafts.delete(draft.id);
    store(draft,true);
    load(fresh());
  };
  $('mediaButton').onclick=()=>mediaPanel($('mediaFields').hidden);
  for (const tool of document.querySelectorAll('[data-format]')) tool.onclick=()=>{
    const field=$('body');
    const start=field.selectionStart,end=field.selectionEnd;
    const prefix=tool.dataset.format;
    const before=start && !field.value.slice(0,start).endsWith('\n')?'\n':'';
    const marked=field.value.slice(start,end).split('\n').map(s=>prefix+s).join('\n');
    field.setRangeText(before+marked,start,end,'end');
    field.focus();resize();save();
  };
  function renderPhotos(){
    $('photos').replaceChildren();
    draft.photos.forEach((photo,i)=>{
      const wrap=element('div'),img=element('img'),right=element('div');
      img.src='data:image/jpeg;base64,'+photo.data;
      img.alt='Фото '+(i+1);
      const label=element('label','Подпись '+(i+1)),input=element('input');
      input.value=photo.alt;
      input.maxLength=180;
      input.oninput=()=>{photo.alt=input.value;save(true);};
      label.append(input);
      const actions=element('div','','actions-photo');
      for (const [n,text,aria] of [[-1,'↑','Выше'],[1,'↓','Ниже'],[0,'Убрать','Убрать']]){
        if (n && !draft.photos[i+n]) continue;
        const btn=element('button',text);
        btn.setAttribute('aria-label',aria+' · фото '+(i+1));
        btn.onclick=()=>{
          if (busy) return;
          draft.photos.splice(i,1);
          if(n) draft.photos.splice(i+n,0,photo);
          renderPhotos();save();
        };
        actions.append(btn);
      }
      right.append(label,actions);wrap.append(img,right);
      $('photos').append(wrap);
    });
  }
  // Only pass recognized raster formats to the browser's image decoder.
  async function rasterType(file){
    const bytes=new Uint8Array(await file.slice(0,64).arrayBuffer());
    const header=String.fromCharCode(...bytes);
    if (header.startsWith('\xff\xd8\xff')) return 'image/jpeg';
    if (header.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png';
    if (/^GIF8[79]a/.test(header)) return 'image/gif';
    if (header.startsWith('RIFF') && header.slice(8,12)==='WEBP') return 'image/webp';
    if (header.startsWith('BM')) return 'image/bmp';
    if (header.slice(4,8)==='ftyp') {
      const brand=header.slice(8,12);
      if (/^avi[fs]$/.test(brand)) return 'image/avif';
      if (/^hei[cxms]$/.test(brand)) return 'image/heic';
      if (brand==='mif1' || brand==='msf1') return 'image/heif';
    }
    throw Error();
  }
  // Export pixels only. Never store the input file, its name or EXIF.
  async function compress(file){
    if (file.size>32*1024*1024 || /svg/i.test(file.type)) throw Error();
    const type=await rasterType(file);
    const url=URL.createObjectURL(file.slice(0,file.size,type));
    try {
      const img=new Image();
      await new Promise((resolve,reject)=>{
        img.onload=resolve;
        img.onerror=reject;
        img.src=url;
      });
      if (!img.naturalWidth || !img.naturalHeight ||
          img.naturalWidth*img.naturalHeight>64000000) throw Error();
      const canvas=document.createElement('canvas');
      let scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
      for (let attempt=0;attempt<5;attempt++){
        const w=canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
        const h=canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
        const data=canvas.toDataURL('image/jpeg',.84).split(',')[1];
        if (data && data.length<470000) return {data,w,h,alt:''};
        scale*=.8;
      }
      throw Error();
    } finally {URL.revokeObjectURL(url);}
  }
  $('files').onchange=async()=>{
    const files=Array.from($('files').files);
    $('files').value='';
    if (busy || !files.length) return;
    if (files.length+draft.photos.length>4) return report('До четырёх фото на запись.');
    busy=true;$('show').disabled=true;report('Обработка фото…');
    try {
      for (const file of files) {
        draft.photos.push(await compress(file));
        save();
      }
      report('');
    } catch {report('Не удалось открыть фото. Попробуй JPEG или PNG до 32 МБ.');}
    finally {renderPhotos();busy=false;$('show').disabled=false;}
  };
  function blocks(text){
    const list=[];
    for(const line of text.replace(/\r/g,'').split('\n')){
      const type=line.startsWith('    ')?'code':line.startsWith('## ')?'h2':line.startsWith('> ')?'quote':'p';
      const value=line.slice({code:4,h2:3,quote:2,p:0}[type]);
      const last=list[list.length-1];
      if(!line.trim()) list.push(null);
      else if(last && last.type===type && type!=='h2') last.text+='\n'+value;
      else list.push({type,text:value});
    }
    return list.filter(b=>b && b.text.trim());
  }
  function preview(meta){
    const area=$('preview');
    area.lang=meta.locale;
    area.replaceChildren(element('time',meta.day),element('h1',meta.title),element('div',meta.label,'byline'));
    for(const block of meta.blocks) area.append(element(({quote:'blockquote',code:'pre'})[block.type]||block.type,block.text,'lines'));
    for(const photo of meta.photos){
      const fig=element('figure','','photograph'),img=new Image();
      img.src='data:image/jpeg;base64,'+photo.data;
      img.alt=photo.alt;
      fig.append(img);
      if(photo.alt) fig.append(element('figcaption',photo.alt));
      area.append(fig);
    }
    if(meta.media){
      if(meta.player){
        const player=element(meta.player);
        player.controls=true;player.preload='none';player.playsInline=true;player.src=meta.media;
        area.append(player);
      }
      const a=element('a',meta.media_name+' ↗','source');
      a.href=meta.media;a.rel='noopener noreferrer';a.target='_blank';area.append(a);
    }
  }
  $('show').onclick=()=>{
    if(busy)return;
    save();
    const title=draft.title.trim(),text=draft.body.trimEnd();
    if(!title){$('title').focus();return report('Нужен заголовок.');}
    if(!text.trim() && !draft.photos.length && !draft.media.trim()) return report('Добавь текст, фото или ссылку.');
    const now=new Date();
    const locale=draft.langChoice==='en'?'en':'ru';
    const dir=(locale==='ru'?'ru/':'')+'journal/';
    let id=draft.postId || draft.id;
    if (!/^[a-z0-9-]{1,64}$/i.test(id)) {
      id=draft.postId=crypto.randomUUID();
      save();
    }
    const filename=id+'.md';
    const meta={layout:'note',kind:'note',locale,stamp:now.toISOString(),day:now.toLocaleDateString('ru-RU'),
      title,label:draft.tag.trim()||'NOTES',message:text.trim()||title,blocks:blocks(text),photos:draft.photos,
      permalink:'/'+dir+id+'/'};
    if(draft.media.trim()){
      let u;
      try{u=new URL(draft.media);}catch{}
      if(!u || u.protocol!=='https:' || u.username || u.password){
        mediaPanel(true);$('media').focus();return report('Нужна ссылка HTTPS.');
      }
      // A published URL is also visible in the public repository history.
      const privateKey=/^(?:(?:access|refresh|id|auth)[_-]?token|token|api[_-]?key|password|client_secret|x-(?:amz|goog)-signature)$/i;
      const fragment=new URLSearchParams(u.hash.slice(1).split('?').pop());
      if ([...u.searchParams.keys(),...fragment.keys()].some(k=>privateKey.test(k))) {
        mediaPanel(true);$('media').focus();
        return report('В ссылке может быть ключ доступа. Нужна публичная ссылка без ключа.');
      }
      meta.media=u.href;
      meta.media_name=draft.mediaName.trim()||u.hostname;
      if(/\.(mp3|m4a|ogg|wav)$/i.test(u.pathname)) meta.player='audio';
      if(/\.(mp4|webm|mov)$/i.test(u.pathname)) meta.player='video';
    }
    // JSON values are a YAML subset. User text is data, never Liquid source.
    const source='---\n'+Object.entries(meta).map(([k,v])=>k+': '+JSON.stringify(v).replace(/[\u0085\u2028\u2029]/g,' ')).join('\n')+'\n---\n';
    $('backup').value=source;
    if(objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl=URL.createObjectURL(new Blob([source],{type:'application/octet-stream'}));
    $('download').href=objectUrl;$('download').download=filename;
    $('file').textContent=filename;
    const repo='https://github.com/born2feel/born2feel/';
    $('upload').href=repo+'upload/gh-pages/'+dir.slice(0,-1);
    $('open').href=repo+'new/gh-pages?filename='+encodeURIComponent(dir+filename);
    $('result').href=meta.permalink;
    report('');preview(meta);
    $('editor').hidden=true;$('review').hidden=false;
    window.scrollTo(0,0);$('edit').focus({preventScroll:true});
  };
  $('edit').onclick=()=>{
    URL.revokeObjectURL(objectUrl);
    objectUrl=null;
    $('backup').value='';
    $('file').textContent='';
    for (const name of ['download','upload','open','result']) $(name).removeAttribute('href');
    $('download').removeAttribute('download');
    $('review').hidden=true;$('editor').hidden=false;
    $('preview').replaceChildren();report('');resize();window.scrollTo(0,0);
    $('title').focus({preventScroll:true});
  };
  $('copyNote').onclick=async()=>{
    try {await navigator.clipboard.writeText($('backup').value);report('Скопировано');}
    catch {$('backup').focus();$('backup').select();report('Скопируй выделенный текст.');}
  };
  init();
})();
