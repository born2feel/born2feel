(() => {
  const toggle = document.querySelector('.hours');
  const key = 'after-hours';
  const ru = document.documentElement.lang === 'ru';
  toggle.hidden = false;
  let manual = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (saved && Date.now() < saved.until) manual = saved;
  } catch {}
  function sync() {
    const h = new Date().getHours();
    const enabled = manual && Date.now() < manual.until ? manual.on : h < 6;
    if (toggle.getAttribute('aria-pressed') === String(enabled)) return;
    toggle.setAttribute('aria-pressed', enabled);
    toggle.title = enabled ? (ru ? 'Выключить After Hours' : 'Disable After Hours') : (ru ? 'Включить After Hours' : 'Enable After Hours');
    document.documentElement.classList.toggle('night',enabled);
    document.dispatchEvent(new Event('skychange'));
  }
  toggle.onclick = () => {
    const next = new Date();
    next.setHours(next.getHours() < 6 ? 6 : 24, 0, 0, 0);
    manual = {on: toggle.getAttribute('aria-pressed') !== 'true', until: next.getTime()};
    try { sessionStorage.setItem(key,JSON.stringify(manual)); } catch {}
    sync();
  };
  sync();
  setInterval(sync,60000);
  window.addEventListener('pageshow',sync);
})();
