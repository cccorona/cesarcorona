const SIM_W = 896;
const SIM_H = 416;
const PIXELS = 224 * 104 * 4;
const MARK_STRIDE = 32;
const MAX_MARKS = 2048 * 5 * MARK_STRIDE;

const canvas = document.getElementById("fluid");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || "shader");
  }
  return shader;
}

async function boot() {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, premultipliedAlpha: false });
  if (!gl) throw new Error("WebGL2");

  const [wasmBytes, vert, frag] = await Promise.all([
    fetch("./fluid.wasm").then((r) => r.arrayBuffer()),
    fetch("./finale.vert").then((r) => r.text()),
    fetch("./finale.frag").then((r) => r.text()),
  ]);
  const { instance } = await WebAssembly.instantiate(wasmBytes, {});
  const wasm = instance.exports;
  if (wasm.__wasm_call_ctors) wasm.__wasm_call_ctors();

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vert));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "link");
  }
  gl.useProgram(program);

  const u = {
    resolution: gl.getUniformLocation(program, "resolution"),
    dustPitch: gl.getUniformLocation(program, "dustPitch"),
    retire: gl.getUniformLocation(program, "retire"),
    kawaii: gl.getUniformLocation(program, "kawaii"),
    film: gl.getUniformLocation(program, "film"),
    surface: gl.getUniformLocation(program, "surface"),
  };

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 224, 104, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.uniform1i(u.surface, 0);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, MAX_MARKS, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, MARK_STRIDE, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, MARK_STRIDE, 12);

  let pixPtr = 0;
  let markPtr = 0;
  function ensureScratch() {
    if (pixPtr && markPtr) return;
    pixPtr = wasm.blood_alloc(PIXELS, 16) >>> 0;
    markPtr = wasm.blood_alloc(MAX_MARKS, 16) >>> 0;
    if (!pixPtr || !markPtr) throw new Error("alloc");
  }
  ensureScratch();

  let handle = 0n;
  let phone = false;
  let grains = 0;
  let handX = 448;
  let handY = 208;
  let handDx = 0;
  let handDy = 0;
  let lastX = 448;
  let lastY = 208;
  let hasPtr = false;
  let held = false;
  let heldMs = 0;
  let dragId = 0;
  let lastNow = 0;
  let raf = 0;

  function open(nextPhone) {
    if (handle) wasm.fluid_close(handle);
    phone = nextPhone;
    handle = wasm.fluid_open(phone ? 1 : 0);
    grains = wasm.fluid_grain_count(handle);
    handX = 448;
    handY = 208;
    handDx = 0;
    handDy = 0;
    hasPtr = false;
    held = false;
    heldMs = 0;
  }

  function simPoint(ev) {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width > 1 ? rect.width : SIM_W;
    const h = rect.height > 1 ? rect.height : SIM_H;
    return {
      x: ((ev.clientX - rect.left) / w) * SIM_W,
      y: ((ev.clientY - rect.top) / h) * SIM_H,
    };
  }

  function paint() {
    ensureScratch();
    const copied = wasm.fluid_copy_pixels(handle, pixPtr, PIXELS);
    const copiedMarks = wasm.fluid_copy_marks(handle, markPtr, grains * MARK_STRIDE);
    if (!copied || !copiedMarks) return;
    const pixels = new Uint8Array(wasm.memory.buffer, pixPtr, PIXELS);
    const marks = new Uint8Array(wasm.memory.buffer, markPtr, grains * MARK_STRIDE);
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const cssW = canvas.clientWidth || SIM_W;
    const cssH = canvas.clientHeight || SIM_H;
    const bw = Math.max(1, Math.round(cssW * dpr));
    const bh = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    gl.viewport(0, 0, bw, bh);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 224, 104, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, marks);
    gl.uniform2f(u.resolution, bw, bh);
    gl.uniform1f(u.dustPitch, Math.max(1, Math.round(dpr * 2)));
    gl.uniform3f(u.retire, grains, grains, 32 * (phone ? 2 : 5));
    gl.uniform1i(u.kawaii, 0);
    gl.uniform1i(u.film, 1);
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.uniform1i(u.film, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS, 0, grains);
  }

  function resize() {
    const nextPhone = canvas.clientWidth < 570;
    if (!handle || nextPhone !== phone) open(nextPhone);
    paint();
  }

  function frame(now) {
    raf = 0;
    if (document.hidden || reduced.matches) {
      paint();
      return;
    }
    const elapsed = lastNow ? clamp(now - lastNow, 0, 100) : 16.6667;
    lastNow = now;
    const dt = Math.min(0.7, elapsed * 0.033);
    if (held) heldMs += elapsed;
    const pull = held && heldMs > 200 ? 1 : 0;
    wasm.fluid_step(handle, handX, handY, handDx, handDy, pull, dt);
    handDx = 0;
    handDy = 0;
    paint();
    raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (reduced.matches || document.hidden) {
      paint();
      return;
    }
    if (!raf) {
      lastNow = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  canvas.addEventListener("pointerenter", (ev) => {
    if (reduced.matches) return;
    const p = simPoint(ev);
    lastX = p.x;
    lastY = p.y;
    handX = p.x;
    handY = p.y;
    hasPtr = true;
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (reduced.matches) return;
    const p = simPoint(ev);
    if (hasPtr) {
      handDx = clamp(handDx + (p.x - lastX), -40, 40);
      handDy = clamp(handDy + (p.y - lastY), -40, 40);
    }
    lastX = p.x;
    lastY = p.y;
    handX = p.x;
    handY = p.y;
    hasPtr = true;
  });
  canvas.addEventListener("pointerdown", (ev) => {
    if (reduced.matches || ev.buttons > 1) return;
    const p = simPoint(ev);
    lastX = p.x;
    lastY = p.y;
    handX = p.x;
    handY = p.y;
    hasPtr = true;
    held = true;
    heldMs = 0;
    dragId = ev.pointerId;
    canvas.setPointerCapture(ev.pointerId);
    wasm.fluid_splash(handle, handX, handY);
    paint();
    wake();
  });
  function release(ev) {
    if (held && ev.pointerId === dragId) {
      held = false;
      handDx = 0;
      handDy = 0;
    }
  }
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("lostpointercapture", () => {
    held = false;
    dragId = 0;
    handDx = 0;
    handDy = 0;
  });

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      held = false;
      handDx = 0;
      handDy = 0;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else {
      wake();
    }
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      held = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      paint();
    } else {
      wake();
    }
  });

  resize();
  if (reduced.matches) paint();
  else wake();
}

boot().catch((err) => {
  console.error(err);
});
