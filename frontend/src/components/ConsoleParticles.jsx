import { useEffect, useRef } from "react";

const AMBER = "232, 165, 75";
const TAU = Math.PI * 2;

function hash(i, j) {
  const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export default function ConsoleParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let step = 14;
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, power: 0, target: 0 };
    let ripple = null;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      step = width < 520 ? 12 : 14;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(performance.now());
    };

    const draw = (now) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;
      pointer.power += (pointer.target - pointer.power) * 0.08;

      const radius = Math.max(70, Math.min(width, height) * 0.38);
      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / step);

      let rippleRadius = 0;
      let rippleFade = 0;
      if (ripple) {
        const age = (now - ripple.t) / 1000;
        rippleRadius = age * 420;
        rippleFade = clamp01(1 - age / 1.1);
        if (rippleFade <= 0) ripple = null;
      }

      for (let i = 0; i < cols; i += 1) {
        const bx = i * step + step / 2;
        for (let j = 0; j < rows; j += 1) {
          const by = j * step + step / 2;
          const phase = hash(i, j) * TAU;
          const breathe = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(elapsed * 0.9 + phase);

          const appear = reduced
            ? 1
            : clamp01((elapsed * 1.5 - bx / width) / 0.4);
          if (appear <= 0) continue;

          let influence = 0;
          let ox = 0;
          let oy = 0;

          if (pointer.power > 0.01) {
            const dx = bx - pointer.x;
            const dy = by - pointer.y;
            const d = Math.hypot(dx, dy) || 1;
            const k = Math.exp(-((d / radius) ** 2)) * pointer.power;
            influence += k;
            ox += (dx / d) * k * 9;
            oy += (dy / d) * k * 9;
          }

          if (ripple) {
            const dx = bx - ripple.x;
            const dy = by - ripple.y;
            const d = Math.hypot(dx, dy) || 1;
            const k = Math.exp(-(((d - rippleRadius) / 26) ** 2)) * rippleFade;
            influence += k;
            ox += (dx / d) * k * 7;
            oy += (dy / d) * k * 7;
          }

          influence = Math.min(influence, 1.4);
          const r = 0.7 + breathe * 0.5 + influence * 1.9;
          const alpha = Math.min(
            (0.16 + breathe * 0.12 + influence * 0.7) * appear,
            1,
          );

          ctx.fillStyle = `rgba(${AMBER}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(bx + ox, by + oy, r, 0, TAU);
          ctx.fill();
        }
      }
    };

    const loop = (now) => {
      if (visible && !document.hidden) draw(now);
      raf = requestAnimationFrame(loop);
    };

    const localPoint = (event) => {
      const rect = host.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onMove = (event) => {
      if (event.pointerType === "touch") return;
      const p = localPoint(event);
      if (pointer.power < 0.02) {
        pointer.x = p.x;
        pointer.y = p.y;
      }
      pointer.tx = p.x;
      pointer.ty = p.y;
      pointer.target = 1;
    };

    const onLeave = () => {
      pointer.target = 0;
    };

    const onDown = (event) => {
      const p = localPoint(event);
      ripple = { x: p.x, y: p.y, t: performance.now() };
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    let intersection = null;
    if (!reduced) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerenter", onMove);
      host.addEventListener("pointerleave", onLeave);
      host.addEventListener("pointerdown", onDown);
      intersection = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0 },
      );
      intersection.observe(host);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection?.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerenter", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={canvasRef} className="console-fx" aria-hidden="true" />;
}
