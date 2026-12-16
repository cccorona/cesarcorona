import { useEffect, useRef, useState } from "react";

const TAU = Math.PI * 2;
const DOTS = 460;

function hash(n) {
  const x = Math.sin(n * 91.345) * 43758.5453;
  return x - Math.floor(x);
}

export default function VortexLoader({ done = false }) {
  const canvasRef = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!done) return undefined;
    const id = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(id);
  }, [done]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host || gone) return undefined;

    const ctx = canvas.getContext("2d");
    let width = 1;
    let height = 1;
    let raf = 0;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      const wide = width >= 768;
      const cx = width * (wide ? 0.52 : 0.6);
      const cy = height * (wide ? 0.33 : 0.31);
      const maxR = Math.min(width, height) * (wide ? 0.34 : 0.3);

      for (let i = 0; i < DOTS; i += 1) {
        const u = i / DOTS;
        const arm = i % 3;
        const radius = Math.pow(u, 0.75) * maxR + 4;
        const swirl = u * 11 + (arm * TAU) / 3 + t * (1.9 - u * 1.3);
        const wobble = (hash(i) - 0.5) * 7 * u;
        const x = cx + Math.cos(swirl) * (radius + wobble);
        const y = cy + Math.sin(swirl) * (radius + wobble) * 0.82;
        const warm = hash(i + 7) > 0.45;
        const alpha = 0.2 + 0.7 * (1 - u) * (0.6 + 0.4 * Math.sin(t * 2 + i));
        ctx.fillStyle = warm
          ? `rgba(232, 165, 75, ${alpha.toFixed(3)})`
          : `rgba(90, 190, 230, ${(alpha * 0.8).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.9 + hash(i + 3) * 1.2 + (1 - u) * 0.5, 0, TAU);
        ctx.fill();
      }
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = (now) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    if (reduced) draw(0);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [gone]);

  if (gone) return null;
  return (
    <canvas
      ref={canvasRef}
      className={`vortex-loader${done ? " is-done" : ""}`}
      aria-hidden="true"
    />
  );
}
