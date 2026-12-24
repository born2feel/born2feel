(() => {
 const ru = document.documentElement.lang === "ru";
 const button = document.createElement('button');
 button.className='hours';
 button.textContent='After Hours';
 button.lang='en';
 button.title=ru?'Ночной режим с 00 до 06 по местному времени':'Night mode from midnight to 6 am';
 const header=document.querySelector('header');
 header.after(button);
 let manual=null;
 function set(active) {
   document.documentElement.classList.toggle('night',active);
   button.setAttribute('aria-pressed', String(active));
   document.dispatchEvent(new Event('skychange'));
 }
 function sync() {
   const active=manual ?? (new Date().getHours()<6);
   if(button.getAttribute('aria-pressed')!==String(active)) set(active);
 }
 button.onclick=()=>{manual=button.getAttribute('aria-pressed')!=='true';sync()};
 sync();
 setInterval(sync,60000);
})();
