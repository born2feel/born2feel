const $ = (s) => document.querySelector(s);
const canvas = $("figure canvas"),
  ctx = canvas.getContext("2d"),
  pause = $("#pause"),
  next = $("#next");
const ru = document.documentElement.lang === "ru";
const palettes = [73, 177, 255, 329];
let
  playing = !matchMedia("(prefers-reduced-motion: reduce)").matches,
  visible = false,
  frame = 0,
  t = 0,
  seed = 0,
  last = 0;
const svgNS = "http://www.w3.org/2000/svg";
const icon = document.createElementNS(svgNS, "svg");
const path = document.createElementNS(svgNS, "path");
icon.setAttribute("viewBox", "0 0 20 20");
path.setAttribute("stroke-width", "2.5");
icon.append(path);
pause.replaceChildren(icon);
function controls() {
  path.setAttribute("d", playing ? "M7 5v10M13 5v10" : "M6 4l9 6-9 6z");
  pause.title = playing ? (ru ? "Пауза" : "Pause") : ru ? "Продолжить" : "Play";
  next.title = ru ? "Другой рельеф" : "Change terrain";
  for (const b of [pause, next]) b.setAttribute("aria-label", b.title);
  $("#fig").textContent = "FIG. " + String(seed + 1).padStart(2, "0");
}
controls();
const motion = matchMedia("(prefers-reduced-motion: reduce)");
motion.addEventListener("change", () => {
  playing = !motion.matches;
  controls();
  schedule();
});
// Draw successive elevation profiles back to front, masking hidden slopes.
function paint() {
  const w = canvas.width,
    h = canvas.height;
  ctx.setTransform(w / 700, 0, 0, h / 480, 0, 0);
  ctx.clearRect(0, 0, 700, 480);
  const phase = seed * 4.3 + t * 0.23;
  const peak = 0.13 + 0.12 * Math.sin(phase),
    rows = w < 850 ? 52 : 76,
    cols = w < 850 ? 110 : 180;
  for (let j = 0; j <= rows; j++) {
    const v = (j / rows) * 2 - 1;
    const a = v + 0.19,
      b = v - 0.11;
    const wave = Math.sin(v * 5 + phase) * 0.085;
    const left = -0.48 + 0.13 * Math.cos(phase * 0.75);
    ctx.beginPath();
    for (let i = 0; i <= cols; i++) {
      const u = (2 * i) / cols - 1;
      const x = 350 + u * 285 - v * 53;
      const k = u - peak + wave,
        l = u - left + wave,
        m = u - 0.53 - wave;
      const mountain =
        241 * Math.exp(-9 * k * k - 4 * a * a) +
        125 * Math.exp(-14 * l * l - 6 * b * b) +
        115 * Math.exp(-16 * m * m - 8 * (v - 0.28) ** 2);
      // Cycle through peaks, a caldera and a folded ridge.
      const z = seed % 3 === 0 ? mountain
        : seed % 3 === 1
          ? 155 * Math.exp(-26 * (u * u + v * v - 0.28) ** 2)
          : 210 * Math.exp(-12 * (v + 0.24 * Math.sin(6 * u + phase)) ** 2 - 2 * u * u);
      const ripple =
        1 +
        0.067 * Math.cos(15 * u + 6 * v + phase) +
        0.036 * Math.sin(23 * u - 11 * v + phase) +
        0.019 * Math.cos(37 * u + 15 * v - phase);
      const y =
        317 +
        v * 104 +
        u * 35 -
        (z * 0.94 * ripple + 12 * Math.sin(8 * u + phase + v * 4)) *
          (1 - u ** 8) *
          (1 - v ** 6);
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      "hsl(" +
      (palettes[seed % palettes.length] + 10 * (1 - v)) +
      ",100%," +
      (55 - 16 * v + 5 * Math.cos(v * 5)) +
      "%)";
    ctx.lineWidth = 1.55;
    ctx.stroke();
    ctx.lineTo(635 - v * 53, 490);
    ctx.lineTo(65 - v * 53, 490);
    ctx.fillStyle = "#090909";
    ctx.fill();
  }
}
function loop(now) {
  if (now - last >= 40) {
    t += Math.min(0.08, (now - last) / 1000);
    last = now;
    paint();
  }
  frame = requestAnimationFrame(loop);
}
function schedule() {
  cancelAnimationFrame(frame);
  if (!canvas.closest("figure").hidden && playing && visible && !document.hidden && !document.querySelector("dialog[open]"))
    frame = requestAnimationFrame(loop);
}
new ResizeObserver(() => {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  const scale = Math.min(1.75, devicePixelRatio);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
  paint();
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
}).observe(canvas);
document.addEventListener("visibilitychange", schedule);
new MutationObserver(schedule).observe($("dialog"), { attributes: true, attributeFilter: ["open"] });
pause.onclick = () => {
  playing = !playing;
  controls();
  schedule();
};
next.onclick = () => {
  seed = (seed + 1) % 12;
  t = 0;
  controls();
  paint();
};

const mode = $("#mode");
const figure = $("figure");
mode.hidden = false;
mode.onclick = () => {
  figure.hidden = !figure.hidden;
  mode.setAttribute("aria-pressed", String(!figure.hidden));
  $(".hero").classList.toggle("alternate", !figure.hidden);
  schedule();
};
