const main = document.querySelector("main");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const links = [...main.querySelectorAll("a")].map((el) => ({
  el,
  o: 0,
  t: 0,
  ov: 0,
  tv: 0,
}));

let dim = 0;
let dimV = 0;
let hovered = null;
let focused = null;
let raf = 0;
let last = 0;

function spring(pos, vel, to, w, z, dt) {
  if (still.matches) return [to, 0];
  const x = pos - to;
  const d = w * Math.sqrt(Math.max(0, 1 - z * z));
  const e = Math.exp(-z * w * dt);
  const c = Math.cos(d * dt);
  const n = d ? Math.sin(d * dt) / d : dt;
  const k = vel + z * w * x;
  let p = to + (x * c + k * n) * e;
  let v = (vel * c - (z * w * vel + w * w * x) * n) * e;
  if (Math.abs(p - to) < 0.001 && Math.abs(v) < 0.001 * w) {
    p = to;
    v = 0;
  }
  return [p, v];
}

function lit() {
  return hovered || focused;
}

function frame(ms) {
  raf = 0;
  const dt = last ? Math.min(0.05, (ms - last) / 1000) : 1 / 120;
  last = ms;
  const on = lit();
  let live = false;
  [dim, dimV] = spring(dim, dimV, on ? 1 : 0, 18, 1, dt);
  if (dimV || dim !== (on ? 1 : 0)) live = true;
  main.style.setProperty("--dim", (0.42 * dim).toFixed(4));
  for (const link of links) {
    const is = link.el === on;
    [link.o, link.ov] = spring(link.o, link.ov, is ? 1 : 0, is ? 28 : 18, is ? 0.68 : 1, dt);
    [link.t, link.tv] = spring(link.t, link.tv, is ? 1 : 0, is ? 32 : 16, 1, dt);
    link.el.style.setProperty("--o", Math.max(0, link.o).toFixed(4));
    link.el.style.setProperty("--t", Math.min(1, Math.max(0, link.t)).toFixed(4));
    if (link.ov || link.tv || link.o !== (is ? 1 : 0) || link.t !== (is ? 1 : 0)) live = true;
  }
  if (live) raf = requestAnimationFrame(frame);
  else last = 0;
}

function kick() {
  if (!raf) raf = requestAnimationFrame(frame);
}

main.addEventListener("pointerover", (ev) => {
  if (ev.pointerType !== "mouse") return;
  const next = ev.target.closest("a");
  if (next !== hovered) {
    hovered = next;
    kick();
  }
});
main.addEventListener("pointerleave", () => {
  hovered = null;
  kick();
});
main.addEventListener("focusin", (ev) => {
  focused = ev.target.matches(":focus-visible") ? ev.target.closest("a") : null;
  kick();
});
main.addEventListener("focusout", () => {
  focused = null;
  kick();
});

requestAnimationFrame(() => {
  document.documentElement.classList.remove("intro");
  main.style.transition = still.matches ? "none" : "opacity 500ms ease";
  main.style.opacity = "1";
});
