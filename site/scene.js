const canvas = document.getElementById("scene");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

function fitRect(viewW, viewH, sceneW, sceneH) {
  const portrait = viewH >= viewW;
  const scale = portrait
    ? Math.max(viewW / sceneW, viewH / sceneH)
    : viewH / sceneH;
  const w = sceneW * scale;
  const h = sceneH * scale;
  return { x: (viewW - w) / 2, y: (viewH - h) / 2, w, h, scale };
}

async function boot() {
  const gless = canvas.getContext("2d", { alpha: false });
  if (!gless) throw new Error("canvas");
  const wasmBytes = await fetch("./scene.wasm").then((r) => r.arrayBuffer());
  const { instance } = await WebAssembly.instantiate(wasmBytes, {});
  const wasm = instance.exports;
  if (wasm.__wasm_call_ctors) wasm.__wasm_call_ctors();

  const sceneW = wasm.scene_width();
  const sceneH = wasm.scene_height();
  const bytes = sceneW * sceneH * 4;
  const handle = wasm.scene_open();
  let ptr = 0;
  const frame = document.createElement("canvas");
  frame.width = sceneW;
  frame.height = sceneH;
  const frameCtx = frame.getContext("2d", { alpha: false });

  let handX = sceneW * 0.5;
  let handY = sceneH * 0.5;
  let live = false;
  let last = 0;
  let raf = 0;
  let placed = fitRect(1, 1, sceneW, sceneH);
  let pixels = null;
  let viewKey = "";

  function scratch() {
    if (ptr) return;
    ptr = wasm.blood_alloc(bytes, 16) >>> 0;
    if (!ptr) throw new Error("alloc");
  }

  function paint() {
    scratch();
    wasm.scene_draw(handle);
    if (!wasm.scene_copy(handle, ptr, bytes)) return;
    if (!pixels) pixels = new Uint8ClampedArray(bytes);
    pixels.set(new Uint8Array(wasm.memory.buffer, ptr, bytes));
    frameCtx.putImageData(new ImageData(pixels, sceneW, sceneH), 0, 0);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const key = viewW + "x" + viewH + "@" + dpr;
    if (key !== viewKey) {
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      viewKey = key;
    }
    placed = fitRect(viewW, viewH, sceneW, sceneH);
    gless.setTransform(dpr, 0, 0, dpr, 0, 0);
    gless.fillStyle = "#b4c8dc";
    gless.fillRect(0, 0, viewW, viewH);
    gless.imageSmoothingEnabled = true;
    gless.drawImage(frame, placed.x, placed.y, placed.w, placed.h);
  }

  function scenePoint(ev) {
    return {
      x: (ev.clientX - placed.x) / placed.scale,
      y: (ev.clientY - placed.y) / placed.scale,
    };
  }

  function tick(now) {
    raf = 0;
    if (document.hidden || reduced.matches) {
      paint();
      return;
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    wasm.scene_step(handle, dt, handX, handY, live ? 1 : 0);
    paint();
    raf = requestAnimationFrame(tick);
  }

  function wake() {
    if (reduced.matches || document.hidden) {
      paint();
      return;
    }
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  canvas.addEventListener("pointermove", (ev) => {
    const p = scenePoint(ev);
    handX = p.x;
    handY = p.y;
    live = true;
  });
  canvas.addEventListener("pointerleave", () => { live = false; });
  window.addEventListener("resize", () => paint());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else wake();
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      paint();
    } else wake();
  });

  wasm.scene_draw(handle);
  paint();
  if (!reduced.matches) wake();
}

boot().catch((err) => console.error(err));
