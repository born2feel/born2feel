(() => {
  const ru = document.documentElement.lang === "ru";
  for (const button of document.querySelectorAll('#copy,[data-share]')) {
    const share = button.hasAttribute('data-share');
    const status = button.parentElement.querySelector('[role=status]');
    const value = share ? document.querySelector('link[rel=canonical]').href : button.parentElement.querySelector('a').textContent.trim();
    const native = share && navigator.share;
    if (!native && !navigator.clipboard?.writeText) continue;
    let timer;
    button.hidden = false;
    button.onclick = async () => {
      clearTimeout(timer);
      try {
        if (native) return await navigator.share({title:document.title,url:value});
        await navigator.clipboard.writeText(value);
        status.textContent = ru ? "Скопировано" : "Copied";
      } catch (e) {
        if (e.name !== 'AbortError') status.textContent = value;
      }
      timer = setTimeout(() => status.textContent = "", 3000);
    };
  }
  const dialog = document.querySelector("dialog");
  if (!dialog?.showModal) return;
  const image = dialog.querySelector("img");
  const zoom = dialog.querySelector("#zoom");
  const viewport = dialog.querySelector(".viewport");
  zoom.onclick = () => {
    zoom.setAttribute("aria-pressed", viewport.classList.toggle("actual"));
    viewport.scrollTo(0,0);
  };
  dialog.querySelector("button:last-child").onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  for (const source of document.querySelectorAll(".photograph img")) {
    const button = document.createElement("button");
    button.type = 'button';
    const name = source.alt || document.querySelector('h1').textContent;
    button.setAttribute("aria-label", (ru ? "Увеличить изображение " : "Enlarge image of ") + name);
    button.setAttribute("aria-haspopup", "dialog");
    source.replaceWith(button);
    button.append(source);
    button.onclick = () => {
      viewport.classList.remove("actual");
      zoom.setAttribute("aria-pressed","false");
      image.src = source.src;
      image.alt = source.alt;
      dialog.querySelector("#caption").textContent = name;
      dialog.showModal();
      viewport.scrollTo(0,0);
    };
  }
})();
