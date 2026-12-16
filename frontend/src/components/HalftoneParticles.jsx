import { useEffect, useRef, useState } from "react";

function detectTier() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mem = navigator.deviceMemory || 4;
  const mobile = window.matchMedia("(max-width: 768px)").matches;
  if (reduced) return "still";
  if (mem < 4 || (mobile && mem <= 4)) return "mobile";
  return "desktop";
}

function sampleImage(img, step) {
  // Match source silhouette closely: gold Angel + cyan towers on black
  const maxSide = 720;
  const scale = maxSide / Math.max(img.naturalWidth, img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  // Mild contrast only — keep source hue intact
  ctx.filter = "contrast(1.2) saturate(1.35)";
  ctx.drawImage(img, 0, 0, w, h);
  ctx.filter = "none";
  const { data } = ctx.getImageData(0, 0, w, h);

  const positions = [];
  const colors = [];
  // Fill viewport without cropping Ángel tip or leaving a bottom void
  const unit = 8.8 / Math.max(w, h);
  const xBias = 0.28;
  // Mild lift — flush near top while keeping statue + towers in frame
  const yBias = 0.55;

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 40) continue;
      let r = data[i] / 255;
      let g = data[i + 1] / 255;
      let b = data[i + 2] / 255;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      // Keep faint cyan outlines; drop empty sky
      if (lum < 0.035) continue;

      // Faithful RGB from source — no gray lift, no random amber
      const warm = r > g * 1.12 && r > b * 1.2 && lum > 0.18;
      const cool = b > r * 1.05 && b >= g * 0.95 && lum > 0.08;

      if (warm) {
        // Ángel gold: push warm without washing to white
        r = Math.min(1, r * 1.18);
        g = Math.min(1, g * 1.02);
        b = Math.min(1, b * 0.72);
      } else if (cool) {
        // Torre / Reforma cyan
        r = Math.min(1, r * 0.78);
        g = Math.min(1, g * 1.12);
        b = Math.min(1, b * 1.28);
      } else {
        // Street / mid lights: keep hue, slight presence
        const presence = 0.85 + lum * 0.35;
        r = Math.min(1, r * presence);
        g = Math.min(1, g * presence);
        b = Math.min(1, b * presence);
      }

      // Densify bright landmark cores without jittering silhouette
      const weight = lum > 0.4 ? 2 : 1;
      for (let n = 0; n < weight; n += 1) {
        const jx = n === 0 ? 0 : (Math.random() - 0.5) * unit * 0.2;
        const jy = n === 0 ? 0 : (Math.random() - 0.5) * unit * 0.2;
        positions.push(
          (x - w / 2) * unit + xBias + jx,
          -(y - h / 2) * unit + yBias + jy,
          (Math.random() - 0.5) * 0.04,
        );
        colors.push(r, g, b);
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
  src = `${process.env.PUBLIC_URL || ""}/hero/cdmx.webp`,
  className = "",
  onSettled,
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
      onSettled?.("still");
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
        const refArea = 1280 * 720;
        const areaScale = Math.min(
          2.2,
          Math.max(1, ((host.clientWidth || 1) * (host.clientHeight || 1)) / refArea),
        );
        const budget =
          tier === "desktop" ? Math.round(16000 * areaScale) : 8000;
        sampled = thin(sampleImage(img, tier === "desktop" ? 1 : 2), budget);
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
      camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
      // Mobile: closer + slight down so landmarks sit behind/above copy
      // Desktop: pull in, look right into open half
      const mobile = host.clientWidth < 768;
      // Slight pull-in; mild down-look so city hugs the top without cropping
      camera.position.z = host.clientWidth < 640 ? 6.8 : 6.1;
      camera.position.x = mobile ? 0.05 : 0.14;
      camera.position.y = mobile ? -0.4 : -0.22;

      geometry = new THREE.BufferGeometry();
      const target = new Float32Array(sampled.positions);
      currPos = new Float32Array(target);
      basePos = target;

      // Intro: particles start wound into a vortex around the art centre and
      // unwind into their final position (polar interpolation, centre first).
      const VORTEX_CX = 0.28;
      const VORTEX_CY = 0.55;
      const INTRO_MS = 2400;
      const introRho = new Float32Array(sampled.count);
      const introTheta = new Float32Array(sampled.count);
      const introDelay = new Float32Array(sampled.count);
      let maxRho = 0.0001;
      for (let i = 0; i < sampled.count; i += 1) {
        const dx = target[i * 3] - VORTEX_CX;
        const dy = target[i * 3 + 1] - VORTEX_CY;
        introRho[i] = Math.hypot(dx, dy);
        introTheta[i] = Math.atan2(dy, dx);
        if (introRho[i] > maxRho) maxRho = introRho[i];
      }
      for (let i = 0; i < sampled.count; i += 1) {
        introDelay[i] = (introRho[i] / maxRho) * 0.22 + Math.random() * 0.06;
      }
      let introStart = 0;
      const writeIntro = (elapsed) => {
        for (let i = 0; i < sampled.count; i += 1) {
          const raw = (elapsed / INTRO_MS - introDelay[i]) / (1 - 0.28);
          const p = raw < 0 ? 0 : raw > 1 ? 1 : raw;
          const e = 1 - (1 - p) ** 3;
          const k = 1 - e;
          const rho = introRho[i] * (1 + k * 1.3) + k * 0.4;
          const theta = introTheta[i] + k * Math.PI * 5.5;
          currPos[i * 3] = VORTEX_CX + Math.cos(theta) * rho;
          currPos[i * 3 + 1] = VORTEX_CY + Math.sin(theta) * rho;
          currPos[i * 3 + 2] = basePos[i * 3 + 2];
        }
      };
      writeIntro(0);

      // Per-particle phase only — silhouette stays locked (no XY scatter)
      const pointCount = sampled.count;
      const phaseY = new Float32Array(pointCount);
      const phaseZ = new Float32Array(pointCount);
      const freq = new Float32Array(pointCount);
      for (let i = 0; i < pointCount; i += 1) {
        phaseY[i] = Math.random() * Math.PI * 2;
        phaseZ[i] = Math.random() * Math.PI * 2;
        freq[i] = 0.4 + Math.random() * 0.5;
      }

      geometry.setAttribute("position", new THREE.BufferAttribute(currPos, 3));
      geometry.setAttribute(
        "color",
        new THREE.Float32BufferAttribute(sampled.colors, 3),
      );

      // Constant on-screen px so the city stays crisp at any viewport size
      material = new THREE.PointsMaterial({
        size: tier === "desktop" ? 1.65 : 1.9,
        vertexColors: true,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });

      scene.add(new THREE.Points(geometry, material));

      const resize = () => {
        if (!host || disposed) return;
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.position.x = w < 768 ? 0.05 : 0.14;
        camera.position.y = w < 768 ? -0.4 : -0.22;
        camera.position.z = w < 640 ? 6.8 : 6.1;
        camera.updateProjectionMatrix();
      };
      resize();

      const worldFromEvent = (clientX, clientY) => {
        const rect = host.getBoundingClientRect();
        const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
        const vFov = (40 * Math.PI) / 180;
        const halfH = Math.tan(vFov / 2) * camera.position.z;
        const halfW = halfH * camera.aspect;
        return {
          x: nx * halfW + camera.position.x,
          y: ny * halfH + camera.position.y,
        };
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
      host.addEventListener("pointercancel", onPointerLeave);
      host.addEventListener("pointerdown", onPointerDown);
      detachInput = () => {
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", onPointerLeave);
        host.removeEventListener("pointercancel", onPointerLeave);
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
      let settled = false;
      const frame = (now) => {
        raf = 0;
        if (disposed || !onScreen || document.hidden) return;

        const dt = Math.min(32, now - t0) / 16.67;
        t0 = now;
        const time = now * 0.001;

        if (!introStart) introStart = now;
        const introElapsed = now - introStart;
        if (introElapsed < INTRO_MS) {
          material.opacity = Math.min(1, introElapsed / 350);
          writeIntro(introElapsed);
          geometry.attributes.position.needsUpdate = true;
          renderer.render(scene, camera);
          if (!settled) {
            settled = true;
            onSettled?.("webgl");
          }
          loop();
          return;
        }
        material.opacity = 1;
        const radius = tier === "desktop" ? 1.25 : 1.45;
        const radius2 = radius * radius;
        // Faster settle so silhouette locks quickly
        const returnSpeed = 0.16 * dt;
        const push = 0.5 * pointer.strength;

        for (let i = 0; i < currPos.length; i += 3) {
          const pi = i / 3;
          const bx = basePos[i];
          const by = basePos[i + 1];
          const bz = basePos[i + 2];
          const f = freq[pi];
          // Same silhouette as before: X locked; only independent Y/Z bob
          // (replaces shared spatial wave — no render/framing changes)
          const driftY = Math.sin(time * f + phaseY[pi]) * 0.018;
          const driftZ = Math.cos(time * (f * 0.9) + phaseZ[pi]) * 0.005;

          let tx = bx;
          let ty = by + driftY;
          let tz = bz + driftZ;

          if (pointer.strength > 0.01) {
            const dx = bx - pointer.x;
            const dy = by - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < radius2 && d2 > 0.0001) {
              const d = Math.sqrt(d2);
              const force = (1 - d / radius) * push;
              tx += (dx / d) * force;
              ty += (dy / d) * force;
              tz += force * 0.2;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  return (
    <div className={`halftone-host ${className}`.trim()} ref={hostRef}>
      {mode === "still" && (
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
