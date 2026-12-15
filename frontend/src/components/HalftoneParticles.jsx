import { useEffect, useRef, useState } from "react";

const ACCENT = { r: 0.91, g: 0.65, b: 0.29 }; // warm amber, not Lexx cyan

function detectTier() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mem = navigator.deviceMemory || 4;
  const mobile = window.matchMedia("(max-width: 768px)").matches;
  if (reduced) return "still";
  if (mem < 4 || (mobile && mem <= 4)) return "mobile";
  return "desktop";
}

function sampleImage(img, step) {
  const maxSide = 420;
  const scale = maxSide / Math.max(img.naturalWidth, img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const positions = [];
  const colors = [];
  const unit = 6.2 / Math.max(w, h);

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 40) continue;
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      // Keep sky mostly empty; keep building lights + silhouettes
      if (lum < 0.06) continue;

      const contrast = Math.min(1, Math.max(0, (lum - 0.08) * 1.45));
      const accent = Math.random() < 0.025;

      positions.push(
        (x - w / 2) * unit,
        -(y - h / 2) * unit,
        (Math.random() - 0.5) * 0.15,
      );
      if (accent) {
        colors.push(ACCENT.r, ACCENT.g, ACCENT.b);
      } else {
        const v = 0.55 + contrast * 0.45;
        colors.push(v, v * 0.98, v * 0.92);
      }
    }
  }

  return { positions, colors, count: positions.length / 3 };
}

function thin(sampled, maxPoints) {
  if (sampled.count <= maxPoints) return sampled;
  const keep = Math.ceil(sampled.count / maxPoints);
  const p = [];
  const c = [];
  for (let i = 0; i < sampled.count; i += keep) {
    p.push(
      sampled.positions[i * 3],
      sampled.positions[i * 3 + 1],
      sampled.positions[i * 3 + 2],
    );
    c.push(
      sampled.colors[i * 3],
      sampled.colors[i * 3 + 1],
      sampled.colors[i * 3 + 2],
    );
  }
  return { positions: p, colors: c, count: p.length / 3 };
}

