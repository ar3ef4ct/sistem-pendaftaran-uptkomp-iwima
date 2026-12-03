import { useEffect, useRef } from "react";

// Hero sphere configs — vivid, inside the section only
export const HERO_SPHERES = [
  { size: 420, color: "rgba(6,66,218,0.22)", startX: 0.15, startY: 0.2, speed: 0.35 },
  { size: 380, color: "rgba(110,168,254,0.20)", startX: 0.8, startY: 0.6, speed: 0.28 },
  { size: 350, color: "rgba(255,193,7,0.18)", startX: 0.5, startY: 0.85, speed: 0.32 },

];

// Full-page sphere configs — softer, for sections below hero
export const PAGE_SPHERES = [
  { size: 500, color: "rgba(6,66,218,0.10)", startX: 0.1, startY: 0.2, speed: 0.2 },
  { size: 460, color: "rgba(255,193,7,0.09)", startX: 0.85, startY: 0.5, speed: 0.18 },
  { size: 520, color: "rgba(6,66,218,0.08)", startX: 0.5, startY: 0.8, speed: 0.15 },
  { size: 480, color: "rgba(110,168,254,0.09)", startX: 0.3, startY: 0.4, speed: 0.17 },
  { size: 450, color: "rgba(255,193,7,0.08)", startX: 0.7, startY: 0.1, speed: 0.16 },
  { size: 510, color: "rgba(6,66,218,0.07)", startX: 0.2, startY: 0.7, speed: 0.19 },
];

function useSpheres(containerRef, configs) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const smoothNoise = (t, offset) =>
      Math.sin(t * 0.3 + offset) * 0.5 +
      Math.sin(t * 0.7 + offset * 1.3) * 0.3 +
      Math.sin(t * 1.1 + offset * 0.7) * 0.2;

    const spheres = configs.map((cfg) => {
      const el = document.createElement("div");
      el.style.cssText = `
        position: absolute;
        width: ${cfg.size}px;
        height: ${cfg.size}px;
        border-radius: 9999px;
        pointer-events: none;
        background: radial-gradient(circle, ${cfg.color} 0%, transparent 70%);
        will-change: transform;
      `;
      container.appendChild(el);

      const W = container.offsetWidth || window.innerWidth;
      const H = container.offsetHeight || window.innerHeight;

      return {
        el,
        x: cfg.startX * W - cfg.size / 2,
        y: cfg.startY * H - cfg.size / 2,
        vx: (Math.random() - 0.5) * cfg.speed,
        vy: (Math.random() - 0.5) * cfg.speed,
        size: cfg.size,
        speed: cfg.speed,
        noiseOffX: Math.random() * 1000,
        noiseOffY: Math.random() * 1000,
        noiseT: 0,
      };
    });

    let last = null;
    let raf;

    const animate = (ts) => {
      if (!last) last = ts;
      const dt = Math.min(ts - last, 32);
      last = ts;

      const W = container.offsetWidth || window.innerWidth;
      const H = container.offsetHeight || window.innerHeight;

      spheres.forEach((s) => {
        s.noiseT += dt * 0.001;

        const nx = smoothNoise(s.noiseT, s.noiseOffX);
        const ny = smoothNoise(s.noiseT, s.noiseOffY);

        s.vx += nx * 0.04;
        s.vy += ny * 0.04;

        const spd = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
        if (spd > s.speed * 2) {
          s.vx = (s.vx / spd) * s.speed * 2;
          s.vy = (s.vy / spd) * s.speed * 2;
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const margin = 80;
        if (s.x < -margin) s.vx += 0.05;
        if (s.x > W - s.size + margin) s.vx -= 0.05;
        if (s.y < -margin) s.vy += 0.05;
        if (s.y > H - s.size + margin) s.vy -= 0.05;

        s.el.style.transform = `translate3d(${Math.round(s.x)}px,${Math.round(s.y)}px,0)`;
      });

      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(raf);
      spheres.forEach((s) => s.el.remove());
    };
  }, []);
}

export function SphereBackground({ configs, ariaHidden = true, className = "", style = {} }) {
  const containerRef = useRef(null);

  useSpheres(containerRef, configs);

  return (
    <div
      ref={containerRef}
      aria-hidden={ariaHidden}
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}