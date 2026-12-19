"use client";

import React, { useEffect, useRef } from "react";
import { products } from "./data";

const formations = [
  [[-1, 1], [0, 3], [-1, -4], [1, 0]],
  [[-1, 0], [-1, -5], [1, 1], [-1, 3]],
  [[-1, 2], [-1, -5], [1, 2], [0, -3]],
  [[-1, 1], [1, 3], [1, 0], [-1, -5]],
];
const aspects = [1920 / 2180, 1920 / 730, 1920 / 1240, 1920 / 900];
const qx = (0.35 * 169) / 56;
const qz = 0.35;

const rgb = (h) => h.match(/\w\w/g).map((v) => parseInt(v, 16));
const linear = (x) => {
  x /= 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
const srgb = (x) =>
  Math.round(
    255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.max(0, x) ** (1 / 2.4) - 0.055)
  );
const mix = (a, b, t) => a.map((v, i) => srgb(linear(v) * (1 - t) + linear(b[i]) * t));
const color = (a) => `rgb(${a.map(Math.round).join(",")})`;
const hash = (x, z, seed, salt = 0) => {
  const v =
    Math.sin((x + seed * 19.19 + salt * 7.73) * 127.1 + (z + seed * 3.17 - salt * 11.13) * 311.7) *
    43758.5453123;
  return v - Math.floor(v);
};
const smooth = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
const inside = (p, poly) => {
  let b = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const c = poly[j];
    if (
      (a[1] > p.y) !== (c[1] > p.y) &&
      p.x < ((c[0] - a[0]) * (p.y - a[1])) / (c[1] - a[1]) + a[0]
    ) {
      b = !b;
    }
  }
  return b;
};

/**
 * Draw crisp procedural Answerbase UI artwork onto the front face of each 3D isometric tower
 * so it is always sharp, animated, and immune to cross-origin canvas tainting.
 */
function drawTowerArtwork(ctx, productIdx, panelIdx, w, h, now, lightColor, darkColor) {
  const t = now / 1000;
  ctx.fillStyle = darkColor;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = lightColor;
  ctx.fillStyle = lightColor;

  if (panelIdx === 0) {
    // Primary tall tower: animated grounded answer lines + citation markers
    const pad = w * 0.1;
    const barW = w - pad * 2;
    ctx.globalAlpha = 0.2;
    for (let g = 0; g < 6; g++) {
      ctx.fillRect(pad, h * 0.14 + g * (h * 0.12), barW, 1.5);
    }
    ctx.globalAlpha = 0.85;
    const widths = [0.78, 0.92, 0.64, 0.86, 0.52];
    widths.forEach((ratio, idx) => {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + idx * 0.9 + productIdx);
      const y = h * 0.22 + idx * (h * 0.12);
      ctx.globalAlpha = 0.45 + 0.45 * pulse;
      ctx.fillRect(pad, y, barW * ratio, h * 0.042);
    });
    // Citation pill highlight
    ctx.globalAlpha = 0.95;
    ctx.fillRect(pad, h * 0.82, barW * 0.36, h * 0.07);
    ctx.globalAlpha = 1;
  } else {
    // Secondary towers: animated metric bars / signal grid
    const cols = 6;
    const gap = w * 0.04;
    const colW = (w - gap * (cols + 1)) / cols;
    for (let c = 0; c < cols; c++) {
      const wave = 0.28 + 0.56 * (0.5 + 0.5 * Math.sin(t * 1.9 + c * 0.85 + panelIdx + productIdx));
      const bh = h * wave * 0.72;
      ctx.globalAlpha = 0.35 + 0.5 * wave;
      ctx.fillRect(gap + c * (colW + gap), h - bh - h * 0.12, colW, bh);
    }
    ctx.globalAlpha = 1;
  }
}

