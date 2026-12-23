(() => {
  const ru = document.documentElement.lang === "ru";
  const copy = document.querySelector("#copy");
  const status = document.querySelector("#contact [role=status]");
  const handle = document.querySelector("#contact a").textContent;
  let timer;
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.title = copy.getAttribute("aria-label");
    copy.onclick = async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(handle);
        status.textContent = ru ? "Ник скопирован" : "Username copied";
      } catch {
        status.textContent = ru ? "Не удалось скопировать" : "Could not copy";
      }
      timer = setTimeout(() => status.textContent = "", 3000);
    };
  }

  const dialog = document.querySelector("dialog");
  if (!dialog.showModal) return;
  const image = dialog.querySelector("img");
  const zoom = dialog.querySelector("#zoom");
  const viewport = dialog.querySelector(".viewport");
  zoom.onclick = () => {
    const actual = viewport.classList.toggle("actual");
    zoom.setAttribute("aria-pressed", String(actual));
    viewport.scrollTo(0, 0);
  };
  dialog.querySelector("button:last-child").onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
  for (const preview of document.querySelectorAll(".preview")) {
    const source = preview.querySelector("img");
    const name = preview.parentElement.querySelector("h3").textContent;
    const button = document.createElement("button");
    button.setAttribute("aria-label", (ru ? "Увеличить изображение " : "Enlarge image of ") + name);
    button.setAttribute("aria-haspopup", "dialog");
    button.onclick = () => {
      viewport.classList.remove("actual");
      zoom.setAttribute("aria-pressed", "false");
      image.src = source.src;
      image.alt = source.alt;
      dialog.querySelector("#caption").textContent = name;
      dialog.showModal();
    };
    preview.append(button);
  }
})();