export default function HalftoneParticles({
  src = `${process.env.PUBLIC_URL || ""}/hero-source.png`,
  className = "",
}) {
  const hostRef = useRef(null);
  const [mode, setMode] = useState("loading");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let disposed = false;
    let raf = 0;
    let renderer;
    let geometry;
    let material;
    let scene;
    let camera;
    let onScreen = true;
    let detachInput = () => {};
    let detachObserve = () => {};
    const pointer = { x: 0, y: 0, active: false, strength: 0 };
    let basePos = null;
    let currPos = null;

    const cleanupGl = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      detachInput();
      detachObserve();
      material?.dispose();
      geometry?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };

    const showStill = () => {
      if (disposed) return;
      cleanupGl();
      setMode("still");
    };

    (async () => {
      const tier = detectTier();
      if (tier === "still") {
        showStill();
        return;
      }

      let THREE;
      try {
        THREE = await import("three");
      } catch {
        showStill();
        return;
      }
      if (disposed) return;

      const img = new Image();
      img.crossOrigin = "anonymous";
      try {
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = src;
        });
      } catch {
        showStill();
        return;
      }
      if (disposed || !img.naturalWidth) {
        showStill();
        return;
      }

      let sampled;
      try {
        sampled = thin(
          sampleImage(img, tier === "desktop" ? 2 : 3),
          tier === "desktop" ? 12000 : 7000,
        );
      } catch {
        showStill();
        return;
      }
      if (!sampled.count) {
        showStill();
        return;
      }

      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: true,
        });
      } catch {
        showStill();
        return;
      }
      if (disposed) {
        renderer.dispose();
        return;
      }

      const dprCap = tier === "desktop" ? 1.5 : 1;
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      host.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      // Landscape CDMX: pull back a bit so the skyline reads as a city
      camera.position.z = host.clientWidth < 640 ? 9.8 : 8.6;

      geometry = new THREE.BufferGeometry();
      const target = new Float32Array(sampled.positions);
      const scatter = tier === "mobile" ? 2.2 : 5.5;
      currPos = new Float32Array(
        target.map((v, i) =>
          i % 3 === 2 ? v : v + (Math.random() - 0.5) * scatter,
        ),
      );
      basePos = target;

      geometry.setAttribute("position", new THREE.BufferAttribute(currPos, 3));
      geometry.setAttribute(
        "color",
        new THREE.Float32BufferAttribute(sampled.colors, 3),
      );

      material = new THREE.PointsMaterial({
        size: tier === "desktop" ? 0.045 : 0.055,
        vertexColors: true,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });

      scene.add(new THREE.Points(geometry, material));

      const resize = () => {
        if (!host || disposed) return;
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();

      const worldFromEvent = (clientX, clientY) => {
        const rect = host.getBoundingClientRect();
        const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
        const vFov = (42 * Math.PI) / 180;
        const halfH = Math.tan(vFov / 2) * camera.position.z;
        const halfW = halfH * camera.aspect;
        return { x: nx * halfW, y: ny * halfH };
      };

      const onPointerMove = (e) => {
        const p = worldFromEvent(e.clientX, e.clientY);
        pointer.x = p.x;
        pointer.y = p.y;
        pointer.active = true;
        pointer.strength = Math.min(1, pointer.strength + 0.15);
      };
      const onPointerLeave = () => {
        pointer.active = false;
      };
      const onPointerDown = (e) => {
        const p = worldFromEvent(e.clientX, e.clientY);
        pointer.x = p.x;
        pointer.y = p.y;
        pointer.active = true;
        pointer.strength = 1.25;
      };

      host.addEventListener("pointermove", onPointerMove);
      host.addEventListener("pointerleave", onPointerLeave);
      host.addEventListener("pointerdown", onPointerDown);
      detachInput = () => {
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", onPointerLeave);
        host.removeEventListener("pointerdown", onPointerDown);
      };

      const io = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting;
          if (onScreen) loop();
        },
        { threshold: 0.05 },
      );
      io.observe(host);
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      detachObserve = () => {
        io.disconnect();
        ro.disconnect();
      };

      let t0 = performance.now();
      const frame = (now) => {
        raf = 0;
        if (disposed || !onScreen || document.hidden) return;

        const dt = Math.min(32, now - t0) / 16.67;
        t0 = now;
        const time = now * 0.001;
        const radius = tier === "desktop" ? 1.35 : 1.55;
        const radius2 = radius * radius;
        const returnSpeed = 0.08 * dt;
        const push = 0.55 * pointer.strength;

        for (let i = 0; i < currPos.length; i += 3) {
          const bx = basePos[i];
          const by = basePos[i + 1];
          const bz = basePos[i + 2];
          const breath =
            Math.sin(time * 0.7 + bx * 0.8 + by * 0.6) * 0.035;

          let tx = bx;
          let ty = by + breath;
          let tz = bz;

          if (pointer.strength > 0.01) {
            const dx = bx - pointer.x;
            const dy = by - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < radius2 && d2 > 0.0001) {
              const d = Math.sqrt(d2);
              const f = (1 - d / radius) * push;
              tx += (dx / d) * f;
              ty += (dy / d) * f;
              tz += f * 0.25;
            }
          }

          currPos[i] += (tx - currPos[i]) * returnSpeed;
          currPos[i + 1] += (ty - currPos[i + 1]) * returnSpeed;
          currPos[i + 2] += (tz - currPos[i + 2]) * returnSpeed;
        }

        if (!pointer.active) {
          pointer.strength = Math.max(0, pointer.strength - 0.025 * dt);
        }

        geometry.attributes.position.needsUpdate = true;
        renderer.render(scene, camera);
        loop();
      };

      const loop = () => {
        if (disposed || raf || !onScreen || document.hidden) return;
        raf = requestAnimationFrame(frame);
      };

      setMode("webgl");
      loop();
    })();

    return () => {
      disposed = true;
      cleanupGl();
    };
  }, [src]);

  return (
    <div className={`halftone-host ${className}`.trim()} ref={hostRef}>
      {mode !== "webgl" && (
        <img
          className="halftone-poster"
          src={src}
          alt=""
          aria-hidden="true"
          decoding="async"
        />
      )}
    </div>
  );
}