export default function HeroCanvas({
  selected,
  onSelect,
  onProgress,
  paused,
  onTransition,
}) {
  const canvas = useRef(null);
  const state = useRef({
    selected: 0,
    shown: 0,
    formation: 0,
    oldFormation: 0,
    start: performance.now() - 2000,
    progress: 0,
    pointer: null,
    trails: [],
    hover: -1,
    lifts: [0, 0, 0, 0],
    seed: 0,
    oldSeed: 0,
    old: 0,
    switched: true,
    cardHidden: false,
    wasChanging: false,
    formationPool: [],
  });

  const callbacks = useRef({ onSelect, onProgress, paused, onTransition });
  callbacks.current = { onSelect, onProgress, paused, onTransition };

  useEffect(() => {
    const s = state.current;
    if (selected !== s.selected) {
      s.old = s.shown;
      s.oldFormation = s.formation;
      s.oldSeed = s.seed;
      s.selected = selected;
      s.start = performance.now();
      s.progress = 0;
      s.switched = false;
      s.cardHidden = true;
      callbacks.current.onTransition(true);
    }
  }, [selected]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;

    const s = state.current;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let lastUI = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(draw);
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(el);

    const icons = products.map((p) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = p.icon;
      return img;
    });

    const onMove = (e) => {
      const b = el.getBoundingClientRect();
      if (b.width <= 0 || b.height <= 0) return;
      s.pointer = {
        x: ((e.clientX - b.left) / b.width) * 1368,
        y: ((e.clientY - b.top) / b.height) * 492,
      };
      s.trails.push({ ...s.pointer, t: performance.now() });
    };
    const onLeave = () => {
      s.pointer = null;
      s.hover = -1;
    };
    const onClick = () => {
      if (s.hover >= 0) {
        callbacks.current.onSelect((s.selected + 1) % products.length);
      }
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("click", onClick);

    function draw(now) {
      if (!visible) {
        raf = 0;
        return;
      }
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;

      const b = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(b.width * dpr));
      const h = Math.max(1, Math.round(b.height * dpr));
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }

      ctx.setTransform(w / 1368, 0, 0, h / 492, 0, 0);
      ctx.clearRect(0, 0, 1368, 492);

      const age = (now - s.start) / 1000;
      const changing = age < 1.38;
      // Very subtle camera zoom out while towers retract, floor morphs, and new towers grow back
      const scale = changing ? 1 - 0.035 * Math.sin((Math.PI * age) / 1.38) : 1;

      if (!s.switched && age >= 0.58) {
        s.switched = true;
        s.shown = s.selected;
        if (!s.formationPool.length) {
          s.formationPool = [0, 1, 2, 3].filter((f) => f !== s.formation);
        }
        s.formation = s.formationPool.splice(
          Math.floor(Math.random() * s.formationPool.length),
          1
        )[0];
        s.seed++;
        s.lifts = [0, 0, 0, 0];
      }

      if (s.cardHidden && age >= 0.72) {
        callbacks.current.onTransition(false);
        s.cardHidden = false;
      }
      if (!changing && s.wasChanging) {
        callbacks.current.onTransition(false);
      }
      s.wasChanging = changing;

      const mobile = window.innerWidth < 801;
      const mx = mobile ? (b.height / Math.max(1, b.width)) * 1.39024390244 : 1;
      const my = mobile ? 0.5 : 1;

      const project = (x, y, z) => [
        684 + (Math.SQRT1_2 * (x + z) - 0.25) * 196.8 * scale * mx,
        246 +
          ((mobile ? 0 : 0.2) + (-x + z) / Math.sqrt(6) - y * Math.sqrt(2 / 3)) *
            196.8 *
            scale *
            my,
      ];

      const poly = (points, fill, stroke = false) => {
        ctx.beginPath();
        points.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke) {
          ctx.strokeStyle = "rgba(255,255,255,0.08)";
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      };

      s.trails = s.trails.filter((t) => now - t.t < 1400);

      function cellStyle(x, z, idx, seed, formation) {
        const ff = formations[formation];
        const xs = ff.map((p) => p[0]);
        const zs = ff.map((p) => p[1]);
        const core = [
          Math.min(Math.min(...xs) + 1, xs[0]),
          Math.min(Math.min(...zs) + 1, zs[0]),
          Math.max(Math.max(...xs) - 1, xs[0]),
          Math.max(Math.max(...zs) - 1, zs[0]),
        ];
        const outside = Math.max(core[0] - x, x - core[2], core[1] - z, z - core[3], 0);
        const influence = 1 - smooth((outside - 0.5) / 2);
        if (hash(x, z, seed) >= 0.45 + 0.55 * influence) return [18, 19, 23];

        let index = idx;
        if (hash(x, z, seed, 1) >= influence) {
          const other = Math.floor(hash(x, z, seed, 2) * 4);
          index = other + (other >= idx ? 1 : 0);
        }
        let c = rgb(products[index].color.slice(1));
        const variant = hash(x, z, seed, 3);
        if (variant < 0.6) c = mix(c, [18, 19, 23], 0.72);
        else if (variant >= 0.95) c = mix(c, [18, 19, 23], 0.45);
        else c = mix(c, [18, 19, 23], 0.6);
        return c;
      }

      // Draw isometric grid floor with smooth pointer hover trail (culled to visible bounds)
      for (let x = -7; x <= 7; x++) {
        for (let z = -22; z <= 22; z++) {
          const points = [
            project(x * qx, 0, z * qz),
            project((x + 1) * qx, 0, z * qz),
            project((x + 1) * qx, 0, (z + 1) * qz),
            project(x * qx, 0, (z + 1) * qz),
          ];
          if (
            Math.max(...points.map((p) => p[0])) < 0 ||
            Math.min(...points.map((p) => p[0])) > 1368 ||
            Math.max(...points.map((p) => p[1])) < 0 ||
            Math.min(...points.map((p) => p[1])) > 492
          ) {
            continue;
          }

          let c = cellStyle(x, z, s.shown, s.seed, s.formation);
          if (changing) {
            // Morph floor tile colors smoothly after boxes sink underground
            const waveStart = 0.32;
            const waveSpan = 0.62;
            const localT = (age - waveStart - hash(x, z, s.seed, 4) * 0.28) / waveSpan;
            const t = smooth(localT);
            const prev = cellStyle(x, z, s.old, s.oldSeed, s.oldFormation);
            c =
              t < 0.5
                ? mix(prev, [18, 19, 23], smooth(t * 2))
                : mix([18, 19, 23], c, smooth((t - 0.5) * 2));
          }

          const center = project((x + 0.5) * qx, 0, (z + 0.5) * qz);
          let strength = 0;
          for (const trail of s.trails) {
            const d = Math.hypot((center[0] - trail.x) / 1.5, center[1] - trail.y);
            strength = Math.max(
              strength,
              Math.max(0, 1 - d / 75) * Math.max(0, 1 - (now - trail.t) / 1400)
            );
          }
          if (s.pointer) {
            const d = Math.hypot((center[0] - s.pointer.x) / 1.5, center[1] - s.pointer.y);
            strength = Math.max(strength, Math.max(0, 1 - d / 80) * 0.65);
          }
          if (strength) {
            c = mix(c, [255, 255, 255], 0.14 * strength);
          }
          poly(points, color(c), true);
        }
      }

      const baseCol = rgb(products[s.shown].color.slice(1));
      const darkCol = baseCol.map((v) => srgb(linear(v) * 0.42));
      const lightCol = mix(baseCol, [255, 255, 255], 0.52);

      const panels = formations[s.formation]
        .map(([x, z], i) => ({ x: x * qx, z: z * qz, i }))
        .sort((a, b) => -a.x + a.z - (-b.x + b.z));

      let hover = -1;

      for (const panel of panels) {
        const { x, z, i } = panel;
        const hh = qx / aspects[i];
        let reveal = 1;
        if (changing) {
          if (age < 0.58) {
            // Sink cleanly below the floor tiles
            const t = Math.max(0, Math.min(1, (age - i * 0.03) / 0.44));
            reveal = Math.pow(1 - t, 3);
          } else if (age < 0.74) {
            // Stay below tiles while floor colors transition
            reveal = 0;
          } else {
            // Grow back smoothly out of the floor tiles
            const t = Math.max(0, Math.min(1, (age - 0.74 - i * 0.04) / 0.5));
            reveal = 1 - Math.pow(1 - t, 3);
          }
        }

        // On hover, extrude the tower taller while keeping its base planted firmly on the floor (y = 0)
        const targetGrow = s.hover === i && !changing ? 0.14 : 0;
        s.lifts[i] += (targetGrow - s.lifts[i]) * Math.min(1, delta * 9);

        const heightNow = (hh + s.lifts[i]) * reveal;
        if (heightNow <= 0.004) continue;
        const visibleBottom = 0;
        const top = heightNow;
        const bottom = 0;

        const A = project(x, top, z);
        const B = project(x + qx, top, z);
        const C = project(x + qx, top, z + qz);
        const D = project(x, top, z + qz);
        const a = project(x, visibleBottom, z);
        const c = project(x + qx, visibleBottom, z + qz);
        const d = project(x, visibleBottom, z + qz);

        const side = [A, D, d, a];
        const front = [D, C, c, d];
        const roof = [A, B, C, D];

        if (
          s.pointer &&
          (inside(s.pointer, front) || inside(s.pointer, roof) || inside(s.pointer, side))
        ) {
          hover = i;
        }

        poly(side, color(baseCol));
        poly(front, color(darkCol));
        poly(roof, color(lightCol));

        const affine = (origin, u, v, width, height, fn) => {
          ctx.save();
          ctx.transform(u[0] / width, u[1] / width, v[0] / height, v[1] / height, origin[0], origin[1]);
          fn();
          ctx.restore();
        };

        // Front face procedural Answerbase visual
        ctx.save();
        ctx.beginPath();
        front.forEach((p, j) => (j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.closePath();
        ctx.clip();
        const trueD = project(x, bottom, z + qz);
        affine(
          D,
          [C[0] - D[0], C[1] - D[1]],
          [trueD[0] - D[0], trueD[1] - D[1]],
          320,
          240,
          () => {
            drawTowerArtwork(ctx, s.shown, i, 320, 240, now, color(lightCol), color(darkCol));
          }
        );
        ctx.restore();

        // Primary tall tower icon + label on side & roof
        if (i === 0) {
          affine(
            A,
            [D[0] - A[0], D[1] - A[1]],
            [a[0] - A[0], a[1] - A[1]],
            100,
            (hh * 100) / qz,
            () => {
              if (icons[s.shown].complete && icons[s.shown].naturalWidth > 0) {
                ctx.drawImage(icons[s.shown], 8, 8, 84, 84);
              }
            }
          );

          affine(
            A,
            [B[0] - A[0], B[1] - A[1]],
            [D[0] - A[0], D[1] - A[1]],
            350,
            116,
            () => {
              ctx.fillStyle = color(darkCol);
              ctx.font = "34px beausite, Arial, sans-serif";
              ctx.textBaseline = "middle";
              const name = products[s.shown].name;
              const parts = name.split(" ");
              if (parts.length === 2 && name.length > 10) {
                ctx.fillText(parts[0], 26, 40);
                ctx.fillText(parts[1], 26, 78);
              } else {
                ctx.fillText(name, 26, 60);
              }
            }
          );
        }
      }

      s.hover = hover;
      el.style.cursor = hover >= 0 ? "pointer" : "default";

      if (!changing && !callbacks.current.paused && hover < 0) {
        s.progress += delta / 7.5;
        if (s.progress >= 1) {
          s.progress = 0;
          callbacks.current.onSelect((s.selected + 1) % products.length);
        }
      }
      if (now - lastUI > 40) {
        callbacks.current.onProgress(s.progress);
        lastUI = now;
      }

      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      className="hero-canvas"
      aria-label="Interactive isometric Answerbase platform towers"
    />
  );
}
